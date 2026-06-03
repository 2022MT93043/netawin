import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle, Mail, Lock, Calendar, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/Button';

export default function RegistrationSuccessPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [displayName] = useState(searchParams.get('name') || 'Campaign Leader');

  useEffect(() => {
    // Auto-redirect to dashboard after 10 seconds if user doesn't click
    const timer = setTimeout(() => {
      navigate('/dashboard', { replace: true });
    }, 10000);

    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-primary-50 flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-2xl">
        {/* Success Container */}
        <div className="rounded-[2rem] border border-green-200 bg-white p-8 shadow-lg sm:p-12">
          {/* Checkmark Animation */}
          <div className="flex justify-center mb-8">
            <div className="relative h-24 w-24">
              <div className="absolute inset-0 rounded-full bg-green-100 animate-pulse"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <CheckCircle className="h-16 w-16 text-green-600" />
              </div>
            </div>
          </div>

          {/* Success Message */}
          <div className="text-center mb-10">
            <h1 className="text-4xl font-bold text-surface-950 mb-3">Registration Complete!</h1>
            <p className="text-lg text-surface-600 mb-2">Welcome to NetaWin, {displayName}.</p>
            <p className="text-base text-surface-500">Your campaign portal is ready to launch voter outreach and field operations.</p>
          </div>

          {/* Next Steps */}
          <div className="mb-10 space-y-4">
            <div className="rounded-[1.5rem] border border-surface-200 bg-surface-50 p-6">
              <div className="flex gap-4">
                <div className="flex-shrink-0">
                  <Mail className="h-6 w-6 text-primary-600 mt-1" />
                </div>
                <div>
                  <h3 className="font-semibold text-surface-950">Confirmation email sent</h3>
                  <p className="mt-1 text-sm text-surface-600">We've sent a confirmation email with your campaign details and next steps.</p>
                </div>
              </div>
            </div>

            <div className="rounded-[1.5rem] border border-surface-200 bg-surface-50 p-6">
              <div className="flex gap-4">
                <div className="flex-shrink-0">
                  <Lock className="h-6 w-6 text-primary-600 mt-1" />
                </div>
                <div>
                  <h3 className="font-semibold text-surface-950">Your campaign is secure</h3>
                  <p className="mt-1 text-sm text-surface-600">All data is encrypted and protected with KYC verification. Your voter consent is DPDP-compliant.</p>
                </div>
              </div>
            </div>

            <div className="rounded-[1.5rem] border border-surface-200 bg-surface-50 p-6">
              <div className="flex gap-4">
                <div className="flex-shrink-0">
                  <Calendar className="h-6 w-6 text-primary-600 mt-1" />
                </div>
                <div>
                  <h3 className="font-semibold text-surface-950">Ready to launch</h3>
                  <p className="mt-1 text-sm text-surface-600">Set up your candidate pages, volunteers, and content calendar in your dashboard.</p>
                </div>
              </div>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="mb-10 grid gap-4 sm:grid-cols-3">
            <div className="rounded-[1.25rem] border border-surface-200 bg-white p-4 text-center">
              <p className="text-2xl font-bold text-primary-600">24h</p>
              <p className="mt-1 text-xs font-medium text-surface-600">Setup time</p>
            </div>
            <div className="rounded-[1.25rem] border border-surface-200 bg-white p-4 text-center">
              <p className="text-2xl font-bold text-primary-600">100%</p>
              <p className="mt-1 text-xs font-medium text-surface-600">Compliant</p>
            </div>
            <div className="rounded-[1.25rem] border border-surface-200 bg-white p-4 text-center">
              <p className="text-2xl font-bold text-primary-600">0%</p>
              <p className="mt-1 text-xs font-medium text-surface-600">Hidden fees</p>
            </div>
          </div>

          {/* CTA Buttons */}
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button
              onClick={() => navigate('/dashboard', { replace: true })}
              className="flex-1 bg-primary-600 hover:bg-primary-700 text-white"
            >
              Go to Dashboard
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
            <Button
              onClick={() => navigate('/')}
              variant="outline"
              className="flex-1"
            >
              Back to Home
            </Button>
          </div>

          {/* Footer Note */}
          <div className="mt-10 rounded-[1.25rem] bg-blue-50 border border-blue-200 p-4 text-center text-sm text-blue-900">
            <p>
              <strong>Tip:</strong> Check your email for setup instructions and campaign best practices guide.
            </p>
          </div>
        </div>

        {/* Support Link */}
        <div className="mt-6 text-center">
          <p className="text-sm text-surface-600">
            Need help?{' '}
            <a href="/support" className="font-semibold text-primary-600 hover:underline">
              Contact our campaign team
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
