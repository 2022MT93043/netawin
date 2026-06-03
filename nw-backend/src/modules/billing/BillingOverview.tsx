import React from 'react';
import { CreditCard, Zap, Calendar, ArrowUpRight, History } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Card, CardBody, Badge, Button, Skeleton } from '@/components/ui';
import { useSubscription, useAiCreditStatus } from '@/hooks/useBilling';
import { formatDate } from '@/utils/format';
import { cn } from '@/utils/cn';

/**
 * BillingOverview provides a summary of the current plan and resource usage
 * within the Settings or Billing context.
 */
export function BillingOverview() {
  const { data: sub, isLoading: subLoading } = useSubscription();
  const { data: credits, isLoading: creditsLoading } = useAiCreditStatus();

  const isLoading = subLoading || creditsLoading;

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-48 w-full rounded-brand-lg" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Skeleton className="h-32 w-full rounded-brand-lg" />
          <Skeleton className="h-32 w-full rounded-brand-lg" />
        </div>
      </div>
    );
  }

  const aiUsedPercent = credits ? (credits.used / credits.totalCapacity) * 100 : 0;
  const isLowCredits = credits ? (credits.totalAvailable / credits.totalCapacity) < 0.15 : false;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Main Plan Information */}
      <Card className="bg-[#1E2A3A] border-white/5 overflow-hidden">
        <CardBody className="p-0">
          <div className="p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 border-b border-white/5">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-primary-500/10 rounded-lg">
                <CreditCard className="w-6 h-6 text-primary-400" />
              </div>
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="text-xl font-bold text-white">
                    {sub?.planTier?.replace('_', ' ') || 'Active Plan'}
                  </h3>
                  <Badge variant="success">Active</Badge>
                </div>
                <p className="text-sm text-surface-400">
                  Your subscription renews on {sub?.currentPeriodEnd ? formatDate(sub.currentPeriodEnd) : 'N/A'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Link to="/dashboard/billing/history">
                <Button variant="outline" size="sm">
                  <History size={16} className="mr-2" /> History
                </Button>
              </Link>
              <Link to="/dashboard/billing/plans">
                <Button size="sm" className="bg-primary-500 hover:bg-primary-600">
                  Upgrade Plan <ArrowUpRight size={16} className="ml-1" />
                </Button>
              </Link>
            </div>
          </div>
          
          <div className="p-6 bg-[#0F1923]/30 grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-1">
              <span className="text-xs text-surface-500 uppercase font-semibold tracking-wider">Amount</span>
              <p className="text-lg font-bold text-white">
                ₹{(sub?.priceMonthly ?? 0).toLocaleString()}<span className="text-sm font-normal text-surface-500">/mo</span>
              </p>
            </div>
            <div className="space-y-1">
              <span className="text-xs text-surface-500 uppercase font-semibold tracking-wider">Payment Method</span>
              <p className="text-sm text-surface-200">Razorpay •••• {sub?.razorpaySubId?.slice(-4) || 'Auto'}</p>
            </div>
            <div className="space-y-1">
              <span className="text-xs text-surface-500 uppercase font-semibold tracking-wider">Status</span>
              <div className="flex items-center gap-2 text-sm text-success">
                <div className="w-2 h-2 rounded-full bg-success animate-pulse" />
                Subscribed
              </div>
            </div>
          </div>
        </CardBody>
      </Card>

      {/* Resource Usage Tracking */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* AI Credit Usage */}
        <Card className="bg-[#1E2A3A] border-white/5">
          <div className="p-6">
            <div className="flex justify-between items-start mb-4">
              <div className="flex items-center gap-2">
                <Zap size={18} className="text-accent-400" />
                <h4 className="font-semibold text-white">AI Content Credits</h4>
              </div>
              {isLowCredits && (
                <Badge variant="warning" className="animate-pulse">Low Credits</Badge>
              )}
            </div>
            
            <div className="space-y-4">
              <div className="flex justify-between text-sm">
                <span className="text-surface-400">Monthly Usage</span>
                <span className="text-white font-medium">
                  {credits?.used.toLocaleString()} / {credits?.limit.toLocaleString()}
                </span>
              </div>
              
              <div className="h-2 w-full bg-surface-900 rounded-full overflow-hidden">
                <div 
                  className={cn(
                    "h-full transition-all duration-700 ease-in-out",
                    isLowCredits ? "bg-warning" : "bg-primary-500"
                  )}
                  style={{ width: `${Math.min(aiUsedPercent, 100)}%` }}
                />
              </div>

              {credits && credits.addonRemaining > 0 && (
                <div className="p-3 bg-accent-500/5 border border-accent-500/10 rounded-lg flex justify-between items-center">
                  <div className="text-xs">
                    <p className="text-accent-400 font-semibold uppercase">Add-on Balance</p>
                    <p className="text-surface-500">Extra credits from purchased packs</p>
                  </div>
                  <span className="text-sm font-bold text-accent-400">
                    +{credits.addonRemaining.toLocaleString()}
                  </span>
                </div>
              )}
            </div>
          </div>
        </Card>

        {/* Campaign Cycle Card */}
        <Card className="bg-[#1E2A3A] border-white/5">
          <div className="p-6">
            <div className="flex items-center gap-2 mb-4">
              <Calendar size={18} className="text-primary-400" />
              <h4 className="font-semibold text-white">Billing Cycle</h4>
            </div>
            <p className="text-sm text-surface-400 mb-4 leading-relaxed">
              Your current billing period started on <span className="text-white">{sub?.currentPeriodStart ? formatDate(sub.currentPeriodStart) : 'N/A'}</span>. 
              Unused monthly AI credits do not roll over.
            </p>
            <Button variant="ghost" size="sm" className="w-full justify-start text-primary-400 hover:text-primary-300 p-0">
              View Plan Inclusions →
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}