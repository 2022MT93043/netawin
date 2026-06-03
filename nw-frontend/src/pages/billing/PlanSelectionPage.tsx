import React, { useState, useMemo, useEffect } from 'react';
import { Check, ArrowLeft, Zap, Shield, Rocket, Globe, Minus, Info } from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import { PageHeader } from '@/components/common/PageHeader';
import { Card, CardBody, Button, Badge, Skeleton } from '@/components/ui';
import { useSubscription, useCreateUpgradeOrder, useVerifyUpgrade, useAuth, usePlans, usePlanFeatures } from '@/hooks';
import { formatCurrency } from '@/utils/format';
import { toast } from 'sonner';
import { cn } from '@/utils/cn';
import type { PlanTier, Plan } from '@/types';

const PLAN_STYLE_MAP: Record<string, { icon: any; color: string }> = {
  PLAN_1: { icon: Rocket, color: 'text-blue-500' },
  PLAN_2: { icon: Zap, color: 'text-amber-500' },
  PLAN_3: { icon: Shield, color: 'text-primary-500' },
  PLAN_4: { icon: Globe, color: 'text-purple-500' },
};

export default function PlanSelectionPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { data: sub } = useSubscription();
  const { data: remotePlans, isLoading: plansLoading } = usePlans();
  const { data: dynamicFeatures, isLoading: featuresLoading } = usePlanFeatures();
  const { mutate: initUpgrade, isPending: isInitializing } = useCreateUpgradeOrder();
  const { mutate: verifyUpgrade, isPending: isVerifying } = useVerifyUpgrade();
  const [selectedTier, setSelectedTier] = useState<PlanTier | null>(null);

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

  const groupedFeatures = useMemo(() => {
    if (!dynamicFeatures) return [];
    
    const groups: { category: string; features: any[] }[] = [];
    
    dynamicFeatures.forEach((f: any) => {
      const categoryName = f.category || 'General';
      let group = groups.find(g => g.category === categoryName);
      
      if (!group) {
        group = { category: categoryName, features: [] };
        groups.push(group);
      }
      
      group.features.push({
        label: f.label,
        description: f.description,
        values: f.values.reduce((acc: any, v: any) => {
          let finalValue: any = v.value;
          if (v.value === 'true') finalValue = true;
          if (v.value === 'false') finalValue = false;
          return { ...acc, [v.planTier]: finalValue };
        }, {})
      });
    });
    
    return groups;
  }, [dynamicFeatures]);

  const handleUpgrade = (tier: PlanTier) => {
    setSelectedTier(tier);
    initUpgrade(tier, {
      onSuccess: (order) => {
        const options = {
          key: order.keyId,
          amount: order.amount,
          currency: order.currency,
          name: "NetaWin",
          description: `Upgrade to ${tier.replace('_', ' ')} Plan`,
          order_id: order.orderId,
          prefill: {
            name: user?.fullName,
            email: user?.email,
          },
          handler: (response: any) => {
            verifyUpgrade({
              razorpayOrderId: response.razorpay_order_id,
              razorpayPaymentId: response.razorpay_payment_id,
              razorpaySignature: response.razorpay_signature,
              planTier: tier
            }, {
              onSuccess: () => {
                navigate('/dashboard/billing');
              }
            });
          },
          modal: {
            ondismiss: () => {
              setSelectedTier(null);
              toast.info('Upgrade cancelled');
            },
          },
          theme: { color: "#2B5F8E" },
        };

        const rzp = new (window as any).Razorpay(options);
        rzp.open();
      },
      onError: () => setSelectedTier(null)
    });
  };

  const plans = remotePlans?.map(p => ({
    ...p,
    ...(PLAN_STYLE_MAP[p.tier] || { icon: Rocket, color: 'text-surface-400' })
  })) ?? [];

  return (
    <div className="space-y-6 animate-fade-in pb-12">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="sm" onClick={() => navigate(-1)} className="text-surface-400">
          <ArrowLeft size={16} className="mr-2" /> Back
        </Button>
      </div>

      <div className="text-center max-w-2xl mx-auto mb-12">
        <h1 className="text-3xl font-bold text-white mb-3">Choose Your Campaign Power</h1>
        <p className="text-surface-400">
          From local booths to state-wide movements, NetaWin scales with your ambition. 
          Upgrade now to unlock advanced voter intelligence and AI-powered outreach.
        </p>
      </div>

      {plansLoading || featuresLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 px-4">
          {[1, 2, 3, 4].map((i) => (
            <Skeleton key={i} className="h-[500px] w-full rounded-brand-lg" />
          ))}
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 px-4">
            {plans.map((plan) => {
              const isCurrent = sub?.planTier === plan.tier;
              const isProcessing = isInitializing && selectedTier === plan.tier;
              const Icon = plan.icon;

              return (
                <Card 
                  key={plan.tier}
                  className={cn(
                    "relative flex flex-col border-2 transition-all duration-300",
                    plan.isPopular ? "border-primary-500 scale-105 z-10 shadow-lg" : "border-white/5 bg-[#1E2A3A]",
                    isCurrent && "opacity-80"
                  )}
                >
                  {plan.isPopular && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                      <Badge variant="success" className="px-3 py-1 text-[10px] uppercase tracking-wider font-bold">
                        Most Recommended
                      </Badge>
                    </div>
                  )}

                  <CardBody className="flex-1 p-6 flex flex-col">
                    <div className="mb-6">
                      <div className={cn("w-12 h-12 rounded-xl bg-surface-900/50 flex items-center justify-center mb-4", plan.color)}>
                        <Icon size={24} />
                      </div>
                      <h3 className="text-xl font-bold text-white uppercase tracking-tight">{plan.name}</h3>
                      <p className="text-xs text-surface-500 mt-1">{plan.description}</p>
                    </div>

                    <div className="mb-8">
                      <div className="flex items-baseline gap-1">
                        <span className="text-3xl font-bold text-white">{formatCurrency(plan.priceMonthly)}</span>
                        <span className="text-sm text-surface-500">/mo</span>
                      </div>
                      <p className="text-[10px] text-surface-600 mt-1 uppercase font-semibold">Billed Annually</p>
                    </div>

                    <div className="flex-1 space-y-4 mb-8">
                      {plan.features.slice(0, 4).map((feature, i) => (
                        <div key={i} className="flex gap-3">
                          <Check size={16} className="text-success mt-0.5 shrink-0" />
                          <span className="text-sm text-surface-300 leading-tight">{feature}</span>
                        </div>
                      ))}
                    </div>

                    <Button
                      className="w-full"
                      variant={plan.isPopular ? 'primary' : 'outline'}
                      disabled={isCurrent || isInitializing || isVerifying}
                      loading={isProcessing || (isVerifying && selectedTier === plan.tier)}
                      onClick={() => handleUpgrade(plan.tier as PlanTier)}
                    >
                      {isCurrent ? 'Current Plan' : 'Select Plan'}
                    </Button>
                  </CardBody>
                </Card>
              );
            })}
          </div>

          {/* Detailed Comparison Table */}
          <div className="mt-24 px-4">
            <h2 className="text-2xl font-bold text-white text-center mb-12">Compare All Features</h2>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="border-b border-white/5">
                    <th className="py-6 px-4 text-left text-surface-400 font-medium text-sm">Feature</th>
                    {plans.map((p) => (
                      <th key={p.tier} className="py-6 px-4 text-center text-white font-bold">{p.name}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {groupedFeatures.map((group) => (
                    <React.Fragment key={group.category}>
                      <tr className="bg-white/[0.02]">
                        <td colSpan={plans.length + 1} className="py-4 px-4 text-xs font-bold uppercase tracking-widest text-primary-400">
                          {group.category}
                        </td>
                      </tr>
                      {group.features.map((feature, idx) => (
                        <tr key={idx} className="hover:bg-white/5 transition-colors">
                          <td className="py-5 px-4 text-sm text-surface-300 pl-8">
                            <div className="flex items-center gap-2">
                              {feature.label}
                              {feature.description && (
                                <div className="group relative">
                                  <Info size={14} className="text-surface-500 cursor-help" />
                                  <div className="absolute bottom-full left-0 mb-2 hidden group-hover:block w-64 p-3 bg-[#1E2A3A] text-xs text-surface-200 border border-white/10 rounded-lg shadow-xl z-50 font-normal leading-relaxed">
                                    {feature.description}
                                  </div>
                                </div>
                              )}
                            </div>
                          </td>
                          {plans.map((p) => {
                            const val = feature.values[p.tier];
                            return (
                              <td key={p.tier} className="py-5 px-4 text-center text-sm">
                                {typeof val === 'boolean' ? (
                                  val ? <Check className="mx-auto text-success" size={18} /> : <Minus className="mx-auto text-surface-600" size={18} />
                                ) : (
                                  <span className="text-surface-100">{val}</span>
                                )}
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </React.Fragment>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}

      <div className="mt-12 text-center text-surface-500">
        <p className="text-sm">Need a custom enterprise solution? <Link to="/support" className="text-primary-400 hover:underline">Contact our sales team</Link></p>
      </div>
    </div>
  );
}