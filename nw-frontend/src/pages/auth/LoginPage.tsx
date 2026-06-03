import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Link } from 'react-router-dom';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Alert } from '@/components/ui/Alert';
import { AuthLayout } from '@/components/auth/AuthLayout';
import { useAuth } from '@/hooks/useAuth';
import { useServerErrors } from '@/lib/formUtils';

// ── Schema ────────────────────────────────────────────────────────────────────

const schema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  rememberMe: z.boolean().optional(),
});

type FormValues = z.infer<typeof schema>;

// ── Component ─────────────────────────────────────────────────────────────────

export default function LoginPage() {
  const { login, isLoggingIn, loginError } = useAuth();

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: { rememberMe: false },
  });

  const handleServerError = useServerErrors(setError);

  function onSubmit(data: FormValues) {
    // Store "remember me" preference — interceptor already persists tokens in
    // localStorage; this flag signals a longer session on the backend if needed.
    if (data.rememberMe) {
      localStorage.setItem('nw_remember_me', '1');
    } else {
      localStorage.removeItem('nw_remember_me');
    }
    login({ email: data.email, password: data.password }, { onError: handleServerError });
  }

  return (
    <AuthLayout
      title="Secure campaign login"
      footer={
        <>
          Don't have an account?{' '}
          <Link to="/auth/register" className="text-primary-500 hover:underline font-medium">
            Create one
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        {/* Inline server error (e.g. wrong credentials) */}
        {loginError && !errors.root && <Alert variant="error" title="Invalid email or password" />}
        {errors.root && <Alert variant="error" title={errors.root.message} />}

        <Input
          label="Email address"
          required
          type="email"
          autoComplete="email"
          error={errors.email?.message}
          aria-invalid={Boolean(errors.email)}
          {...register('email')}
        />

        <div className="space-y-1">
          <Input
            label="Password"
            required
            type="password"
            autoComplete="current-password"
            error={errors.password?.message}
            aria-invalid={Boolean(errors.password)}
            {...register('password')}
          />
          <p className="text-xs text-surface-500">Use 8+ characters, including one number and one symbol.</p>
          <div className="flex items-center justify-end">
            <Link to="/auth/forgot-password" className="text-sm text-primary-500 hover:underline">
              Forgot password?
            </Link>
          </div>
        </div>

        {/* Remember me */}
        <label className="flex items-center gap-2 cursor-pointer select-none">
          <input
            type="checkbox"
            className="h-4 w-4 rounded border-surface-300 text-primary-600 focus:ring-primary-500"
            {...register('rememberMe')}
          />
          <span className="text-sm text-surface-600 dark:text-surface-300">Keep me signed in on this device for faster access.</span>
        </label>

        <Button type="submit" loading={isLoggingIn} className="w-full">
          Sign in
        </Button>
      </form>
    </AuthLayout>
  );
}
