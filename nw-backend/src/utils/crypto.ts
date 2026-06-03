import crypto from 'node:crypto';

export function generateOtp(): string {
  // Cryptographically secure 6-digit OTP
  return String(crypto.randomInt(100000, 999999));
}

export function hashValue(value: string): string {
  return crypto.createHash('sha256').update(value).digest('hex');
}

export function generateTokenFamily(): string {
  return crypto.randomUUID();
}

export function timingSafeCompare(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(Buffer.from(a), Buffer.from(b));
}

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function generateUniqueSlug(name: string, constituency: string): string {
  const base = slugify(`${name} ${constituency}`).slice(0, 50);
  const suffix = crypto.randomBytes(3).toString('hex');
  return `${base}-${suffix}`;
}

// Verify a Razorpay payment signature
export function verifyRazorpaySignature(
  orderId: string,
  paymentId: string,
  signature: string,
  secret: string,
): boolean {
  const expected = crypto
    .createHmac('sha256', secret)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');
  return timingSafeCompare(expected, signature);
}

// Verify a Razorpay webhook signature
export function verifyRazorpayWebhook(body: string, signature: string, secret: string): boolean {
  const expected = crypto.createHmac('sha256', secret).update(body).digest('hex');
  return timingSafeCompare(expected, signature);
}

// AES-256-GCM symmetric encryption for short secrets (e.g., TOTP secrets).
// key must be at least 32 characters; only the first 32 bytes are used.
export function encryptString(plaintext: string, key: string): string {
  const keyBuf = Buffer.alloc(32);
  Buffer.from(key, 'utf8').copy(keyBuf);
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', keyBuf, iv);
  const encrypted = Buffer.concat([cipher.update(plaintext, 'utf8'), cipher.final()]);
  const authTag = cipher.getAuthTag();
  // Packing: iv(12 bytes) + authTag(16 bytes) + ciphertext
  return Buffer.concat([iv, authTag, encrypted]).toString('base64');
}

export function decryptString(encoded: string, key: string): string {
  const buf = Buffer.from(encoded, 'base64');
  const keyBuf = Buffer.alloc(32);
  Buffer.from(key, 'utf8').copy(keyBuf);
  const iv = buf.subarray(0, 12);
  const authTag = buf.subarray(12, 28);
  const ciphertext = buf.subarray(28);
  const decipher = crypto.createDecipheriv('aes-256-gcm', keyBuf, iv);
  decipher.setAuthTag(authTag);
  return decipher.update(ciphertext).toString('utf8') + decipher.final('utf8');
}
