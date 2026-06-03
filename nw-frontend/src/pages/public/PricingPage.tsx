import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Sparkles, Users, CheckCircle2 } from 'lucide-react';
import { Spinner } from '@/components/ui';
import { billingService, type Plan } from '@/services/billing.service';
import { PublicPage } from './PublicPage';

const planTierOrder: Record<string, number> = {
  PLAN_1: 0,
  PLAN_2: 1,
  PLAN_3: 2,
  PLAN_4: 3,
  PLAN_5: 4,
};

const planCopy: Record<
  string,
  {
    positioning: string;
    outcomes: string[];
    upsell: string;
    highlight: string;
  }
> = {
  Starter: {
    positioning: 'Secure candidate onboarding for small campaign pilots.',
    outcomes: ['Launch registration and outreach in under 24 hours', 'Keep onboarding secure with pay-first candidate intake'],
    upsell: 'Add extra volunteer engagement packs and AI content credits.',
    highlight: 'Best for small teams launching first public campaigns.',
  },
  Growth: {
    positioning: 'Scale field operations with volunteer, media, and compliance tools.',
    outcomes: ['Mobilize volunteers faster with clear task workflows', 'Keep outreach consistent across campaigns with public portal support'],
    upsell: 'Upgrade with premium field analytics and campaign media bundles.',
    highlight: 'Great for expanding teams needing campaign coordination and outreach.',
  },
  Pro: {
    positioning: 'Power high-impact campaigns with advanced analytics and compliance.',
    outcomes: ['Track turnout and engagement across every campaign channel', 'Protect registration with built-in KYC and DPDP-ready workflows'],
    upsell: 'Add custom reporting, media support, and dedicated campaign onboarding.',
    highlight: 'Ideal for campaigns that need control, visibility, and trusted execution.',
  },
  Enterprise: {
    positioning: 'Bring enterprise-level campaign operations to large-scale political teams.',
    outcomes: ['Manage multi-region campaigns with premium support', 'Deliver campaign visibility and compliance at scale'],
    upsell: 'Extend with custom integrations, dedicated service, and enhanced security.',
    highlight: 'Designed for statewide, MP-level, and major organizational campaigns.',
  },
};

export default function PricingPage() {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    setLoading(true);

    billingService
      .getPlans()
      .then((data) => {
        if (!mounted) return;
        setPlans(data.sort((a, b) => (planTierOrder[a.tier] ?? 0) - (planTierOrder[b.tier] ?? 0)));
      })
      .catch((err) => {
        if (!mounted) return;
        setError(err instanceof Error ? err.message : 'Unable to load pricing plans.');
      })
      .finally(() => {
        if (!mounted) return;
        setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, []);

  const allFeatures = useMemo(() => {
    const featureSet = new Set<string>();
    plans.forEach((plan) => plan.features.forEach((feature) => featureSet.add(feature)));
    return Array.from(featureSet);
  }, [plans]);

  return (
    <PublicPage
      title="Pricing"
      description="Select the campaign plan that fits your team and election scale. Pay before profile creation for fraud-safe onboarding."
      ctaLabel="Register now"
      ctaTo="/register"
    >
      <div className="mt-10 grid gap-6 lg:grid-cols-[1.3fr_0.9fr]">
        <div className="mb-6 col-span-full">
          <p className="neta-slogan">Simple pricing for growing campaign teams.</p>
          <p className="neta-hero-quote mt-2">Choose the plan that matches your field team, outreach cadence, and compliance posture.</p>
        </div>
        <div className="rounded-[2rem] border border-surface-200 bg-surface-50 p-8 shadow-sm">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.28em] text-primary-600">Pricing built for campaigns</p>
              <h2 className="mt-4 text-3xl font-semibold text-surface-950">Plans that grow with your political team.</h2>
            </div>
            <div className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-surface-900 shadow-sm">Trusted for public registration</div>
          </div>

          <p className="mt-6 text-sm leading-7 text-surface-600">
            Every plan includes pay-first onboarding, candidate mini-sites, volunteer coordination, and compliance tooling. Start with a suitable size and scale as your campaign expands.
          </p>

          <div className="mt-8 grid gap-4 sm:grid-cols-3">
            {[
              {
                icon: <ShieldCheck className="h-5 w-5 text-primary-600" />,
                title: 'Paid onboarding',
                description: 'Secure registration before profiles go live.',
              },
              {
                icon: <Sparkles className="h-5 w-5 text-primary-600" />,
                title: 'AI-ready',
                description: 'Content, outreach, and media tools included.',
              },
              {
                icon: <Users className="h-5 w-5 text-primary-600" />,
                title: 'Volunteer-ready',
                description: 'Election-day and field execution support.',
              },
            ].map((item) => (
              <div key={item.title} className="rounded-3xl bg-white p-5 shadow-sm">
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-primary-50 text-primary-600">{item.icon}</div>
                <p className="mt-4 font-semibold text-surface-950">{item.title}</p>
                <p className="mt-2 text-sm text-surface-600">{item.description}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-[2rem] border border-primary-500 bg-primary-50 p-8 shadow-sm">
          <h3 className="text-lg font-semibold text-surface-950">Need a custom campaign package?</h3>
          <p className="mt-4 text-sm leading-7 text-surface-700">
            Contact our team for enterprise-grade support, custom onboarding, and extended field operations services.
          </p>
          <Link
            to="/contact"
            className="mt-6 inline-flex items-center justify-center rounded-full bg-surface-950 px-5 py-3 text-sm font-semibold text-white transition hover:bg-surface-800"
          >
            Contact sales
          </Link>
        </div>
      </div>

      {loading ? (
        <div className="py-20 text-center">
          <Spinner className="mx-auto" />
          <p className="mt-6 text-sm text-surface-600">Loading plans...</p>
        </div>
      ) : error ? (
        <div className="rounded-[2rem] border border-red-200 bg-red-50 p-8 text-center text-sm text-red-700">
          {error}
        </div>
      ) : (
        <>
          <div className="mt-10 grid gap-6 xl:grid-cols-4">
            {plans.map((plan) => (
              <div
                key={plan.tier}
                className={`group rounded-[2rem] border p-6 shadow-sm transition hover:border-primary-500 hover:shadow-lg ${
                  plan.isPopular ? 'border-primary-500 bg-primary-50' : 'border-surface-200 bg-white'
                }`}
              >
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <h2 className="text-xl font-semibold text-surface-950">{plan.name}</h2>
                    <p className="mt-2 text-sm font-semibold text-surface-900">{planCopy[plan.name]?.positioning ?? plan.description}</p>
                    <p className="mt-3 text-sm text-surface-600">{plan.description}</p>
                  </div>
                  {plan.isPopular ? (
                    <span className="rounded-full bg-primary-600 px-3 py-1 text-xs font-semibold uppercase tracking-[0.16em] text-white">
                      Popular
                    </span>
                  ) : null}
                </div>

                <p className="mt-8 text-4xl font-bold tracking-tight text-surface-950">₹{plan.priceMonthly.toLocaleString()}</p>
                <p className="mt-2 text-sm text-surface-600">per month</p>

                <div className="mt-6 space-y-3 text-sm text-surface-600">
                  {planCopy[plan.name]?.outcomes.map((outcome) => (
                    <p key={outcome} className="flex items-start gap-3">
                      <span className="mt-1 h-2 w-2 rounded-full bg-primary-600" />
                      <span>{outcome}</span>
                    </p>
                  ))}
                </div>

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
                  Choose {plan.name}
                </Link>
                {planCopy[plan.name]?.upsell ? (
                  <p className="mt-4 text-xs text-primary-700">{planCopy[plan.name].upsell}</p>
                ) : null}
              </div>
            ))}
          </div>

          <div className="mt-12 overflow-x-auto rounded-[2rem] border border-surface-200 bg-surface-50 p-8 shadow-sm">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h3 className="text-lg font-semibold text-surface-950">Compare plan features</h3>
                <p className="mt-3 text-sm text-surface-600">
                  See the capabilities included in each plan and choose the tier that fits your campaign team, outreach needs, and compliance requirements.
                </p>
              </div>
              <div className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-surface-900 shadow-sm">
                Pay-first KYC and candidate onboarding included.
              </div>
            </div>

            <div className="mt-8 min-w-full overflow-x-auto">
              <table className="min-w-full text-left text-sm text-surface-600">
                <thead>
                  <tr>
                    <th className="pb-3 pr-8 font-semibold text-surface-900">Feature</th>
                    {plans.map((plan) => (
                      <th key={plan.tier} className="pb-3 pr-8 font-semibold text-surface-900">
                        {plan.name}
                      </th>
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
            </div>
          </div>
        </>
      )}
    </PublicPage>
  );
}
