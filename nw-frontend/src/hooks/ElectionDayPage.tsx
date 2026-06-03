import React, { useState, useEffect, useMemo } from 'react';
import { Clock, MapPin, UserCheck, AlertTriangle, FileText, Search, TrendingUp, Info } from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { Card, CardBody, Badge, Button, Input, Modal, Skeleton } from '@/components/ui';
import { useLiveBooths, useReportTurnout, useGenerateVoterSlips } from '@/hooks/useElectionDay';
import { FieldCheckinMap } from './FieldCheckinMap';
import { useAuth } from '@/hooks/useAuth';
import { cn } from '@/utils/cn';

export default function ElectionDayPage() {
  const { user } = useAuth();
  const { data: booths, isLoading } = useLiveBooths();
  const { mutate: reportTurnout, isPending: isReporting } = useReportTurnout();
  const { mutate: generateSlips } = useGenerateVoterSlips();
  
  const [search, setSearch] = useState('');
  const [currentTime, setCurrentTime] = useState(new Date());
  const [selectedBooth, setSelectedBooth] = useState<any>(null);
  const [turnoutValue, setTurnoutValue] = useState('');
  const [showMap, setShowMap] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const filteredBooths = useMemo(() => {
    if (!booths) return [];
    return booths.filter(b => 
      b.name.toLowerCase().includes(search.toLowerCase()) || 
      b.boothNumber.includes(search)
    );
  }, [booths, search]);

  const stats = useMemo(() => {
    if (!booths?.length) return { avgTurnout: 0, criticalBooths: 0 };
    const reported = booths.filter(b => b.currentTurnout !== null);
    const avg = reported.length ? reported.reduce((acc, curr) => acc + (curr.currentTurnout || 0), 0) / reported.length : 0;
    const critical = booths.filter(b => (b.currentTurnout || 0) < 15 && currentTime.getHours() >= 11).length;
    return { avgTurnout: Math.round(avg), criticalBooths: critical };
  }, [booths, currentTime]);

  const handleReport = () => {
    if (!selectedBooth || !turnoutValue) return;
    reportTurnout({
      boothId: selectedBooth.boothId,
      hour: currentTime.getHours(),
      estimatedTurnout: parseFloat(turnoutValue),
      reportedByAgentId: user?.id || '',
    }, {
      onSuccess: () => {
        setSelectedBooth(null);
        setTurnoutValue('');
      }
    });
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Header with Live Clock */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-primary-950/50 p-6 rounded-brand-lg border border-primary-500/20">
        <div>
          <h1 className="text-3xl font-bold text-white uppercase tracking-tight">Election Day Live</h1>
          <p className="text-primary-400 flex items-center gap-2 mt-1">
            <Clock size={16} /> {currentTime.toLocaleTimeString()}
          </p>
        </div>
        <div className="text-right">
          <span className="text-xs text-surface-400 uppercase font-bold tracking-widest">Constituency Turnout</span>
          <div className="flex items-center gap-4 mt-1">
            <span className="text-4xl font-black text-white">{stats.avgTurnout}%</span>
            <div className="w-48 h-3 bg-surface-800 rounded-full overflow-hidden">
              <div className="h-full bg-primary-500 transition-all duration-1000" style={{ width: `${stats.avgTurnout}%` }} />
            </div>
          </div>
        </div>
      </div>

      {/* Low Turnout Alert Banner */}
      {stats.criticalBooths > 0 && (
        <div className="bg-error-500/10 border border-error-500/20 p-4 rounded-brand-lg flex items-center justify-between animate-pulse">
          <div className="flex items-center gap-3 text-error-400">
            <AlertTriangle size={24} />
            <div>
              <p className="font-bold">Low Turnout Alert</p>
              <p className="text-sm">{stats.criticalBooths} booths are reporting turnout under 15%.</p>
            </div>
          </div>
          <Button variant="danger" size="sm">Send Alerts to Coordinators</Button>
        </div>
      )}

      {/* Quick Actions & Filters */}
      <div className="flex flex-wrap gap-4 items-center justify-between">
        <div className="relative w-full md:w-80">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-surface-500" size={18} />
          <Input 
            placeholder="Search booth number or name..." 
            className="pl-10"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm"><TrendingUp size={16} className="mr-2" /> Live Analytics</Button>
          <Button variant="outline" size="sm" onClick={() => setShowMap(true)}><MapPin size={16} className="mr-2" /> Field Check-in Map</Button>
        </div>
      </div>

      {/* Booth Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map(i => <Skeleton key={i} className="h-48 rounded-brand-lg" />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredBooths.map((booth) => {
            const turnout = booth.currentTurnout ?? 0;
            const turnoutColor = turnout < 15 ? 'text-error-500' : turnout < 40 ? 'text-warning-500' : 'text-success-500';
            const turnoutBg = turnout < 15 ? 'bg-error-500/10' : turnout < 40 ? 'bg-warning-500/10' : 'bg-success-500/10';

            return (
              <Card key={booth.boothId} className="bg-[#1E2A3A] border-white/5 hover:border-primary-500/30 transition-all">
                <CardBody className="p-5 space-y-4">
                  <div className="flex justify-between items-start">
                    <div className="space-y-1">
                      <Badge variant="default" className="text-[10px] uppercase font-bold">Booth {booth.boothNumber}</Badge>
                      <h3 className="font-bold text-white text-lg leading-tight">{booth.name}</h3>
                    </div>
                    {booth.agentCount === 0 && (
                      <Badge variant="error" className="animate-bounce">No Agent</Badge>
                    )}
                  </div>

                  <div className={cn("p-3 rounded-lg flex items-center justify-between", turnoutBg)}>
                    <span className="text-xs text-surface-400 font-bold uppercase tracking-wider">Turnout</span>
                    <span className={cn("text-2xl font-black", turnoutColor)}>
                      {booth.currentTurnout !== null ? `${booth.currentTurnout}%` : 'N/A'}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-xs border-t border-white/5 pt-3">
                    <div className="flex items-center gap-1.5 text-surface-400">
                      <UserCheck size={14} />
                      <span>{booth.agentCount} Agents on duty</span>
                    </div>
                    {booth.lastReportedHour && (
                      <span className="text-surface-500 italic">Updated {booth.lastReportedHour}:00</span>
                    )}
                  </div>

                  <div className="flex gap-2">
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="flex-1 text-primary-400"
                      onClick={() => setSelectedBooth(booth)}
                    >
                      Mark Turnout
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={() => generateSlips(booth.boothId)}
                    >
                      <FileText size={16} />
                    </Button>
                  </div>
                </CardBody>
              </Card>
            );
          })}
        </div>
      )}

      {/* Report Turnout Modal */}
      <Modal
        open={!!selectedBooth}
        onClose={() => setSelectedBooth(null)}
        title={`Update Turnout: Booth ${selectedBooth?.boothNumber}`}
        size="sm"
        className="bg-[#1E2A3A]"
        footer={
          <>
            <Button variant="outline" onClick={() => setSelectedBooth(null)}>Cancel</Button>
            <Button loading={isReporting} onClick={handleReport}>Submit Report</Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="p-3 bg-[#0F1923]/50 rounded-lg border border-white/5 flex items-center gap-3">
            <Info className="text-primary-400" size={20} />
            <p className="text-xs text-surface-400">
              Reporting turnout for the current hour: <span className="text-white font-bold">{currentTime.getHours()}:00</span>
            </p>
          </div>
          <Input
            label="Estimated Turnout Percentage"
            type="number"
            min="0"
            max="100"
            placeholder="e.g. 24.5"
            value={turnoutValue}
            onChange={(e) => setTurnoutValue(e.target.value)}
            suffix="%"
          />
        </div>
      </Modal>

      {/* Field Check-in Map Modal */}
      <Modal
        open={showMap}
        onClose={() => setShowMap(false)}
        title="Live Field Operations Map"
        size="xl"
        className="bg-[#1E2A3A]"
      >
        <div className="space-y-4">
          <p className="text-sm text-surface-400">Blue markers indicate the latest GPS check-ins from agents. Red markers show polling booth locations.</p>
          <FieldCheckinMap />
        </div>
      </Modal>
    </div>
  );
}