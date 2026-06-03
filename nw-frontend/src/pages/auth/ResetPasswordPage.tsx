import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link, useSearchParams, useNavigate } from 'react-router-dom';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { PasswordStrength } from '@/components/ui/PasswordStrength';
import { AuthLayout } from '@/components/auth/AuthLayout';
import { useAuth } from '@/hooks/useAuth';
import { useServerErrors } from '@/lib/formUtils';

// ── Schema ────────────────────────────────────────────────────────────────────

const schema = z
  .object({
    newPassword: z.string().min(8, 'Minimum 8 characters'),
    confirmPassword: z.string(),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

type FormValues = z.infer<typeof schema>;

// ── Component ─────────────────────────────────────────────────────────────────

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get('token');

  // Redirect to forgot-password if no token present
  useEffect(() => {
    if (!token) navigate('/auth/forgot-password', { replace: true });
  }, [token, navigate]);

  const { resetPassword, isResettingPw, resetPasswordError } = useAuth();

  const {
    register,
    handleSubmit,
    watch,
    setError,
    formState: { errors },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const handleServerError = useServerErrors(setError);
  const password = watch('newPassword', '');

  function onSubmit(data: FormValues) {
    if (!token) return;
    resetPassword({ token, newPassword: data.newPassword }, { onError: handleServerError });
  }

  if (!token) return null;

  return (
    <AuthLayout
      title="Set new password"
      subtitle="Choose a strong password for your account."
      footer={
        <Link to="/auth/login" className="text-primary-500 hover:underline">
          Back to sign in
        </Link>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        {resetPasswordError && !errors.root && (
          <Alert
            variant="error"
            title="Reset failed"
            description={(resetPasswordError as Error).message}
          />
        )}
        {errors.root && <Alert variant="error" title={errors.root.message} />}

        <div className="space-y-1.5">
          <Input
            label="New Password"
            required
            type="password"
            autoComplete="new-password"
            error={errors.newPassword?.message}
            aria-invalid={Boolean(errors.newPassword)}
            {...register('newPassword')}
          />
          <PasswordStrength password={password} />
        </div>

        <Input
          label="Confirm New Password"
          required
          type="password"
          autoComplete="new-password"
          error={errors.confirmPassword?.message}
          aria-invalid={Boolean(errors.confirmPassword)}
          {...register('confirmPassword')}
        />

        <Button type="submit" loading={isResettingPw} className="w-full">
          Reset password
        </Button>
      </form>
    </AuthLayout>
  );
}
