import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Target, Map, Users, TrendingUp } from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { Card, DataTable, Badge, Button, type Column } from '@/components/ui';
import { analyticsService } from '@/services/analytics.service';

export default function BoothIntelligencePage() {
  const { data, isLoading } = useQuery({
    queryKey: ['analytics', 'booth-intelligence'],
    queryFn: () => analyticsService.getBoothIntelligence(),
  });

  const columns: Column<any>[] = [
    {
      key: 'boothNumber',
      header: 'Booth #',
      cell: (row) => <span className="font-bold text-white">{row.boothNumber}</span>,
    },
    {
      key: 'name',
      header: 'Location',
      cell: (row) => <span className="text-surface-300">{row.name}</span>,
    },
    {
      key: 'tier',
      header: 'Priority',
      cell: (row) => (
        <Badge variant={row.tier === 'HOT' ? 'error' : row.tier === 'WARM' ? 'warning' : 'info'}>
          {row.tier}
        </Badge>
      ),
    },
    {
      key: 'supporterRate',
      header: 'Support %',
      cell: (row) => (
        <div className="flex items-center gap-2">
          <div className="w-16 h-1.5 bg-surface-800 rounded-full overflow-hidden">
            <div className="h-full bg-success" style={{ width: `${row.supporterRate * 100}%` }} />
          </div>
          <span className="text-xs">{(row.supporterRate * 100).toFixed(0)}%</span>
        </div>
      ),
    },
    {
      key: 'agentCount',
      header: 'Agent Coverage',
      cell: (row) => (
        <span className={row.agentCount === 0 ? 'text-error' : 'text-white'}>
          {row.agentCount} Agents
        </span>
      ),
    },
    {
      key: 'overallScore',
      header: 'Opp. Score',
      align: 'right',
      cell: (row) => (
        <div className="flex flex-col items-end">
          <span className="text-lg font-bold text-primary-400">{row.overallScore}</span>
          <span className="text-[10px] uppercase text-surface-500">of 100</span>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Booth Intelligence"
        subtitle="Data-driven opportunity mapping and resource prioritization."
        breadcrumbs={[{ label: 'Analytics', to: '/dashboard' }, { label: 'Booth Intelligence' }]}
        actions={
          <Button variant="outline" size="sm">
            <Map size={16} className="mr-2" /> View Map
          </Button>
        }
      />

      <Card className="bg-[#1E2A3A] border-white/5 overflow-hidden">
        <DataTable
          columns={columns}
          data={data || []}
          isLoading={isLoading}
          keyFn={(r) => r.id}
          emptyTitle="No booth data available"
          emptyDescription="Ensure you have imported voters and booth assignments."
        />
      </Card>
    </div>
  );
}