import React, { useMemo } from 'react';
import { Card, CardBody, Badge, Skeleton } from '@/components/ui';
import { UserCheck, Clock } from 'lucide-react';
import { cn } from '@/utils/cn';

interface TopPerformersWidgetProps {
  booths: any[]; // Assuming BoothLiveStatus from useLiveBooths
  isLoading: boolean;
}

export function TopPerformersWidget({ booths, isLoading }: TopPerformersWidgetProps) {
  const topPerformers = useMemo(() => {
    if (!booths || !booths.length) return { topByAgents: [], topByReports: [] };

    const sortedByAgents = [...booths]
      .sort((a, b) => b.agentCount - a.agentCount)
      .slice(0, 5); // Top 5 by agent count

    const reportedBooths = booths.filter(b => b.lastReportedHour !== null);
    const sortedByReports = [...reportedBooths]
      .sort((a, b) => (a.lastReportedHour || 24) - (b.lastReportedHour || 24)) // Sort by earliest hour
      .slice(0, 5); // Top 5 by earliest report

    return { topByAgents: sortedByAgents, topByReports: sortedByReports };
  }, [booths]);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-48 w-full rounded-brand-lg" />
        <Skeleton className="h-48 w-full rounded-brand-lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Card className="bg-[#1E2A3A] border-white/5">
        <CardBody className="p-5 space-y-4">
          <h3 className="font-bold text-white text-lg flex items-center gap-2">
            <UserCheck size={20} className="text-primary-400" /> Top Agent Coverage
          </h3>
          <div className="space-y-3">
            {topPerformers.topByAgents.length > 0 ? (
              topPerformers.topByAgents.map(booth => (
                <div key={booth.boothId} className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <Badge variant="default" className="text-[10px] uppercase font-bold">Booth {booth.boothNumber}</Badge>
                    <span className="text-sm text-surface-300">{booth.name}</span>
                  </div>
                  <span className="font-bold text-white">{booth.agentCount} Agents</span>
                </div>
              ))
            ) : (
              <p className="text-sm text-surface-500 italic">No agent data available.</p>
            )}
          </div>
        </CardBody>
      </Card>

      <Card className="bg-[#1E2A3A] border-white/5">
        <CardBody className="p-5 space-y-4">
          <h3 className="font-bold text-white text-lg flex items-center gap-2">
            <Clock size={20} className="text-accent-400" /> Earliest Turnout Reports
          </h3>
          <div className="space-y-3">
            {topPerformers.topByReports.length > 0 ? (
              topPerformers.topByReports.map(booth => (
                <div key={booth.boothId} className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <Badge variant="default" className="text-[10px] uppercase font-bold">Booth {booth.boothNumber}</Badge>
                    <span className="text-sm text-surface-300">{booth.name}</span>
                  </div>
                  <span className="font-bold text-white">
                    {booth.lastReportedHour !== null ? `${booth.lastReportedHour}:00` : 'N/A'}
                  </span>
                </div>
              ))
            ) : (
              <p className="text-sm text-surface-500 italic">No report data available.</p>
            )}
          </div>
        </CardBody>
      </Card>
    </div>
  );
}