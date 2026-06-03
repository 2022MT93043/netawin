import { useState } from 'react';
import { ToggleLeft, ToggleRight, Loader } from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { Card, CardBody } from '@/components/ui';
import { EmptyState } from '@/components/common/EmptyState';
import { useFeatureFlags, useUpdateFeatureFlag } from '@/hooks/useAdmin';
import type { FeatureFlag } from '@/services/admin.service';

export default function FeatureFlagsPage() {
  const { data: flags, isLoading } = useFeatureFlags();
  const { mutate: updateFlag } = useUpdateFeatureFlag();
  const [updatingKey, setUpdatingKey] = useState<string | null>(null);

  const handleToggle = (flag: FeatureFlag) => {
    setUpdatingKey(flag.key);
    updateFlag(
      { key: flag.key, value: !flag.value },
      {
        onSuccess: () => setUpdatingKey(null),
        onError: () => setUpdatingKey(null),
      }
    );
  };

  if (isLoading) {
    return (
      <div className="space-y-6 animate-fade-in">
        <PageHeader
          title="Feature Flags"
          subtitle="Toggle platform features globally or per tenant"
          breadcrumbs={[
            { label: 'Home', to: '/dashboard' },
            { label: 'Admin', to: '/dashboard/admin' },
            { label: 'Feature Flags' },
          ]}
        />
        <Card>
          <CardBody className="flex items-center justify-center h-40">
            <Loader size={24} className="animate-spin text-primary-500" />
          </CardBody>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Feature Flags"
        subtitle="Toggle platform features globally or per tenant"
        breadcrumbs={[
          { label: 'Home', to: '/dashboard' },
          { label: 'Admin', to: '/dashboard/admin' },
          { label: 'Feature Flags' },
        ]}
      />

      {!flags || flags.length === 0 ? (
        <Card>
          <EmptyState
            icon={<ToggleLeft size={28} />}
            title="No feature flags"
            description="Feature flags will appear here once configured."
          />
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {flags.map((flag) => (
            <Card key={flag.key} hover>
              <CardBody className="space-y-4">
                {/* Header */}
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <h3 className="font-semibold text-surface-900 dark:text-surface-100">
                      {flag.key
                        .split('_')
                        .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
                        .join(' ')}
                    </h3>
                    {flag.description && (
                      <p className="text-xs text-surface-500 mt-1">{flag.description}</p>
                    )}
                  </div>
                  <button
                    onClick={() => handleToggle(flag)}
                    disabled={updatingKey === flag.key}
                    className={`transition-colors relative ${
                      updatingKey === flag.key
                        ? 'opacity-50 cursor-not-allowed'
                        : flag.value
                          ? 'text-success hover:text-success/80'
                          : 'text-surface-400 hover:text-surface-300'
                    }`}
                    aria-label={`Toggle ${flag.key}`}
                  >
                    {updatingKey === flag.key ? (
                      <Loader size={28} className="animate-spin" />
                    ) : flag.value ? (
                      <ToggleRight size={28} />
                    ) : (
                      <ToggleLeft size={28} />
                    )}
                  </button>
                </div>

                {/* Status and Last Updated */}
                <div className="flex items-center justify-between pt-2 border-t border-surface-200 dark:border-surface-700">
                  <div>
                    <p className="text-xs text-surface-500">Status</p>
                    <p className="text-sm font-semibold">
                      <span
                        className={`px-2 py-1 rounded text-xs font-bold ${
                          flag.value
                            ? 'bg-success/20 text-success'
                            : 'bg-surface-200 dark:bg-surface-700 text-surface-600 dark:text-surface-300'
                        }`}
                      >
                        {flag.value ? 'Enabled' : 'Disabled'}
                      </span>
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-surface-500">Last Updated</p>
                    <p className="text-xs text-surface-400">
                      {new Date(flag.lastUpdated).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                {/* Key (for reference) */}
                <div className="pt-1">
                  <p className="text-xs text-surface-500">Key</p>
                  <code className="text-xs font-mono text-surface-600 dark:text-surface-300 bg-surface-100 dark:bg-surface-900 px-2 py-1 rounded block break-all">
                    {flag.key}
                  </code>
                </div>
              </CardBody>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
