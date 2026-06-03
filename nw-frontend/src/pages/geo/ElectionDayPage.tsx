'use client';

import { useState, useEffect } from 'react';
import { Clock, MapPin, TrendingUp, Users, AlertTriangle, Download, Phone, AlertCircle } from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { Card, CardBody, CardHeader } from '@/components/ui';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { useBoothAnalytics } from '@/hooks/useAnalytics';
import { useAuth } from '@/hooks/useAuth';
import { useCampaigns } from '@/hooks/useCampaigns';
import { useCampaignEvents } from '@/hooks/useCampaigns';
import { useReportTurnout } from '@/hooks/useElectionDay';
import { formatNumber, formatPercent } from '@/utils/format';
import { cn } from '@/utils/cn';
import { useTranslation } from 'react-i18next';

// ────────────────────────────────────────────────────────────────────────────
// TYPES
// ────────────────────────────────────────────────────────────────────────────

interface Booth {
  boothNumber: string;
  boothName?: string;
  currentTurnout: number;
  agentName?: string;
  agentPhone?: string;
  agentAssigned?: boolean;
  votersPresent?: number;
  totalVoters?: number;
  lastUpdated?: string;
}

// ────────────────────────────────────────────────────────────────────────────
// LIVE CLOCK COMPONENT
// ────────────────────────────────────────────────────────────────────────────

function LiveClock() {
  const [time, setTime] = useState<string>('--:--:--');

  useEffect(() => {
    const tick = () => {
      const now = new Date();
      const hours = String(now.getHours()).padStart(2, '0');
      const minutes = String(now.getMinutes()).padStart(2, '0');
      const seconds = String(now.getSeconds()).padStart(2, '0');
      setTime(`${hours}:${minutes}:${seconds}`);
    };
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex items-center gap-2 text-sm font-mono">
      <Clock size={16} className="text-primary-400" />
      <span className="text-surface-100">{time}</span>
    </div>
  );
}

// ────────────────────────────────────────────────────────────────────────────
// TURNOUT METER COMPONENT
// ────────────────────────────────────────────────────────────────────────────

function TurnoutMeter({ turnout = 0 }: { turnout: number }) {
  const displayTurnout = Math.min(100, Math.max(0, turnout));
  const getColor = () => {
    if (displayTurnout < 15) return 'from-red-500 to-red-600';
    if (displayTurnout < 40) return 'from-yellow-500 to-orange-600';
    return 'from-green-500 to-emerald-600';
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-surface-300">Overall Turnout</span>
        <span className="text-2xl font-bold text-white">{formatPercent(displayTurnout)}</span>
      </div>
      <div className="h-3 w-full bg-surface-800 rounded-full overflow-hidden">
        <div
          className={`h-full bg-gradient-to-r ${getColor()} transition-all duration-500`}
          style={{ width: `${displayTurnout}%` }}
        />
      </div>
    </div>
  );
}

// ────────────────────────────────────────────────────────────────────────────
// BOOTH CARD COMPONENT
// ────────────────────────────────────────────────────────────────────────────

interface BoothCardProps {
  booth: Booth;
  onMarkTurnout: (booth: Booth) => void;
  isElectionDay: boolean;
}

function BoothCard({ booth, onMarkTurnout, isElectionDay }: BoothCardProps) {
  const getTurnoutColor = (turnout: number) => {
    if (turnout < 15) return 'text-red-400';
    if (turnout < 40) return 'text-yellow-400';
    return 'text-green-400';
  };

  const getBgColor = (turnout: number) => {
    if (turnout < 15) return 'bg-red-900/20 border-red-700/50';
    if (turnout < 40) return 'bg-yellow-900/20 border-yellow-700/50';
    return 'bg-green-900/20 border-green-700/50';
  };

  return (
    <Card className={cn('border', getBgColor(booth.currentTurnout))}>
      <CardBody className="space-y-3">
        <div className="flex items-start justify-between">
          <div>
            <p className="font-mono font-semibold text-white text-lg">{booth.boothNumber}</p>
            <p className="text-xs text-surface-400">{booth.boothName || 'Booth'}</p>
          </div>
          {!booth.agentAssigned && (
            <Badge variant="destructive" size="sm" className="text-xs">
              No Agent
            </Badge>
          )}
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <span className="text-xs text-surface-400">Turnout</span>
            <span className={cn('text-sm font-bold', getTurnoutColor(booth.currentTurnout))}>
              {formatPercent(booth.currentTurnout)}
            </span>
          </div>
          <div className="h-2 w-full bg-surface-700 rounded-full overflow-hidden">
            <div
              className={cn(
                'h-full transition-all duration-300',
                booth.currentTurnout < 15 ? 'bg-red-500' : booth.currentTurnout < 40 ? 'bg-yellow-500' : 'bg-green-500'
              )}
              style={{ width: `${Math.min(100, booth.currentTurnout)}%` }}
            />
          </div>
        </div>

        {booth.agentAssigned && (
          <div className="flex items-center gap-2 p-2 bg-surface-900/50 rounded-lg">
            <Users size={14} className="text-primary-400 flex-shrink-0" />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium text-surface-100 truncate">{booth.agentName}</p>
              {booth.agentPhone && (
                <p className="text-xs text-surface-500 flex items-center gap-1 mt-0.5">
                  <Phone size={10} /> {booth.agentPhone}
                </p>
              )}
            </div>
          </div>
        )}

        {isElectionDay && (
          <Button
            size="sm"
            variant="default"
            onClick={() => onMarkTurnout(booth)}
            className="w-full"
          >
            Mark Turnout
          </Button>
        )}
      </CardBody>
    </Card>
  );
}

// ────────────────────────────────────────────────────────────────────────────
// TURNOUT MODAL COMPONENT
// ────────────────────────────────────────────────────────────────────────────

interface TurnoutModalProps {
  booth: Booth | null;
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: { hour: number; turnout: number }) => void;
  isLoading: boolean;
}

function TurnoutModal({ booth, isOpen, onClose, onSubmit, isLoading }: TurnoutModalProps) {
  const [hour, setHour] = useState<number>(new Date().getHours());
  const [turnout, setTurnout] = useState<number>(0);

  useEffect(() => {
    setHour(new Date().getHours());
  }, [booth]);

  if (!isOpen || !booth) return null;

  const handleSubmit = () => {
    onSubmit({ hour, turnout });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <Card className="w-full max-w-md">
        <CardHeader>
          <h3 className="text-lg font-semibold text-white">Mark Turnout</h3>
          <p className="text-sm text-surface-400 mt-1">Booth {booth.boothNumber}</p>
        </CardHeader>
        <CardBody className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-surface-200 mb-2">Hour</label>
            <select
              value={hour}
              onChange={(e) => setHour(Number(e.target.value))}
              className="w-full px-3 py-2 bg-surface-800 border border-surface-700 rounded-lg text-white"
            >
              {Array.from({ length: 12 }, (_, i) => 6 + i).map((h) => (
                <option key={h} value={h}>
                  {String(h).padStart(2, '0')}:00
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-surface-200 mb-2">
              Estimated Turnout (%)
            </label>
            <div className="flex items-center gap-3">
              <input
                type="range"
                min="0"
                max="100"
                value={turnout}
                onChange={(e) => setTurnout(Number(e.target.value))}
                className="flex-1"
              />
              <span className="text-lg font-bold text-primary-400 w-12 text-right">
                {turnout}%
              </span>
            </div>
          </div>

          <div className="flex gap-2 pt-4">
            <Button
              variant="secondary"
              onClick={onClose}
              disabled={isLoading}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              variant="default"
              onClick={handleSubmit}
              disabled={isLoading}
              className="flex-1"
            >
              {isLoading ? 'Submitting...' : 'Submit'}
            </Button>
          </div>
        </CardBody>
      </Card>
    </div>
  );
}

// ────────────────────────────────────────────────────────────────────────────
// LOW TURNOUT ALERT COMPONENT
// ────────────────────────────────────────────────────────────────────────────

interface LowTurnoutAlertProps {
  booths: Booth[];
  currentHour: number;
  onSendAlert?: () => void;
}

function LowTurnoutAlert({ booths, currentHour, onSendAlert }: LowTurnoutAlertProps) {
  const lowTurnoutBooths = booths.filter((b) => b.currentTurnout < 15);

  // Show alert after 11 AM (hour >= 5 in 0-indexed)
  if (currentHour < 5 || lowTurnoutBooths.length === 0) return null;

  return (
    <Card className="border border-red-700/50 bg-red-900/20">
      <CardBody className="flex items-start gap-3">
        <AlertTriangle size={20} className="text-red-400 flex-shrink-0 mt-0.5" />
        <div className="flex-1">
          <p className="font-semibold text-red-300">Low Turnout Alert</p>
          <p className="text-sm text-red-200 mt-1">
            {lowTurnoutBooths.length} booth{lowTurnoutBooths.length > 1 ? 's' : ''} have &lt; 15% turnout
          </p>
          <p className="text-xs text-red-300 mt-2 font-mono">
            Booths: {lowTurnoutBooths.map((b) => b.boothNumber).join(', ')}
          </p>
          {onSendAlert && (
            <Button
              size="sm"
              variant="outline"
              onClick={onSendAlert}
              className="mt-3"
            >
              Send Alert to Area Coordinators
            </Button>
          )}
        </div>
      </CardBody>
    </Card>
  );
}

// ────────────────────────────────────────────────────────────────────────────
// QUICK ACTIONS PANEL COMPONENT
// ────────────────────────────────────────────────────────────────────────────

interface QuickActionsPanelProps {
  onGenerateSlips?: () => void;
  onShowMap?: () => void;
  isGenerating?: boolean;
}

function QuickActionsPanel({ onGenerateSlips, onShowMap, isGenerating }: QuickActionsPanelProps) {
  return (
    <Card>
      <CardHeader>
        <h3 className="font-semibold text-white text-lg">Quick Actions</h3>
      </CardHeader>
      <CardBody className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <Button
          variant="default"
          onClick={onGenerateSlips}
          disabled={isGenerating}
          className="flex items-center justify-center gap-2"
        >
          <Download size={16} />
          {isGenerating ? 'Generating...' : 'Generate Voter Slips'}
        </Button>
        <Button
          variant="secondary"
          onClick={onShowMap}
          className="flex items-center justify-center gap-2"
        >
          <MapPin size={16} />
          View Field Map
        </Button>
      </CardBody>
    </Card>
  );
}

// ────────────────────────────────────────────────────────────────────────────
// STATS HEADER COMPONENT
// ────────────────────────────────────────────────────────────────────────────

interface StatsHeaderProps {
  boothsReporting: number;
  totalBooths: number;
  totalTurnout: number;
  agentsActive: number;
  lastUpdate: string;
}

function StatsHeader({
  boothsReporting,
  totalBooths,
  totalTurnout,
  agentsActive,
  lastUpdate,
}: StatsHeaderProps) {
  const stats = [
    { label: 'Booths Reporting', value: `${boothsReporting} / ${totalBooths}`, Icon: MapPin },
    { label: 'Average Turnout', value: formatPercent(totalTurnout), Icon: TrendingUp },
    { label: 'Agents Active', value: agentsActive, Icon: Users },
    { label: 'Last Update', value: lastUpdate, Icon: Clock },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {stats.map(({ label, value, Icon }) => (
        <Card key={label}>
          <CardBody className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400">
              <Icon size={18} />
            </div>
            <div>
              <p className="text-xs text-surface-500">{label}</p>
              <p className="text-lg font-semibold text-surface-100">{value}</p>
            </div>
          </CardBody>
        </Card>
      ))}
    </div>
  );
}

// ────────────────────────────────────────────────────────────────────────────
// MAIN PAGE COMPONENT
// ────────────────────────────────────────────────────────────────────────────

export default function ElectionDayPage() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const [selectedBooth, setSelectedBooth] = useState<Booth | null>(null);
  const [showTurnoutModal, setShowTurnoutModal] = useState(false);
  const [currentHour, setCurrentHour] = useState(new Date().getHours());

  // Get active campaign
  const { data: campaignsData } = useCampaigns({ limit: 1, status: 'ACTIVE' });
  const activeCampaign = campaignsData?.items?.[0];

  // Check if today is polling day
  const { data: events } = useCampaignEvents(activeCampaign?.id || '', {
    month: new Date().getMonth() + 1,
    year: new Date().getFullYear(),
  });

  const today = new Date().toISOString().split('T')[0];
  const isPollingDay = events?.some(
    (event) => event.type === 'POLLING_DAY' && event.date.startsWith(today)
  ) ?? false;

  // Fetch booth data with 2-minute polling
  const { data: boothData, isLoading, refetch } = useBoothAnalytics();

  // Report turnout mutation
  const { mutate: reportTurnoutMutation, isPending: isReportingTurnout } = useReportTurnout();

  // Update hour every minute
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentHour(new Date().getHours());
    }, 60000);
    return () => clearInterval(interval);
  }, []);

  // Polling refetch every 2 minutes
  useEffect(() => {
    const interval = setInterval(() => {
      refetch();
    }, 120000);
    return () => clearInterval(interval);
  }, [refetch]);

  const booths: Booth[] = (boothData ?? []).map((row) => ({
    boothNumber: row.boothNumber || 'N/A',
    boothName: row.booth,
    currentTurnout: row.currentTurnout ?? 0,
    agentName: row.agentName,
    agentPhone: row.agentPhone,
    agentAssigned: !!row.agentAssigned,
    votersPresent: row.count,
    totalVoters: row.totalVoters,
    lastUpdated: row.lastUpdated,
  }));

  const totalTurnout =
    booths.length > 0
      ? booths.reduce((sum, b) => sum + b.currentTurnout, 0) / booths.length
      : 0;

  const boothsReporting = booths.filter((b) => b.currentTurnout > 0).length;
  const agentsActive = booths.filter((b) => b.agentAssigned).length;
  const lastUpdate = new Date().toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  const handleMarkTurnout = (booth: Booth) => {
    setSelectedBooth(booth);
    setShowTurnoutModal(true);
  };

  const handleSubmitTurnout = (data: { hour: number; turnout: number }) => {
    if (!selectedBooth) return;

    const boothId = selectedBooth.boothNumber;
    const reportedByAgentId = user?.id || '';

    reportTurnoutMutation(
      {
        boothId,
        hour: data.hour,
        estimatedTurnout: data.turnout,
        reportedByAgentId,
      },
      {
        onSuccess: () => {
          setShowTurnoutModal(false);
          setSelectedBooth(null);
        },
      }
    );
  };

  const isElectionDay = isPollingDay;

  if (isLoading) {
    return (
      <div className="space-y-6 animate-fade-in">
        <PageHeader
          title={t('nav.election_day')}
          subtitle="Real-time booth reporting and turnout tracking"
          breadcrumbs={[{ label: 'Home', to: '/dashboard' }, { label: t('nav.election_day') }]}
        />
        <div className="flex items-center justify-center h-64">
          <p className="text-surface-400">Loading election day data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <PageHeader
          title={`${t('nav.election_day')} — ${user?.constituency || 'Constituency'}`}
          subtitle="Real-time booth reporting and turnout tracking"
          breadcrumbs={[{ label: 'Home', to: '/dashboard' }, { label: t('nav.election_day') }]}
        />
        <LiveClock />
      </div>

      {/* Overall Stats */}
      <StatsHeader
        boothsReporting={boothsReporting}
        totalBooths={booths.length}
        totalTurnout={totalTurnout}
        agentsActive={agentsActive}
        lastUpdate={lastUpdate}
      />

      {/* Constituency Turnout Meter */}
      <Card>
        <CardBody className="py-6">
          <TurnoutMeter turnout={totalTurnout} />
        </CardBody>
      </Card>

      {/* Low Turnout Alert */}
      <LowTurnoutAlert booths={booths} currentHour={currentHour} />

      {/* Quick Actions */}
      {isElectionDay && <QuickActionsPanel />}

      {/* Booth Grid */}
      <div>
        <h2 className="text-lg font-semibold text-white mb-4">Booth-wise Turnout</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {booths.map((booth) => (
            <BoothCard
              key={booth.boothNumber}
              booth={booth}
              onMarkTurnout={handleMarkTurnout}
              isElectionDay={isElectionDay}
            />
          ))}
        </div>
      </div>

      {/* Turnout Modal */}
      <TurnoutModal
        booth={selectedBooth}
        isOpen={showTurnoutModal}
        onClose={() => {
          setShowTurnoutModal(false);
          setSelectedBooth(null);
        }}
        onSubmit={handleSubmitTurnout}
        isLoading={isReportingTurnout}
      />

      {/* No Election Day Notice */}
      {!isElectionDay && (
        <Card>
          <CardBody className="flex flex-col items-center gap-3 py-10 text-center">
            <AlertCircle size={32} className="text-surface-300" />
            <p className="font-medium text-surface-600 dark:text-surface-400">
              Election Day mode is inactive
            </p>
            <p className="text-sm text-surface-400">Live updates will appear here on polling day.</p>
          </CardBody>
        </Card>
      )}
    </div>
  );
}
