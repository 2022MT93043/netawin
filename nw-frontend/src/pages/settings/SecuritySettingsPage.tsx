import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Monitor, Trash2, Shield, QrCode, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { PageHeader } from '@/components/common/PageHeader';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { authService, type AuthSession } from '@/services/auth.service';
import { useServerErrors } from '@/lib/formUtils';
import { formatDate } from '@/utils/format';

// ── Password form ─────────────────────────────────────────────────────────────

const passwordSchema = z
  .object({
    currentPassword: z.string().min(8, 'Minimum 8 characters'),
    newPassword: z.string().min(8, 'Minimum 8 characters'),
    confirmPassword: z.string(),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });
type PasswordForm = z.infer<typeof passwordSchema>;

function ChangePasswordCard() {
  const { mutate: changePassword, isPending } = useMutation({
    mutationFn: ({ current, next }: { current: string; next: string }) =>
      authService.changePassword(current, next),
    onSuccess: () => {
      toast.success('Password changed');
      reset();
    },
    onError: () => toast.error('Failed to change password'),
  });

  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<PasswordForm>({ resolver: zodResolver(passwordSchema) });
  const handleServerError = useServerErrors(setError);

  function onSubmit(data: PasswordForm) {
    changePassword(
      { current: data.currentPassword, next: data.newPassword },
      { onError: handleServerError },
    );
  }

  return (
    <Card className="bg-[#1E2A3A] border-white/5">
      <CardHeader>
        <h3 className="font-semibold text-white">Change Password</h3>
      </CardHeader>
      <CardBody>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 max-w-sm" noValidate>
          {errors.root && <Alert variant="error" title={errors.root.message} />}
          <Input
            label="Current Password"
            type="password"
            required
            autoComplete="current-password"
            error={errors.currentPassword?.message}
            {...register('currentPassword')}
          />
          <Input
            label="New Password"
            type="password"
            required
            autoComplete="new-password"
            error={errors.newPassword?.message}
            {...register('newPassword')}
          />
          <Input
            label="Confirm New Password"
            type="password"
            required
            autoComplete="new-password"
            error={errors.confirmPassword?.message}
            {...register('confirmPassword')}
          />
          <Button type="submit" loading={isPending}>
            Update Password
          </Button>
        </form>
      </CardBody>
    </Card>
  );
}

// ── MFA card ─────────────────────────────────────────────────────────────────

function MfaCard() {
  const [qrData, setQrData] = useState<{ qrCodeUrl: string; secret: string } | null>(null);
  const [verifyCode, setVerifyCode] = useState('');
  const [mfaEnabled, setMfaEnabled] = useState(false);
  const [disablePassword, setDisablePassword] = useState('');

  const { mutate: setup, isPending: settingUp } = useMutation({
    mutationFn: () => authService.setupMfa(),
    onSuccess: (data) => setQrData(data),
    onError: () => toast.error('Failed to set up MFA'),
  });

  const { mutate: verify, isPending: verifying } = useMutation({
    mutationFn: (code: string) => authService.verifyMfa(code),
    onSuccess: () => {
      setMfaEnabled(true);
      setQrData(null);
      toast.success('MFA enabled');
    },
    onError: () => toast.error('Invalid code'),
  });

  const { mutate: disable, isPending: disabling } = useMutation({
    mutationFn: (password: string) => authService.disableMfa(password),
    onSuccess: () => {
      setMfaEnabled(false);
      setDisablePassword('');
      toast.success('MFA disabled');
    },
    onError: () => toast.error('Incorrect password'),
  });

  return (
    <Card className="bg-[#1E2A3A] border-white/5">
      <CardHeader>
        <div className="flex items-center gap-2">
          <Shield size={18} className="text-primary-400" />
          <h3 className="font-semibold text-white">Two-Factor Authentication (TOTP)</h3>
          <Badge variant={mfaEnabled ? 'success' : 'default'}>
            {mfaEnabled ? 'Enabled' : 'Disabled'}
          </Badge>
        </div>
      </CardHeader>
      <CardBody className="space-y-4">
        {!mfaEnabled && !qrData && (
          <div>
            <p className="text-sm text-surface-300 mb-3">
              Protect your account with an authenticator app (Google Authenticator, Authy, etc.).
            </p>
            <Button variant="outline" onClick={() => setup()} loading={settingUp}>
              <QrCode size={14} /> Enable MFA
            </Button>
          </div>
        )}

        {qrData && (
          <div className="space-y-4">
            <p className="text-sm text-surface-300">
              Scan this QR code with your authenticator app, then enter the 6-digit code below.
            </p>
            <img
              src={qrData.qrCodeUrl}
              alt="MFA QR Code"
              className="h-40 w-40 rounded border border-white/10 bg-white p-1"
            />
            <p className="text-xs text-surface-400">
              Manual key: <span className="font-mono text-primary-300">{qrData.secret}</span>
            </p>
            <div className="flex gap-2 max-w-xs">
              <Input
                placeholder="6-digit code"
                value={verifyCode}
                onChange={(e) => setVerifyCode(e.target.value)}
                maxLength={6}
              />
              <Button onClick={() => verify(verifyCode)} loading={verifying} disabled={verifyCode.length !== 6}>
                Verify
              </Button>
            </div>
            <Button variant="ghost" size="sm" onClick={() => setQrData(null)}>
              Cancel
            </Button>
          </div>
        )}

        {mfaEnabled && (
          <div className="space-y-3">
            <p className="text-sm text-surface-300">
              MFA is active. Enter your password to disable it.
            </p>
            <div className="flex gap-2 max-w-xs">
              <Input
                type="password"
                placeholder="Your password"
                value={disablePassword}
                onChange={(e) => setDisablePassword(e.target.value)}
              />
              <Button
                variant="outline"
                onClick={() => disable(disablePassword)}
                loading={disabling}
                disabled={!disablePassword}
              >
                Disable
              </Button>
            </div>
          </div>
        )}
      </CardBody>
    </Card>
  );
}

// ── Sessions card ─────────────────────────────────────────────────────────────

function SessionsCard() {
  const qc = useQueryClient();
  const { data: sessions = [], isLoading } = useQuery({
    queryKey: ['auth', 'sessions'],
    queryFn: () => authService.getSessions(),
    staleTime: 60_000,
  });

  const { mutate: revoke } = useMutation({
    mutationFn: (id: string) => authService.revokeSession(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['auth', 'sessions'] });
      toast.success('Session revoked');
    },
    onError: () => toast.error('Failed to revoke session'),
  });

  return (
    <Card className="bg-[#1E2A3A] border-white/5">
      <CardHeader>
        <h3 className="font-semibold text-white">Active Sessions</h3>
      </CardHeader>
      <CardBody>
        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="animate-spin text-primary-400" size={24} />
          </div>
        ) : sessions.length === 0 ? (
          <p className="text-sm text-surface-400 py-4 text-center">No active sessions found.</p>
        ) : (
          <ul className="divide-y divide-white/5" role="list">
            {sessions.map((s: AuthSession) => (
              <li key={s.id} className="flex items-center justify-between gap-3 py-3">
                <div className="flex items-center gap-3">
                  <Monitor size={18} className="text-surface-400 flex-shrink-0" />
                  <div>
                    <p className="text-sm font-medium text-white">
                      {s.deviceName ?? 'Unknown device'}
                      {s.isCurrent && (
                        <span className="ml-2 text-xs text-primary-400">(this device)</span>
                      )}
                    </p>
                    <p className="text-xs text-surface-400">
                      {s.ipAddress ?? '—'} · Last active {formatDate(s.lastActiveAt)}
                    </p>
                  </div>
                </div>
                {!s.isCurrent && (
                  <button
                    onClick={() => revoke(s.id)}
                    className="text-surface-400 hover:text-error transition-colors"
                    aria-label="Revoke session"
                  >
                    <Trash2 size={15} />
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </CardBody>
    </Card>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function SecuritySettingsPage() {
  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Security"
        subtitle="Manage your password, MFA, and active sessions."
        breadcrumbs={[{ label: 'Settings', to: '/dashboard/settings' }, { label: 'Security' }]}
      />
      <ChangePasswordCard />
      <MfaCard />
      <SessionsCard />
    </div>
  );
}
