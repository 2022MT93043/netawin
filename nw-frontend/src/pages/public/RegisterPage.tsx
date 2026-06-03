import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useMutation, useQuery } from '@tanstack/react-query';
import { CheckCircle, CreditCard, FileText, Loader2, ShieldCheck, XCircle } from 'lucide-react';
import { Button, Card, CardBody, Input } from '@/components/ui';
import { apiClient } from '@/services/api';
import { billingService, type Plan } from '@/services/billing.service';
import { toast } from 'sonner';

const flowSteps = ['Choose plan', 'Complete payment', 'Register candidate', 'KYC verification'];
const pathStepMap: Record<string, number> = {
  register: 1,
  plan: 1,
  checkout: 2,
  verify: 3,
  kyc: 4,
};

export default function RegisterPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const [selectedPlan, setSelectedPlan] = useState<Plan | null>(null);
  const [orderCreated, setOrderCreated] = useState(false);
  const [candidateName, setCandidateName] = useState('');
  const [candidateEmail, setCandidateEmail] = useState('');
  const [candidatePhone, setCandidatePhone] = useState('');
  const [candidateOffice, setCandidateOffice] = useState('');
  const [campaignTagline, setCampaignTagline] = useState('');
  const [campaignPromise, setCampaignPromise] = useState('');
  const [candidateDetailsSaved, setCandidateDetailsSaved] = useState(false);

  const plansQuery = useQuery<Plan[]>({
    queryKey: ['public-plans'],
    queryFn: billingService.getPlans,
  });

  const createOrder = useMutation({
    mutationFn: async (planTier: string) => billingService.createUpgradeOrder(planTier as any),
    onSuccess: (data: any) => {
      setOrderCreated(true);
      if (data?.paymentUrl) {
        window.location.href = data.paymentUrl;
        return;
      }
      toast.success('Payment order created. Continue with candidate registration.');
      navigate('/register/verify', { replace: true });
    },
    onError: () => toast.error('Unable to create checkout order. Please try again.'),
  });

  const submitCandidateDetails = useMutation({
    mutationFn: async (payload: {
      name: string;
      email: string;
      phone: string;
      office: string;
      tagline: string;
      promise: string;
    }) => {
      const res = await apiClient.post('/auth/candidate', payload);
      return res.data.data;
    },
    onSuccess: () => {
      setCandidateDetailsSaved(true);
      toast.success('Candidate registration details saved. Proceed to KYC to activate your profile.');
      navigate('/register/kyc', { replace: true });
    },
    onError: () => toast.error('Unable to save candidate details. Please try again.'),
  });

  const initiateKyc = useMutation({
    mutationFn: async () => {
      const res = await apiClient.post('/auth/kyc/initiate');
      return res.data.data;
    },
    onSuccess: (data: any) => {
      if (data?.sessionUrl) {
        window.location.href = data.sessionUrl;
      } else {
        toast.success('KYC session started. Follow the provider flow to complete verification.');
      }
    },
    onError: () => toast.error('Failed to start KYC session. Please try again.'),
  });

  const { data: kycData } = useQuery({
    queryKey: ['kyc-status'],
    queryFn: async () => {
      const res = await apiClient.get('/auth/kyc/status');
      return res.data.data;
    },
    enabled: location.pathname.endsWith('/kyc'),
    refetchInterval: (query) => (query.state.data?.kycStatus === 'PENDING' ? 3000 : false),
  });

  useEffect(() => {
    if (kycData?.kycStatus === 'APPROVED') {
      toast.success('KYC approved. Redirecting to dashboard...');
      setTimeout(() => navigate('/dashboard'), 2000);
    }
  }, [kycData?.kycStatus, navigate]);

  useEffect(() => {
    const segments = location.pathname.split('/').filter(Boolean);
    const routeKey = segments[segments.length - 1] || 'register';
    const routeStep = pathStepMap[routeKey] ?? 1;
    if (routeStep !== flowSteps.length && !selectedPlan && routeStep !== 1) {
      navigate('/register/plan', { replace: true });
      return;
    }
  }, [location.pathname, navigate, selectedPlan]);

  const step = useMemo(() => {
    const segments = location.pathname.split('/').filter(Boolean);
    const routeKey = segments[segments.length - 1] || 'register';
    return pathStepMap[routeKey] ?? 1;
  }, [location.pathname]);

  const renderStepIndicator = () => (
    <div className="grid gap-3 sm:grid-cols-4">
      {flowSteps.map((label, index) => (
        <div
          key={label}
          className={`rounded-3xl border p-4 text-sm ${
            step === index + 1
              ? 'border-primary-500 bg-primary-50 text-surface-950'
              : 'border-surface-200 bg-white text-surface-600'
          }`}
        >
          <div className="font-semibold">Step {index + 1}</div>
          <div className="mt-2">{label}</div>
        </div>
      ))}
    </div>
  );

  const renderCurrentStepCard = () => (
    <Card className="bg-surface-50 border-surface-200">
      <CardBody className="space-y-4">
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-primary-600">Current step</p>
        <div className="rounded-3xl bg-white p-6 shadow-sm">
          <p className="text-lg font-semibold text-surface-950">{flowSteps[step - 1]}</p>
          <p className="mt-3 text-sm text-surface-600">Complete the steps below to launch your campaign registration process.</p>
        </div>
      </CardBody>
    </Card>
  );

  const stepOneContent = (
    <div className="space-y-8">
      <div className="rounded-[2rem] border border-surface-200 bg-white p-8 shadow-sm">
        <div className="flex items-center gap-3 text-primary-600">
          <CreditCard className="h-5 w-5" />
          <h2 className="text-xl font-semibold text-surface-950">Choose a campaign plan</h2>
        </div>
        <p className="mt-4 text-sm leading-7 text-surface-600">
          Start with a plan that matches your campaign scale and compliance needs. Payment unlocks candidate registration and secures your campaign onboarding flow.
        </p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {plansQuery.isLoading ? (
            <div className="col-span-full flex justify-center py-12">
              <Loader2 className="h-6 w-6 animate-spin text-primary-600" />
            </div>
          ) : plansQuery.isError ? (
            <div className="col-span-full rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-700">
              Unable to load plans. Refresh and try again.
            </div>
          ) : (
            plansQuery.data?.map((plan) => (
              <button
                key={plan.tier}
                type="button"
                onClick={() => setSelectedPlan(plan)}
                className={`rounded-[1.75rem] border p-5 text-left transition ${
                  selectedPlan?.tier === plan.tier
                    ? 'border-primary-500 bg-primary-50'
                    : 'border-surface-200 bg-white hover:border-primary-500'
                }`}
              >
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <h3 className="text-lg font-semibold text-surface-950">{plan.name}</h3>
                    <p className="mt-2 text-sm text-surface-600">{plan.description}</p>
                  </div>
                  {plan.isPopular ? (
                    <span className="rounded-full bg-primary-600 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-white">Popular</span>
                  ) : null}
                </div>
                <p className="mt-6 text-3xl font-bold text-surface-950">₹{plan.priceMonthly.toLocaleString()}</p>
                <p className="mt-1 text-sm text-surface-600">per month</p>
              </button>
            ))
          )}
        </div>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Button variant="primary" className="w-full sm:w-auto" disabled={!selectedPlan} onClick={() => navigate('/register/checkout')}>
            Continue to checkout
          </Button>
          <Button variant="outline" className="w-full sm:w-auto" onClick={() => navigate('/register')}>
            Back to portal
          </Button>
        </div>
      </div>
    </div>
  );

  const stepTwoContent = (
    <div className="space-y-8">
      <div className="rounded-[2rem] border border-surface-200 bg-white p-8 shadow-sm">
        <div className="flex items-center gap-3 text-primary-600">
          <FileText className="h-5 w-5" />
          <h2 className="text-xl font-semibold text-surface-950">Complete secure payment</h2>
        </div>
        <p className="mt-4 text-sm leading-7 text-surface-600">
          Confirm your chosen plan and complete payment securely. Your candidate registration form becomes available after payment is initiated.
        </p>
        <div className="mt-8 rounded-[1.75rem] border border-surface-200 bg-surface-50 p-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-semibold text-surface-900">Plan</p>
              <p className="mt-2 text-lg font-semibold text-surface-950">{selectedPlan?.name}</p>
            </div>
            <p className="text-3xl font-semibold text-surface-950">₹{selectedPlan?.priceMonthly.toLocaleString()}</p>
          </div>
          <p className="mt-4 text-sm text-surface-600">{selectedPlan?.description}</p>
        </div>
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          <div className="rounded-3xl bg-surface-50 p-5">
            <p className="font-semibold text-surface-950">Why this matters</p>
            <p className="mt-4 text-sm text-surface-600">Payment confirms your campaign commitment and enables candidate profile activation.</p>
          </div>
          <div className="rounded-3xl bg-surface-50 p-5">
            <p className="font-semibold text-surface-950">What happens next</p>
            <p className="mt-4 text-sm text-surface-600">Once payment is started, you will provide candidate registration details and move to KYC verification.</p>
          </div>
        </div>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Button
            variant="primary"
            className="w-full sm:w-auto"
            loading={createOrder.isLoading}
            onClick={() => selectedPlan && createOrder.mutate(selectedPlan.tier)}
            disabled={!selectedPlan || orderCreated}
          >
            {orderCreated ? 'Processing payment...' : 'Proceed to payment'}
          </Button>
          <Button variant="outline" className="w-full sm:w-auto" onClick={() => navigate('/register/plan')}>
            Change plan
          </Button>
        </div>
      </div>
    </div>
  );

  const stepThreeContent = (
    <div className="space-y-8">
      <div className="rounded-[2rem] border border-surface-200 bg-white p-8 shadow-sm">
        <div className="flex items-center gap-3 text-primary-600">
          <ShieldCheck className="h-5 w-5" />
          <h2 className="text-xl font-semibold text-surface-950">Register candidate details</h2>
        </div>
        <p className="mt-4 text-sm leading-7 text-surface-600">
          Provide campaign leadership and profile details so your candidate page is ready once payment is accepted.
        </p>
        <div className="mt-8 grid gap-4">
          <Input label="Candidate name" value={candidateName} onChange={(event) => setCandidateName(event.target.value)} placeholder="Full name" />
          <Input label="Email address" type="email" value={candidateEmail} onChange={(event) => setCandidateEmail(event.target.value)} placeholder="you@example.com" />
          <Input label="Mobile number" value={candidatePhone} onChange={(event) => setCandidatePhone(event.target.value)} placeholder="Contact number" />
          <Input label="Office / constituency" value={candidateOffice} onChange={(event) => setCandidateOffice(event.target.value)} placeholder="Ward, district, or office" />
          <Input label="Campaign tagline" value={campaignTagline} onChange={(event) => setCampaignTagline(event.target.value)} placeholder="Winning slogan" />
          <Input label="Key campaign promise" value={campaignPromise} onChange={(event) => setCampaignPromise(event.target.value)} placeholder="Summarize your priority message" />
          <Button
            variant="primary"
            className="w-full"
            loading={submitCandidateDetails.isLoading}
            disabled={
              !candidateName.trim() ||
              !candidateEmail.includes('@') ||
              !candidatePhone.trim() ||
              !candidateOffice.trim() ||
              !campaignTagline.trim() ||
              !campaignPromise.trim() ||
              candidateDetailsSaved
            }
            onClick={() =>
              submitCandidateDetails.mutate({
                name: candidateName,
                email: candidateEmail,
                phone: candidatePhone,
                office: candidateOffice,
                tagline: campaignTagline,
                promise: campaignPromise,
              })
            }
          >
            {candidateDetailsSaved ? 'Details saved' : 'Save candidate registration'}
          </Button>
        </div>
      </div>
    </div>
  );

  const stepFourContent = (
    <div className="max-w-2xl mx-auto py-12 px-4">
      <Card className="bg-[#1E2A3A] border-primary-500/20">
        <CardBody className="text-center py-12 space-y-6">
          <div className="flex justify-center">
            <div className="p-4 bg-primary-500/10 rounded-full">
              <ShieldCheck className="w-12 h-12 text-primary-400" />
            </div>
          </div>
          <div>
            <h2 className="text-2xl font-bold text-white">KYC verification</h2>
            <p className="text-surface-400 text-sm mt-2">Complete identity verification to activate your campaign profile.</p>
          </div>
          {kycData?.kycStatus === 'PENDING' ? (
            <div className="py-4 space-y-4">
              <Loader2 className="w-8 h-8 text-primary-500 animate-spin mx-auto" />
              <p className="text-white font-medium">Verifying documents...</p>
              <p className="text-xs text-surface-500">This usually takes a few minutes.</p>
            </div>
          ) : kycData?.kycStatus === 'REJECTED' ? (
            <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-lg text-left">
              <div className="flex items-center gap-2 text-red-400 font-bold mb-2">
                <XCircle size={18} /> Verification failed
              </div>
              <p className="text-xs text-surface-300">{kycData.rejectionReason || 'Your documents were not accepted. Please retry with clearer documentation.'}</p>
              <Button className="mt-4 w-full" variant="primary" onClick={() => initiateKyc.mutate()} loading={initiateKyc.isLoading}>
                Retry KYC verification
              </Button>
            </div>
          ) : (
            <div className="space-y-6 text-left">
              <div className="rounded-3xl border border-surface-800/10 bg-surface-900 p-6">
                <p className="text-sm font-semibold text-white">Start KYC</p>
                <p className="mt-3 text-sm text-surface-400">Begin the secure KYC process and submit your documents in the provider flow.</p>
              </div>
              <Button className="w-full py-3" variant="primary" loading={initiateKyc.isLoading} onClick={() => initiateKyc.mutate()}>
                Start KYC verification
              </Button>
            </div>
          )}
        </CardBody>
      </Card>
    </div>
  );

  return (
    <main className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="space-y-8">
        <div className="rounded-[2rem] border border-surface-200 bg-white p-8 shadow-sm">
          <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.3em] text-primary-600">Pay-first registration</p>
              <h1 className="mt-4 text-3xl font-semibold text-surface-950">Create your campaign profile with secure payment and verification.</h1>
              <p className="mt-4 max-w-2xl text-sm leading-7 text-surface-600">
                Candidate registration begins with selecting a plan and processing payment. After payment, finish candidate details and KYC to activate your campaign profile.
              </p>
            </div>
            <div className="rounded-[1.75rem] bg-surface-50 p-6 shadow-sm">
              <p className="text-sm font-semibold text-surface-900">What to expect</p>
              <ul className="mt-4 space-y-3 text-sm text-surface-600">
                <li>Select a plan for your campaign and secure checkout.</li>
                <li>Save candidate registration details after payment initialization.</li>
                <li>Finish KYC verification to activate your verified profile.</li>
              </ul>
            </div>
          </div>
        </div>
        {renderStepIndicator()}
        {renderCurrentStepCard()}
        {step === 1 && stepOneContent}
        {step === 2 && stepTwoContent}
        {step === 3 && stepThreeContent}
        {step === 4 && stepFourContent}
      </div>
    </main>
  );
}
