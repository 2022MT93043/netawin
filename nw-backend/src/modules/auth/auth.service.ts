import axios from 'axios';
import bcrypt from 'bcrypt';
import { createCipheriv, createDecipheriv, createHash, randomBytes } from 'crypto';
import { OAuth2Client } from 'google-auth-library';
import { SignJWT, jwtVerify, type JWTPayload } from 'jose';
import { TOTP } from 'otplib';
import * as QRCode from 'qrcode';
import { prisma } from '../../config/database';
import { redis } from '../../config/redis';
import { env } from '../../config/env';
import { AuthenticationError, ConflictError, ExternalServiceError, NotFoundError, ValidationError } from '../../utils/errors';
import { KycStatus, UserRole } from '@prisma/client';
import { logger } from '../../utils/logger';
import { sendInviteEmail, sendKycStatusEmail } from '../../services/email.service';
import { sendInviteSms, sendOtpSms } from '../../services/sms.service';
import { BillingService } from '../billing/billing.service';
import { generateUniqueSlug } from '../../utils/crypto';

const INVITE_TTL = 48 * 3600; // 48 hours in seconds
const INVITE_PREFIX = 'invite:';

const googleClient = new OAuth2Client(env.GOOGLE_CLIENT_ID);

const ACCESS_SECRET = new TextEncoder().encode(env.JWT_SECRET);
const REFRESH_SECRET = new TextEncoder().encode(env.JWT_REFRESH_SECRET);

// ── Encryption helpers for TOTP secret at rest ────────────────────────────────
function encryptSecret(text: string): string {
  const key = createHash('sha256').update(env.JWT_SECRET).digest();
  const iv = randomBytes(16);
  const cipher = createCipheriv('aes-256-cbc', key, iv);
  const encrypted = Buffer.concat([cipher.update(text, 'utf8'), cipher.final()]);
  return `${iv.toString('hex')}:${encrypted.toString('hex')}`;
}

function decryptSecret(encoded: string): string {
  const key = createHash('sha256').update(env.JWT_SECRET).digest();
  const [ivHex, encHex] = encoded.split(':');
  const iv = Buffer.from(ivHex, 'hex');
  const enc = Buffer.from(encHex, 'hex');
  const decipher = createDecipheriv('aes-256-cbc', key, iv);
  return Buffer.concat([decipher.update(enc), decipher.final()]).toString('utf8');
}

function generateBackupCodes(): string[] {
  return Array.from({ length: 8 }, () => randomBytes(4).toString('hex').toUpperCase());
}

async function issueTokenPair(user: { id: string; role: string; candidateId: string | null }) {
  const accessToken = await new SignJWT({
    sub: user.id,
    role: user.role,
    candidateId: user.candidateId,
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setExpirationTime(env.JWT_EXPIRES_IN || '15m')
    .sign(ACCESS_SECRET);

  const refreshToken = await new SignJWT({ sub: user.id })
    .setProtectedHeader({ alg: 'HS256' })
    .setExpirationTime(env.JWT_REFRESH_EXPIRES_IN || '7d')
    .sign(REFRESH_SECRET);

  return { accessToken, refreshToken };
}

// ── OAuth helpers (module-private) ───────────────────────────────────────────

async function findOrCreateOAuthUser(email: string, fullName: string) {
  let user = await prisma.user.findUnique({
    where: { email },
    include: { candidate: true },
  });

  if (user) {
    let updateData: { lastLoginAt: Date; candidateId?: string } = { lastLoginAt: new Date() };

    if (!user.candidateId) {
      const slug = `oauth-${randomBytes(6).toString('hex')}`;
      const candidate = await prisma.candidate.create({
        data: {
          name: fullName,
          slug,
          electionType: 'VIDHAN_SABHA',
          constituency: 'TBD',
          state: 'TBD',
          isActive: false,
        },
      });
      updateData.candidateId = candidate.id;
    }

    user = await prisma.user.update({
      where: { id: user.id },
      data: updateData,
      include: { candidate: true },
    });

    return { user, isNew: false };
  }

  const slug = `oauth-${randomBytes(6).toString('hex')}`;
  const candidate = await prisma.candidate.create({
    data: {
      name: fullName,
      slug,
      electionType: 'VIDHAN_SABHA',
      constituency: 'TBD',
      state: 'TBD',
      isActive: false,
    },
  });

  const secureRandomPassword = randomBytes(32).toString('hex');
  const passwordHash = await bcrypt.hash(secureRandomPassword, 12);

  user = await prisma.user.create({
    data: {
      candidateId: candidate.id,
      email,
      fullName,
      role: 'CANDIDATE',
      passwordHash,
      kycStatus: KycStatus.PENDING,
      lastLoginAt: new Date(),
    },
    include: { candidate: true },
  });

  return { user, isNew: true };
}

async function writeOAuthAuditLog(
  user: { id: string; candidateId: string | null },
  provider: 'google' | 'facebook',
) {
  if (!user.candidateId) {
    return;
  }

  await prisma.auditLog.create({
    data: {
      userId: user.id,
      candidateId: user.candidateId,
      action: `oauth_login:${provider}`,
      resource: 'user',
      resourceId: user.id,
    },
  });
}

export const AuthService = {
  async login(credentials: { email: string; password?: string }) {
    const user = await prisma.user.findUnique({
      where: { email: credentials.email },
      include: { candidate: true },
    });

    if (!user) throw new AuthenticationError('Invalid credentials');

    // Note: password verification (bcrypt.compare) belongs here before issuing tokens

    // MFA challenge: return a short-lived token instead of full JWT
    if (user.twoFactorEnabled) {
      const mfaToken = await new SignJWT({
        sub: user.id,
        purpose: 'mfa_challenge',
      })
        .setProtectedHeader({ alg: 'HS256' })
        .setExpirationTime('5m')
        .sign(ACCESS_SECRET);

      return { mfaRequired: true as const, mfaToken };
    }

    const { accessToken, refreshToken } = await issueTokenPair(user);
    return { mfaRequired: false as const, accessToken, refreshToken, user };
  },

  async refreshTokens(token: string) {
    try {
      const { payload } = await jwtVerify(token, REFRESH_SECRET);
      const userId = payload.sub as string;

      const user = await prisma.user.findUnique({ where: { id: userId } });
      if (!user) throw new AuthenticationError('User not found');

      const { accessToken, refreshToken } = await issueTokenPair(user);
      return { accessToken, refreshToken };
    } catch (err) {
      if (err instanceof AuthenticationError) throw err;
      throw new AuthenticationError('Invalid or expired refresh token');
    }
  },

  // ── MFA: Setup ───────────────────────────────────────────────────────────────
  async setupMfa(userId: string) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundError('User');
    if (user.twoFactorEnabled) throw new ConflictError('MFA is already enabled');

    const instance = new TOTP();
    const secret = instance.generateSecret();
    const qrCodeUri = `otpauth://totp/${encodeURIComponent(`${user.email} (NetaWin)`)}?secret=${secret}&issuer=NetaWin`;
    const qrCodeDataUrl = await QRCode.toDataURL(qrCodeUri);
    const backupCodes = generateBackupCodes();

    await prisma.user.update({
      where: { id: userId },
      data: { twoFactorSecret: encryptSecret(secret) },
    });

    return { secret, qrCodeUri, qrCodeDataUrl, backupCodes };
  },

  // ── MFA: Verify (confirm setup and enable) ────────────────────────────────────
  async verifyMfa(userId: string, token: string) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundError('User');
    if (!user.twoFactorSecret) throw new ValidationError('MFA not set up — call /mfa/setup first');

    const secret = decryptSecret(user.twoFactorSecret);
    const instance = new TOTP({ secret });
    const isValid = instance.verify(token);
    if (!isValid) throw new AuthenticationError('Invalid TOTP code');

    const updated = await prisma.user.update({
      where: { id: userId },
      data: { twoFactorEnabled: true },
      select: {
        id: true,
        email: true,
        fullName: true,
        role: true,
        twoFactorEnabled: true,
      },
    });

    return updated;
  },

  // ── MFA: Disable ──────────────────────────────────────────────────────────────
  async disableMfa(userId: string, token: string) {
    const user = await prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundError('User');
    if (!user.twoFactorEnabled) throw new ConflictError('MFA is not enabled');
    if (!user.twoFactorSecret) throw new ValidationError('MFA secret missing');

    const secret = decryptSecret(user.twoFactorSecret);
    const instance = new TOTP({ secret });
    const isValid = instance.verify(token);
    if (!isValid) throw new AuthenticationError('Invalid TOTP code');

    await prisma.user.update({
      where: { id: userId },
      data: { twoFactorEnabled: false, twoFactorSecret: null },
    });

    return { disabled: true };
  },

  // ── MFA: Validate (second factor during login) ────────────────────────────────
  async validateMfa(mfaToken: string, code: string) {
    let payload: JWTPayload;
    try {
      const result = await jwtVerify(mfaToken, ACCESS_SECRET);
      payload = result.payload;
    } catch {
      throw new AuthenticationError('Invalid or expired MFA token');
    }

    if (payload['purpose'] !== 'mfa_challenge') {
      throw new AuthenticationError('Token is not an MFA challenge token');
    }

    const userId = payload.sub as string;
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { candidate: true },
    });

    if (!user || !user.twoFactorEnabled || !user.twoFactorSecret) {
      throw new AuthenticationError('MFA validation failed');
    }

    if (!user.twoFactorSecret) throw new ValidationError('MFA secret missing');
    const secret = decryptSecret(user.twoFactorSecret);
    const instance = new TOTP({ secret });
    const isValid = instance.verify(code);
    if (!isValid) throw new AuthenticationError('Invalid TOTP code');

    const { accessToken, refreshToken } = await issueTokenPair(user);
    return { accessToken, refreshToken, user };
  },

  // ── Invite ────────────────────────────────────────────────────────────────────
  async sendInvite(params: {
    inviterId: string;
    candidateId: string;
    role: UserRole;
    name: string;
    mobile?: string;
    email?: string;
  }) {
    const { inviterId, candidateId, role, name, mobile, email } = params;

    if (!mobile && !email) {
      throw new ValidationError('At least one of mobile or email is required');
    }

    // Cryptographically random 6-digit code in [100000, 999999]
    const code = ((randomBytes(3).readUIntBE(0, 3) % 900_000) + 100_000).toString();

    const payload = { inviterId, candidateId, role, name, mobile, email };
    await redis.set(`${INVITE_PREFIX}${code}`, payload, { ex: INVITE_TTL });

    const expiresAt = new Date(Date.now() + INVITE_TTL * 1000).toISOString();

    // Fire-and-forget notifications
    if (mobile) {
      sendInviteSms(mobile, code).catch((err) =>
        logger.error({ err, mobile }, 'Failed to send invite SMS'),
      );
    }
    if (email) {
      sendInviteEmail(email, code, role).catch((err) =>
        logger.error({ err, email }, 'Failed to send invite email'),
      );
    }

    logger.info({ inviterId, candidateId, role, hasEmail: !!email, hasMobile: !!mobile }, 'Invite sent');
    return { inviteCode: code, expiresAt };
  },

  async acceptInvite(params: { inviteCode: string; password?: string; otp?: string }) {
    const { inviteCode, password, otp } = params;

    type InvitePayload = {
      inviterId: string;
      candidateId: string;
      role: UserRole;
      name: string;
      mobile?: string;
      email?: string;
    };

    const invite = await redis.get<InvitePayload>(`${INVITE_PREFIX}${inviteCode}`);
    if (!invite) {
      throw new ValidationError('Invite code is invalid or has expired');
    }

    if (!password && !otp) {
      throw new ValidationError('Password or OTP is required to accept the invite');
    }

    const { candidateId, role, name, mobile, email } = invite;

    // Derive a unique email — use the stored one or synthesise from mobile
    const userEmail = email ?? `m-${mobile!.replace(/\D/g, '')}@invite.netawin.internal`;

    const existing = await prisma.user.findUnique({ where: { email: userEmail } });
    if (existing) {
      throw new ConflictError('A user with this contact already exists');
    }

    const passwordHash = password
      ? await bcrypt.hash(password, 12)
      : await bcrypt.hash(randomBytes(32).toString('hex'), 12);

    const user = await prisma.user.create({
      data: {
        candidateId,
        email: userEmail,
        fullName: name,
        role,
        phone: mobile,
        passwordHash,
        lastLoginAt: new Date(),
      },
      include: { candidate: true },
    });

    // Consume the invite — single use
    await redis.del(`${INVITE_PREFIX}${inviteCode}`);

    logger.info({ userId: user.id, role, candidateId }, 'Invite accepted — user created');

    const { accessToken, refreshToken } = await issueTokenPair(user);
    return { accessToken, refreshToken, user };
  },

  async requestOtp(phone: string, purpose: string) {
    const rateKey = `rate:otp:${phone}`;
    const count = await redis.incr(rateKey);
    if (count === 1) await redis.expire(rateKey, 300);
    if (count > 5) {
      throw new ValidationError('Too many OTP requests. Please try again later.');
    }

    const otp = ((randomBytes(3).readUIntBE(0, 3) % 900_000) + 100_000).toString();
    const otpHash = createHash('sha256').update(otp).digest('hex');

    await prisma.otpRecord.create({
      data: {
        phone,
        otpHash,
        purpose,
        expiresAt: new Date(Date.now() + 10 * 60 * 1000),
      },
    });

    try {
      await sendOtpSms(phone, otp);
    } catch (err) {
      logger.warn({ err, phone }, 'Failed to send OTP SMS');
    }

    logger.info({ phone, purpose, otp }, 'OTP generated');
    return { success: true };
  },

  async verifyOtp(phone: string, otp: string, purpose: string) {
    const otpHash = createHash('sha256').update(otp).digest('hex');
    const record = await prisma.otpRecord.findFirst({
      where: {
        phone,
        purpose,
        otpHash,
        isUsed: false,
        expiresAt: { gt: new Date() },
      },
    });

    if (!record) {
      throw new AuthenticationError('Invalid or expired OTP');
    }

    await prisma.otpRecord.update({ where: { id: record.id }, data: { isUsed: true } });

    let user = await prisma.user.findUnique({
      where: { phone },
      include: { candidate: true },
    });

    if (!user) {
      if (purpose !== 'REGISTER' && purpose !== 'VERIFY') {
        throw new AuthenticationError('Phone number not registered');
      }

      const candidateName = `Candidate ${phone.slice(-4)}`;
      const slug = generateUniqueSlug(candidateName, 'unknown');
      const candidate = await prisma.candidate.create({
        data: {
          name: candidateName,
          slug,
          electionType: 'VIDHAN_SABHA',
          constituency: 'TBD',
          state: 'TBD',
          isActive: false,
        },
      });

      const generatedEmail = `phone+${phone.replace(/\D/g, '')}@register.netawin.internal`;
      const passwordHash = await bcrypt.hash(randomBytes(32).toString('hex'), 12);

      user = await prisma.user.create({
        data: {
          candidateId: candidate.id,
          email: generatedEmail,
          fullName: candidateName,
          phone,
          role: 'CANDIDATE',
          passwordHash,
          lastLoginAt: new Date(),
        },
        include: { candidate: true },
      });
    } else {
      await prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
    }

    const { accessToken, refreshToken } = await issueTokenPair(user);
    return { verified: true, accessToken, refreshToken, user };
  },

  async registerInitiate(payload: {
    email: string;
    fullName: string;
    phone?: string;
    planTier: string;
    electionType: string;
    constituency: string;
    state: string;
    district?: string;
  }) {
    const existing = await prisma.user.findUnique({ where: { email: payload.email } });
    if (existing) {
      throw new ConflictError('An account with this email already exists');
    }

    const slug = generateUniqueSlug(payload.fullName, payload.constituency);
    const candidate = await prisma.candidate.create({
      data: {
        name: payload.fullName,
        slug,
        electionType: payload.electionType as any,
        constituency: payload.constituency,
        state: payload.state,
        district: payload.district,
        isActive: false,
      },
    });

    const passwordHash = await bcrypt.hash(randomBytes(32).toString('hex'), 12);
    const user = await prisma.user.create({
      data: {
        candidateId: candidate.id,
        email: payload.email,
        fullName: payload.fullName,
        phone: payload.phone,
        role: 'CANDIDATE',
        passwordHash,
        lastLoginAt: new Date(),
      },
      include: { candidate: true },
    });

    const order = await BillingService.createUpgradeOrder(candidate.id, payload.planTier as any);
    return {
      user,
      order,
    };
  },

  // ── KYC ───────────────────────────────────────────────────────────────────────
  async initiateKyc(userId: string, payload?: { name?: string; governmentId?: string; documentType?: string }) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { candidate: true },
    });

    if (!user) throw new NotFoundError('User');

    const effectiveName = payload?.name?.trim() || user.fullName;

    if (payload?.name?.trim() && payload.name.trim() !== user.fullName) {
      await prisma.user.update({
        where: { id: userId },
        data: { fullName: payload.name.trim() },
      });
    }

    const auth = Buffer.from(`${env.DIGIO_CLIENT_ID}:${env.DIGIO_CLIENT_SECRET}`).toString('base64');

    const requestBody: any = {
      customer_identifier: user.email,
      customer_name: effectiveName,
      notify_customer: true,
      transaction_id: `KYC_${user.id}_${Date.now()}`,
    };

    if (payload?.governmentId || payload?.documentType) {
      requestBody.metadata = {
        governmentId: payload.governmentId ?? undefined,
        documentType: payload.documentType ?? undefined,
      };
    }

    const response = await axios.post(
      'https://api.digio.in/client/kyc/create_request',
      requestBody,
      {
        headers: { Authorization: `Basic ${auth}` },
      }
    );

    const sessionId = response.data.id;
    const sessionUrl = `https://ext.digio.in/#/gateway/login/${sessionId}/0/test?redirect_url=${env.APP_BASE_URL}/auth/register?kyc=completed`;

    await prisma.user.update({
      where: { id: userId },
      data: {
        kycSessionId: sessionId,
        kycStatus: KycStatus.PENDING,
      },
    });

    return { sessionUrl, sessionId };
  },

  async getKycStatus(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { kycStatus: true, kycSessionId: true, kycRejectionReason: true },
    });
    if (!user) throw new NotFoundError('User');
    return {
      kycStatus: user.kycStatus,
      kycSessionId: user.kycSessionId,
      rejectionReason: user.kycRejectionReason,
    };
  },

  async getKycDocuments(sessionId: string) {
    const auth = Buffer.from(`${env.DIGIO_CLIENT_ID}:${env.DIGIO_CLIENT_SECRET}`).toString('base64');
    const response = await axios.get(
      `https://api.digio.in/client/kyc/v2/request/${sessionId}`,
      { headers: { Authorization: `Basic ${auth}` } }
    );
    return response.data;
  },

  // ── OAuth: Google ─────────────────────────────────────────────────────────────
  async googleOAuth(idToken: string) {
    if (!env.GOOGLE_CLIENT_ID) {
      throw new ExternalServiceError('Google OAuth', 'Google OAuth is not configured on this server');
    }

    let email: string;
    let fullName: string;

    try {
      const ticket = await googleClient.verifyIdToken({
        idToken,
        audience: env.GOOGLE_CLIENT_ID,
      });
      const payload = ticket.getPayload();
      if (!payload?.email) throw new Error('missing email claim');
      email = payload.email;
      fullName = payload.name ?? email.split('@')[0];
    } catch {
      throw new AuthenticationError('Invalid Google ID token');
    }

    const { user, isNew } = await findOrCreateOAuthUser(email, fullName);
    await writeOAuthAuditLog(user, 'google');
    logger.info({ userId: user.id, isNew }, 'Google OAuth login');

    const { accessToken, refreshToken } = await issueTokenPair(user);
    return { accessToken, refreshToken, user };
  },

  // ── OAuth: Facebook ───────────────────────────────────────────────────────────
  async facebookOAuth(accessToken: string) {
    let email: string;
    let fullName: string;

    try {
      const { data } = await axios.get<{ id: string; name?: string; email?: string }>(
        'https://graph.facebook.com/me',
        { params: { fields: 'id,name,email', access_token: accessToken } },
      );
      if (!data.email) throw new Error('missing email');
      email = data.email;
      fullName = data.name ?? email.split('@')[0];
    } catch {
      throw new AuthenticationError('Invalid Facebook access token or account has no verified email');
    }

    const { user, isNew } = await findOrCreateOAuthUser(email, fullName);
    await writeOAuthAuditLog(user, 'facebook');
    logger.info({ userId: user.id, isNew }, 'Facebook OAuth login');

    const { accessToken: jwtAccess, refreshToken } = await issueTokenPair(user);
    return { accessToken: jwtAccess, refreshToken, user };
  },

  async handleDigioWebhook(payload: any) {
    const { event, payload: eventPayload } = payload;
    const kycRequest = eventPayload?.kyc_request;
    const sessionId = kycRequest?.id;

    if (!sessionId) {
      logger.warn('Digio webhook received without session ID');
      return { skipped: true, reason: 'Missing session ID' };
    }

    const user = await prisma.user.findFirst({ where: { kycSessionId: sessionId } });
    if (!user) {
      logger.warn({ sessionId }, 'Digio webhook session ID not found in database');
      return { skipped: true, reason: 'Session not found' };
    }

    if (event === 'kyc_completed') {
      await prisma.user.update({
        where: { id: user.id },
        data: { kycStatus: KycStatus.APPROVED, kycRejectionReason: null },
      });
      logger.info({ userId: user.id, sessionId }, 'KYC approved via Digio webhook');
      sendKycStatusEmail(user.email, user.fullName, 'APPROVED').catch((err) => {
        logger.error({ err, userId: user.id }, 'Failed to send KYC approval email');
      });
    } else if (event === 'kyc_rejected') {
      const reason = kycRequest.rejection_reason || 'Rejected by provider';
      await prisma.user.update({
        where: { id: user.id },
        data: { kycStatus: KycStatus.REJECTED, kycRejectionReason: reason },
      });
      logger.info({ userId: user.id, sessionId, reason }, 'KYC rejected via Digio webhook');
      sendKycStatusEmail(user.email, user.fullName, 'REJECTED', reason).catch((err) => {
        logger.error({ err, userId: user.id }, 'Failed to send KYC rejection email');
      });
    }

    return { success: true };
  },
};
