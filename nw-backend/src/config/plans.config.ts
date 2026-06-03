import { PlanTier } from '@prisma/client';

export interface Plan {
  tier: PlanTier;
  name: string;
  priceMonthly: number;
  description: string;
  features: string[];
  isPopular?: boolean;
}

/**
 * Centralized plan configuration for NetaWin.
 * Prices are in INR (paise not used here for display, but service handles conversions).
 */
export const PLANS: Plan[] = [
  {
    tier: 'PLAN_1',
    name: 'Starter',
    priceMonthly: 999,
    description: 'Perfect for local grassroots campaigns.',
    features: ['Up to 1,000 voters', '1 Active Campaign', '5 Field Agents', 'WhatsApp & SMS connectivity'],
  },
  {
    tier: 'PLAN_2',
    name: 'Growth',
    priceMonthly: 4999,
    description: 'Scale your outreach with more tools.',
    features: ['Up to 10,000 voters', '5 Active Campaigns', '25 Field Agents', 'Full multi-channel publishing', 'Basic Analytics'],
  },
  {
    tier: 'PLAN_3',
    name: 'Pro',
    priceMonthly: 14999,
    description: 'Professional grade campaign management.',
    features: ['Up to 100,000 voters', 'Unlimited Campaigns', '100 Field Agents', 'AI Content Generation', 'Advanced Analytics', 'Priority Support'],
    isPopular: true,
  },
  {
    tier: 'PLAN_4',
    name: 'Enterprise',
    priceMonthly: 49999,
    description: 'Full capacity for state-level elections.',
    features: ['Unlimited voters', 'Unlimited everything', 'Custom integrations', 'Dedicated Account Manager', 'SLA Guarantees'],
  },
];

export const PLAN_PRICES: Record<PlanTier, number> = PLANS.reduce((acc, plan) => {
  acc[plan.tier] = plan.priceMonthly;
  return acc;
}, {} as Record<PlanTier, number>);