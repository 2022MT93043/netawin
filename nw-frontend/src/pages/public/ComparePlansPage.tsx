import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { Spinner } from '@/components/ui';
import { billingService } from '@/services/billing.service';
import { PublicPage } from './PublicPage';

export default function ComparePlansPage() {
  const { data: plans, isLoading, isError } = useQuery({
    queryKey: ['public-plans'],
    queryFn: billingService.getPlans,
  });

  const allFeatures = useMemo(() => {
    const featureSet = new Set<string>();
    plans?.forEach((plan) => plan.features.forEach((feature) => featureSet.add(feature)));
    return Array.from(featureSet);
  }, [plans]);

  if (isLoading) {
    return (
      <PublicPage title="Compare Plans" description="Compare features across campaign plans.">
        <div className="py-20 text-center">
          <Spinner className="mx-auto" />
          <p className="mt-6 text-sm text-surface-600">Loading plan comparison...</p>
        </div>
      </PublicPage>
    );
  }

  if (isError || !plans) {
    return (
      <PublicPage title="Compare Plans" description="Compare features across campaign plans.">
        <div className="rounded-[2rem] border border-red-200 bg-red-50 p-8 text-center text-sm text-red-700">
          Unable to load plan comparison. Please try again later.
        </div>
      </PublicPage>
    );
  }

  return (
    <PublicPage title="Compare Plans" description="Compare campaign plans side by side and choose the package that fits your team and election scale." ctaLabel="Choose a plan" ctaTo="/pricing">
      <div className="mt-10 space-y-10">
        <section className="rounded-[2rem] border border-surface-200 bg-surface-50 p-10 shadow-sm">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.35em] text-primary-700">Plan comparison</p>
              <h2 className="mt-4 text-3xl font-semibold text-surface-950">Find the right campaign plan for your needs.</h2>
            </div>
            <div className="rounded-full bg-white px-4 py-3 text-sm font-semibold text-surface-900 shadow-sm">Pay-first onboarding included</div>
          </div>
          <p className="mt-5 text-sm leading-7 text-surface-600">
            Review pricing, feature coverage, and recommended plans to decide the best fit for your candidate registration and campaign operations.
          </p>
        </section>

        <section className="grid gap-6 xl:grid-cols-4">
          {plans.map((plan) => (
            <div key={plan.tier} className={`rounded-[2rem] border p-6 shadow-sm transition ${plan.isPopular ? 'border-primary-500 bg-primary-50' : 'border-surface-200 bg-white'}`}>
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h3 className="text-xl font-semibold text-surface-950">{plan.name}</h3>
                  <p className="mt-2 text-sm text-surface-600">{plan.description}</p>
                </div>
                {plan.isPopular ? (
                  <span className="rounded-full bg-primary-600 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-white">Popular</span>
                ) : null}
              </div>
              <p className="mt-8 text-4xl font-bold tracking-tight text-surface-950">₹{plan.priceMonthly.toLocaleString()}</p>
              <p className="mt-2 text-sm text-surface-600">per month</p>
              <ul className="mt-6 space-y-3 text-sm text-surface-600">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-3">
                    <span className="mt-1 h-2 w-2 rounded-full bg-primary-600" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
              <Link
                to="/register"
                className="mt-8 inline-flex w-full items-center justify-center rounded-full bg-primary-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-primary-700"
              >
                Choose plan
              </Link>
            </div>
          ))}
        </section>

        <section className="overflow-x-auto rounded-[2rem] border border-surface-200 bg-white p-8 shadow-sm">
          <table className="min-w-full text-left text-sm text-surface-600">
            <thead>
              <tr>
                <th className="pb-3 pr-8 font-semibold text-surface-900">Feature</th>
                {plans.map((plan) => (
                  <th key={plan.tier} className="pb-3 pr-8 font-semibold text-surface-900">{plan.name}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-surface-200">
              {allFeatures.map((feature) => (
                <tr key={feature}>
                  <td className="py-3 pr-8 font-medium text-surface-900">{feature}</td>
                  {plans.map((plan) => (
                    <td key={`${plan.tier}-${feature}`} className="py-3 pr-8">
                      {plan.features.includes(feature) ? <CheckCircle2 className="inline h-4 w-4 text-primary-600" /> : '–'}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      </div>
    </PublicPage>
  );
}
