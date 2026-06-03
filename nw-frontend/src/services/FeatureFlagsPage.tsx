import { useState } from 'react';
import { ShieldAlert, ToggleLeft, ToggleRight } from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { Card, DataTable, type Column, Switch } from '@/components/ui';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminService, type FeatureFlag } from '@/services/admin.service';
import { keys } from '@/lib/queryKeys';
import { STALE } from '@/lib/queryClient';
import { toast } from 'sonner';

export default function FeatureFlagsPage() {
  const { data: flags, isLoading } = useQuery({
    queryKey: keys.admin.featureFlags(),
    queryFn: () => adminService.listFeatureFlags(),
    staleTime: STALE.SHORT,
  });

  const queryClient = useQueryClient();
  const updateFlagMutation = useMutation({
    mutationFn: ({ key, value }: { key: string; value: boolean }) =>
      adminService.updateFeatureFlag(key, value),
    onMutate: async (newFlag) => {
      await queryClient.cancelQueries({ queryKey: keys.admin.featureFlags() });
      const previousFlags = queryClient.getQueryData<FeatureFlag[]>(keys.admin.featureFlags());
      queryClient.setQueryData<FeatureFlag[]>(keys.admin.featureFlags(), (old) =>
        old?.map((flag) => (flag.key === newFlag.key ? { ...flag, value: newFlag.value } : flag))
      );
      return { previousFlags };
    },
    onError: (error, newFlag, context) => {
      toast.error(`Failed to update feature flag: ${error.message}`);
      if (context?.previousFlags) {
        queryClient.setQueryData(keys.admin.featureFlags(), context.previousFlags);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: keys.admin.featureFlags() });
      toast.success('Feature flag updated.');
    },
  });

  const columns: Column<FeatureFlag>[] = [
    {
      key: 'key',
      header: 'Flag Key',
      cell: (row) => <span className="font-semibold text-white">{row.key}</span>,
    },
    {
      key: 'description',
      header: 'Description',
      cell: (row) => <span className="text-surface-400">{row.description}</span>,
    },
    {
      key: 'value',
      header: 'Status',
      cell: (row) => (
        <Switch
          checked={row.value}
          onCheckedChange={(checked) => updateFlagMutation.mutate({ key: row.key, value: checked })}
          disabled={updateFlagMutation.isPending}
        />
      ),
    },
    {
      key: 'lastUpdated',
      header: 'Last Updated',
      cell: (row) => new Date(row.lastUpdated).toLocaleString(),
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Feature Flags"
        subtitle="Manage and toggle platform features globally."
        icon={ShieldAlert}
      />

      <Card className="bg-surface-900 border-white/5 p-4">
        <DataTable
          columns={columns}
          data={flags || []}
          isLoading={isLoading}
          keyFn={(r) => r.id}
        />
      </Card>
    </div>
  );
}