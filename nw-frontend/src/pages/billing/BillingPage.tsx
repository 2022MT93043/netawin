import React, { useState, useEffect } from 'react';
import { 
  CheckCircle, 
  CreditCard, 
  Zap, 
  Users, 
  UserCheck,
  History,
  TrendingUp,
  ShieldCheck,
  ArrowUpRight
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { PageHeader } from '@/components/common/PageHeader';
import { Card, CardBody, CardHeader } from '@/components/ui';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { CardSkeleton } from '@/components/ui/Skeleton';
import { formatDate, formatCurrency } from '@/utils/format';
import type { PlanTier } from '@/types';
import { 
  useAiCreditStatus, 
  useSubscription, 
  useCancelSubscription,
  usePurchaseAddon,
  useVerifyAddonPayment
} from '@/hooks/useBilling';
import { useAnalyticsOverview } from '@/hooks/useAnalytics';
import { ConfirmModal } from '@/components/ui/Modal';
import { useAuth } from '@/hooks/useAuth';
import { AddOnsSection } from './AddOnsSection';

const PLAN_NAMES: Record<PlanTier, string> = {
  PLAN_1: 'Starter',
  PLAN_2: 'Growth',
  PLAN_3: 'Pro',
  PLAN_4: 'Enterprise',
  PLAN_5: 'Custom',
};

const PLAN_FEATURES: Record<PlanTier, string[]> = {
  PLAN_1: ['Up to 1,000 voters', '1 Campaign', '5 Agents', 'WhatsApp & SMS'],
  PLAN_2: ['Up to 10,000 voters', '5 Campaigns', '25 Agents', 'All channels', 'Analytics'],
  PLAN_3: [
    'Up to 100,000 voters',
    'Unlimited campaigns',
    '100 Agents',
    'AI content generation',
    'Priority support',
  ],
  PLAN_4: ['Unlimited voters', 'Unlimited everything', 'Custom integrations', 'Dedicated CSM'],
  PLAN_5: ['Tailored to your needs', 'Custom SLA', 'On-premise option'],
};

const PLAN_PRICES: Record<PlanTier, number> = {
  PLAN_1: 999,
  PLAN_2: 4999,
  PLAN_3: 14999,
  PLAN_4: 49999,
  PLAN_5: 0,
};

const PLAN_VOTER_LIMITS: Record<PlanTier, number> = { PLAN_1: 1000, PLAN_2: 10000, PLAN_3: 100000, PLAN_4: 1000000, PLAN_5: 0 };
const PLAN_AGENT_LIMITS: Record<PlanTier, number> = { PLAN_1: 5, PLAN_2: 25, PLAN_3: 100, PLAN_4: 1000, PLAN_5: 0 };

const STATUS_VARIANTS = {
  ACTIVE: 'success',
  TRIALING: 'info',
  PAST_DUE: 'error',
  CANCELLED: 'default',
} as const;

function UsageMeter({ label, used, total, icon: Icon, unit = '' }: { label: string, used: number, total: number, icon: any, unit?: string }) {
  const percent = Math.min((used / total) * 100, 100);
  const isOver = used > total;
  
  return (
    <div className="space-y-2">
      <div className="flex justify-between items-center text-xs">
        <div className="flex items-center gap-1.5 text-surface-400">
          <Icon size={14} />
          <span>{label}</span>
        </div>
        <span className={isOver ? 'text-error-400 font-bold' : 'text-white'}>
          {used.toLocaleString()}{unit} / {total > 999999 ? '∞' : total.toLocaleString()}{unit}
        </span>
      </div>
      <div className="h-1.5 w-full bg-surface-800 rounded-full overflow-hidden">
        <div 
          className={`h-full transition-all duration-500 ${isOver ? 'bg-error-500' : 'bg-primary-500'}`}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}

function DaysRemainingBar({ startDate, endDate }: { startDate: string, endDate: string }) {
  const start = new Date(startDate).getTime();
  const end = new Date(endDate).getTime();
  const now = Date.now();
  
  const total = end - start;
  const elapsed = now - start;
  const remainingDays = Math.ceil((end - now) / (1000 * 60 * 60 * 24));
  const percent = Math.max(0, Math.min(100 - (elapsed / total) * 100, 100));

  return (
    <div className="space-y-2">
      <div className="flex justify-between text-[10px] uppercase tracking-wider text-surface-500 font-bold">
        <span>Cycle Progress</span>
        <span>{remainingDays} days remaining</span>
      </div>
      <div className="h-2 w-full bg-surface-800 rounded-full overflow-hidden">
        <div 
          className="h-full bg-accent-500 transition-all duration-1000"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}

function AddOnCard({ title, description, price, type, onBuy }: { title: string, description: string, price: number, type: string, onBuy: (type: string, qty: number) => void }) {
  const [qty, setQty] = useState(1);
  return (
    <Card className="bg-[#1E2A3A] border-white/5">
      <CardBody className="p-4">
        <h4 className="font-bold text-white text-sm">{title}</h4>
        <p className="text-xs text-surface-400 mt-1 h-8 line-clamp-2">{description}</p>
        <div className="mt-4 flex items-center justify-between">
          <span className="text-lg font-bold text-primary-400">{formatCurrency(price * qty)}</span>
          <div className="flex items-center gap-2">
            <select 
              value={qty} 
              onChange={(e) => setQty(Number(e.target.value))}
              className="bg-[#0F1923] border border-white/10 text-white text-xs rounded px-1 py-1 focus:outline-none"
            >
              {[1, 2, 5, 10].map(v => <option key={v} value={v}>{v}</option>)}
            </select>
            <Button size="sm" variant="outline" className="h-8 py-0 px-3" onClick={() => onBuy(type, qty)}>Buy</Button>
          </div>
        </div>
      </CardBody>
    </Card>
  );
}

function PlanCard({ tier, current }: { tier: PlanTier; current: boolean }) {
  const features = PLAN_FEATURES[tier];
  const price = PLAN_PRICES[tier];

  return (
    <div
      className={`relative rounded-brand-lg border p-5 transition-colors ${
        current
          ? 'border-primary-500 bg-primary-50 dark:bg-primary-900/20'
          : 'border-surface-200 dark:border-surface-700 bg-white dark:bg-surface-800 hover:border-primary-300'
      }`}
    >
      {current && (
        <span className="absolute -top-2.5 left-4 rounded-full bg-primary-500 px-2.5 py-0.5 text-xs font-semibold text-white">
          Current Plan
        </span>
      )}
      <h3 className="font-bold text-surface-800 dark:text-surface-100">{PLAN_NAMES[tier]}</h3>
      <p className="mt-1 text-xl font-bold text-primary-600 dark:text-primary-400">
        {price > 0 ? `${formatCurrency(price)}/mo` : 'Contact Sales'}
      </p>
      <ul className="mt-3 space-y-1.5">
        {features.map((f) => (
          <li
            key={f}
            className="flex items-center gap-2 text-sm text-surface-600 dark:text-surface-300"
          >
            <CheckCircle size={14} className="flex-shrink-0 text-success" />
            {f}
          </li>
        ))}
      </ul>
      {!current && (
        <Link to="/dashboard/billing/plans">
          <Button variant="outline" size="sm" className="mt-4 w-full">
            Upgrade <ArrowUpRight size={13} />
          </Button>
        </Link>
      )}
    </div>
  );
}

export default function BillingPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: sub, isLoading } = useSubscription() as any;
  const { data: credits } = useAiCreditStatus() as any;
  const { data: analytics } = useAnalyticsOverview() as any;
  const { mutate: cancelSub, isPending: isCancelling } = useCancelSubscription();
  const { mutate: initAddon } = usePurchaseAddon();
  const { mutate: verifyAddon } = useVerifyAddonPayment();

  const [isCancelModalOpen, setIsCancelModalOpen] = useState(false);

  // Load Razorpay script dynamically
  useEffect(() => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    document.body.appendChild(script);
    
    return () => {
      const rzpScript = document.querySelector('script[src*="razorpay"]');
      if (rzpScript) document.body.removeChild(rzpScript);
    };
  }, []);

  const handleBuyAddon = (type: string, quantity: number) => {
    initAddon({ type, quantity }, {
      onSuccess: (order) => {
        const options = {
          key: order.keyId,
          amount: order.amount,
          currency: order.currency,
          name: "NetaWin",
          description: `${quantity} x ${type.replace(/_/g, ' ')}`,
          order_id: order.orderId,
          prefill: { name: user?.fullName, email: user?.email },
          handler: (response: any) => {
            verifyAddon({
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
              type: order.type,
              quantity: order.quantity
            });
          },
          theme: { color: "#2B5F8E" },
        };
        const rzp = new (window as any).Razorpay(options);
        rzp.open();
      }
    });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Billing"
        subtitle="Manage your subscription and resource credits."
        breadcrumbs={[{ label: 'Home', to: '/dashboard' }, { label: 'Billing' }]}
        actions={
          <Link to="/dashboard/billing/history">
            <Button variant="outline" size="sm">
              <History size={16} className="mr-2" /> Billing History
            </Button>
          </Link>
        }
      />

      {isLoading ? (
        <CardSkeleton />
      ) : sub ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <Card className="lg:col-span-2 bg-[#1E2A3A] border-white/5">
            <CardHeader className="flex flex-row items-center justify-between border-b border-white/5">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-primary-500/10 rounded-lg">
                  <CreditCard className="text-primary-400" size={20} />
                </div>
                <h2 className="font-bold text-white">Active Plan: {PLAN_NAMES[sub.planTier]}</h2>
              </div>
              <Badge variant={STATUS_VARIANTS[sub.status] as any}>{sub.status}</Badge>
            </CardHeader>
            <CardBody className="space-y-6 py-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <UsageMeter 
                  label="AI Content Credits" 
                  used={credits?.used ?? 0} 
                  total={credits?.limit ?? 0} 
                  icon={Zap} 
                />
                <UsageMeter 
                  label="Voter Database" 
                  used={analytics?.totalVoters ?? 0} 
                  total={PLAN_VOTER_LIMITS[sub.planTier] ?? 0} 
                  icon={Users} 
                />
                <UsageMeter 
                  label="Field Agents" 
                  used={analytics?.totalAgents ?? 0} 
                  total={PLAN_AGENT_LIMITS[sub.planTier] ?? 0} 
                  icon={UserCheck} 
                />
                <UsageMeter 
                  label="Engagement Rate" 
                  used={Math.round((analytics?.engagementRate ?? 0) * 100)} 
                  total={100} 
                  icon={TrendingUp}
                  unit="%" 
                />
              </div>
              
              <div className="pt-4 border-t border-white/5">
                <DaysRemainingBar 
                  startDate={(sub as any).currentPeriodStart} 
                  endDate={(sub as any).currentPeriodEnd} 
                />
              </div>
            </CardBody>
            <div className="p-4 bg-[#0F1923]/30 flex justify-between items-center rounded-b-brand-lg">
              <p className="text-xs text-surface-500">Renews on {formatDate(sub.currentPeriodEnd)}</p>
              <div>
                <Button variant="ghost" size="sm" className="text-error-400" onClick={() => setIsCancelModalOpen(true)}>
                  Cancel Subscription
                </Button>
                <Link to="/dashboard/billing/plans">
                  <Button size="sm" className="ml-2">Upgrade Plan</Button>
                </Link>
              </div>
            </div>
          </Card>

          <div className="space-y-6">
            <Card className="bg-accent-500/5 border-accent-500/10">
              <CardBody className="p-6 space-y-4">
                <div className="flex items-center gap-2 text-accent-400">
                  <TrendingUp size={20} />
                  <h3 className="font-bold">Upgrade for more power</h3>
                </div>
                <p className="text-sm text-surface-300 leading-relaxed">
                  Get higher limits, advanced analytics, and priority publishing support by upgrading to a higher tier.
                </p>
                <Link to="/dashboard/billing/plans">
                  <Button variant="outline" className="w-full border-accent-500/30 text-accent-400 hover:bg-accent-500/10">
                    Compare Plans
                  </Button>
                </Link>
              </CardBody>
            </Card>

            <Card className="bg-[#1E2A3A] border-white/5">
              <CardBody className="p-4 flex items-center gap-4">
                <div className="h-10 w-10 rounded-full bg-primary-500/10 flex items-center justify-center text-primary-400">
                  <ShieldCheck size={20} />
                </div>
                <div>
                  <p className="text-sm font-bold text-white">Secure Payments</p>
                  <p className="text-[10px] text-surface-500 uppercase font-bold tracking-tight">Verified by Razorpay</p>
                </div>
              </CardBody>
            </Card>
          </div>
        </div>
      ) : null}

      <div className="pt-8">
        <AddOnsSection onBuy={handleBuyAddon} />
      </div>

      <ConfirmModal
        open={isCancelModalOpen}
        onClose={() => setIsCancelModalOpen(false)}
        onConfirm={() => {
          cancelSub({ id: sub?.id ?? '', reason: 'User requested cancellation' });
          setIsCancelModalOpen(false);
        }}
        title="Cancel Subscription?"
        message="Your plan will remain active until the end of the current billing cycle. After that, your account will be limited to read-only access."
        confirmLabel="Confirm Cancellation"
        loading={isCancelling}
        variant="danger"
      />
    </div>
  );
}
