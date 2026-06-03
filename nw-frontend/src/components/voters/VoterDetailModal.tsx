import { useState } from 'react';
import { Phone, MapPin, CreditCard, ShieldCheck, Calendar, MessageSquare } from 'lucide-react';
import { toast } from 'sonner';
import { Modal, Badge, DataTable, type Column, Button, Input, Select, Skeleton } from '@/components/ui';
import { Tabs, TabList, Tab, TabPanel } from '@/components/ui';
import { useVoter, useUpdateVoter, useVoterAnalytics } from '@/hooks';
import { formatDate } from '@/utils/format';

const SUPPORT_OPTIONS = [
  { value: 'CONFIRMED_SUPPORTER', label: 'Confirmed Supporter' },
  { value: 'LIKELY_SUPPORTER', label: 'Likely Supporter' },
  { value: 'NEUTRAL', label: 'Neutral' },
  { value: 'UNKNOWN', label: 'Unknown' },
  { value: 'OPPOSITION', label: 'Opposition' },
];

const SUPPORT_VARIANTS: Record<string, 'success' | 'info' | 'warning' | 'default' | 'error'> = {
  CONFIRMED_SUPPORTER: 'success',
  LIKELY_SUPPORTER: 'info',
  NEUTRAL: 'default',
  UNKNOWN: 'warning',
  OPPOSITION: 'error',
};

// ── Contact-log column definitions ────────────────────────────────────────────

interface SurveyRow {
  id: string;
  recordedAt: string;
  agentName?: string;
  willVote?: boolean;
  topIssue?: string;
  answers?: Record<string, unknown>;
}

const surveyColumns: Column<SurveyRow>[] = [
  {
    key: 'recordedAt',
    header: 'Date',
    cell: (row) => <span className="text-sm text-surface-300">{formatDate(row.recordedAt)}</span>,
  },
  {
    key: 'agentName',
    header: 'Recorded By',
    cell: (row) => <span className="text-sm text-surface-300">{row.agentName ?? '—'}</span>,
  },
  {
    key: 'topIssue',
    header: 'Top Issue',
    cell: (row) => <span className="text-sm text-surface-300">{row.topIssue ?? '—'}</span>,
  },
  {
    key: 'willVote',
    header: 'Will Vote',
    cell: (row) =>
      row.willVote === undefined ? (
        <span className="text-sm text-surface-500">—</span>
      ) : (
        <Badge variant={row.willVote ? 'success' : 'error'}>{row.willVote ? 'Yes' : 'No'}</Badge>
      ),
  },
];

// ── Props ─────────────────────────────────────────────────────────────────────

interface Props {
  voterId: string;
  onClose: () => void;
}

// ── Component ─────────────────────────────────────────────────────────────────

export function VoterDetailModal({ voterId, onClose }: Props) {
  const { data: voter, isLoading } = useVoter(voterId);
  const { data: analytics, isLoading: isAnalyticLoading } = useVoterAnalytics(voterId);
  const { mutate: updateVoter, isPending } = useUpdateVoter();

  const [editing, setEditing] = useState(false);
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [boothNumber, setBoothNumber] = useState('');
  const [epicId, setEpicId] = useState('');
  const [supportStatus, setSupportStatus] = useState('');
  const [activeTab, setActiveTab] = useState('info');

  // Quick-action state
  const [quickStatus, setQuickStatus] = useState('');
  const [contactNote, setContactNote] = useState('');

  function startEdit() {
    if (!voter) return;
    setName(voter.name);
    setPhone(voter.phone ?? '');
    setBoothNumber(voter.boothNumber ?? '');
    setEpicId(voter.epicId ?? '');
    setSupportStatus((voter as any).supportStatus ?? (voter.isSupporter ? 'CONFIRMED_SUPPORTER' : 'UNKNOWN'));
    setEditing(true);
  }

  function handleSave() {
    updateVoter(
      { id: voterId, data: { name: name || undefined, phone: phone || undefined, boothNumber: boothNumber || undefined, epicId: epicId || undefined, supportStatus } },
      { onSuccess: () => setEditing(false) },
    );
  }

  function handleQuickStatusUpdate() {
    if (!quickStatus) { toast.error('Select a status first'); return; }
    updateVoter(
      { id: voterId, data: { supportStatus: quickStatus } },
      { onSuccess: () => { toast.success('Status updated'); setQuickStatus(''); } },
    );
  }

  function handleRecordContact() {
    if (!contactNote.trim()) { toast.error('Enter a note'); return; }
    // Record as a minimal survey response note
    updateVoter(
      { id: voterId, data: { notes: contactNote.trim() } },
      { onSuccess: () => { toast.success('Contact recorded'); setContactNote(''); } },
    );
  }

  const currentStatus: string =
    (voter as any)?.supportStatus ?? (voter?.isSupporter ? 'CONFIRMED_SUPPORTER' : 'UNKNOWN');

  return (
    <Modal
      open
      onClose={onClose}
      title={editing ? 'Edit Voter' : 'Voter Details'}
      size="md"
      footer={
        editing ? (
          <>
            <Button variant="outline" onClick={() => setEditing(false)}>Cancel</Button>
            <Button loading={isPending} onClick={handleSave}>Save Changes</Button>
          </>
        ) : (
          <>
            <Button variant="outline" onClick={onClose}>Close</Button>
            <Button onClick={startEdit}>Edit</Button>
          </>
        )
      }
    >
      {isLoading ? (
        <div className="space-y-3">
          <Skeleton variant="text" className="w-1/2" />
          <Skeleton variant="text" className="w-3/4" />
          <Skeleton variant="text" className="w-2/3" />
        </div>
      ) : !voter ? (
        <p className="text-sm text-surface-400">Voter not found.</p>
      ) : editing ? (
        <div className="space-y-4">
          <Input label="Full Name" value={name} onChange={(e) => setName(e.target.value)} required />
          <Input label="Phone" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+919876543210" />
          <div className="grid grid-cols-2 gap-3">
            <Input label="Booth Number" value={boothNumber} onChange={(e) => setBoothNumber(e.target.value)} />
            <Input label="EPIC ID" value={epicId} onChange={(e) => setEpicId(e.target.value)} />
          </div>
          <Select label="Support Status" value={supportStatus} onChange={(e) => setSupportStatus(e.target.value)} options={SUPPORT_OPTIONS} />
        </div>
      ) : (
        <div className="space-y-4">
          {/* Status + consent bar */}
          <div className="flex items-center gap-4 p-3 bg-[#0F1923]/50 rounded-lg border border-white/5">
            <div className="flex flex-col gap-0.5">
              <span className="text-[10px] text-surface-500 uppercase tracking-wide">Support</span>
              <Badge variant={SUPPORT_VARIANTS[currentStatus] ?? 'default'}>
                {currentStatus.replace(/_/g, ' ')}
              </Badge>
            </div>
            <div className="h-8 w-px bg-white/10" />
            <div className="flex flex-col gap-0.5">
              <span className="text-[10px] text-surface-500 uppercase tracking-wide">Consent</span>
              <Badge variant={voter.consentGiven ? 'success' : 'default'}>
                {voter.consentGiven ? 'Given' : 'Not given'}
              </Badge>
            </div>
            <div className="h-8 w-px bg-white/10" />
            <div className="flex flex-col gap-0.5">
              <span className="text-[10px] text-surface-500 uppercase tracking-wide">Last Contact</span>
              <span className="text-xs text-white">
                {(voter as any).lastContactAt ? formatDate((voter as any).lastContactAt) : 'Never'}
              </span>
            </div>
          </div>

          <Tabs value={activeTab} onChange={setActiveTab} variant="underline">
            <TabList>
              <Tab value="info">Info</Tab>
              <Tab value="history">Contact Log</Tab>
              <Tab value="surveys">Surveys</Tab>
              <Tab value="actions">Quick Actions</Tab>
            </TabList>

            <TabPanel value="info" className="py-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="flex items-center gap-2 text-surface-300">
                  <Phone size={15} className="text-surface-400 flex-shrink-0" />
                  <span className="text-sm">{voter.phone || 'No phone'}</span>
                </div>
                <div className="flex items-center gap-2 text-surface-300">
                  <MapPin size={15} className="text-primary-400 flex-shrink-0" />
                  <span className="text-sm">Booth: {voter.boothNumber || 'Unassigned'}</span>
                </div>
                <div className="flex items-center gap-2 text-surface-300">
                  <CreditCard size={15} className="text-surface-400 flex-shrink-0" />
                  <span className="text-sm font-mono text-xs uppercase">{voter.epicId || 'No EPIC ID'}</span>
                </div>
                <div className="flex items-center gap-2 text-surface-300">
                  <ShieldCheck size={15} className={voter.consentGiven ? 'text-success' : 'text-surface-400'} />
                  <span className="text-sm">Consent: {voter.consentGiven ? 'Given' : 'Not given'}</span>
                </div>
                {(voter as any).age && (
                  <div className="flex items-center gap-2 text-surface-300">
                    <Calendar size={15} className="text-surface-400 flex-shrink-0" />
                    <span className="text-sm">Age: {(voter as any).age}</span>
                  </div>
                )}
                {(voter as any).gender && (
                  <div className="flex items-center gap-2 text-surface-300">
                    <span className="text-surface-400 text-xs">Gender:</span>
                    <span className="text-sm">{(voter as any).gender}</span>
                  </div>
                )}
              </div>
            </TabPanel>

            <TabPanel value="history" className="py-4">
              <DataTable
                columns={surveyColumns}
                data={(analytics?.surveyResponses ?? []) as SurveyRow[]}
                isLoading={isAnalyticLoading}
                keyFn={(r) => r.id}
                emptyTitle="No contact history"
                emptyDescription="This voter has not been contacted yet."
              />
            </TabPanel>

            <TabPanel value="surveys" className="py-4">
              <div className="space-y-3">
                {analytics?.surveyResponses?.map((survey: any) => (
                  <div key={survey.id} className="p-3 bg-[#0F1923]/30 rounded-lg border border-white/5">
                    <div className="flex justify-between mb-2 border-b border-white/5 pb-2">
                      <span className="text-xs font-semibold text-primary-400">{formatDate(survey.recordedAt)}</span>
                      <span className="text-xs text-surface-500">{survey.agentName ?? 'Unknown agent'}</span>
                    </div>
                    <div className="grid grid-cols-1 gap-1.5">
                      {Object.entries(survey.answers ?? {}).map(([q, a]) => (
                        <div key={q}>
                          <p className="text-[10px] text-surface-500 uppercase">{q}</p>
                          <p className="text-xs text-surface-200">{String(a)}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
                {(!analytics?.surveyResponses?.length) && (
                  <p className="text-center text-surface-500 py-6 text-sm italic">No survey data available.</p>
                )}
              </div>
            </TabPanel>

            <TabPanel value="actions" className="py-4">
              <div className="space-y-5">
                {/* Update Support Status */}
                <div className="p-3 bg-[#0F1923]/40 rounded-brand border border-white/5 space-y-2">
                  <p className="text-xs font-semibold text-surface-300 uppercase tracking-wide">Update Support Status</p>
                  <div className="flex gap-2">
                    <select
                      value={quickStatus}
                      onChange={(e) => setQuickStatus(e.target.value)}
                      className="flex-1 bg-[#0F1923] border border-white/10 text-white text-sm rounded-brand px-2 py-1.5"
                    >
                      <option value="">Select status…</option>
                      {SUPPORT_OPTIONS.map((o) => (
                        <option key={o.value} value={o.value}>{o.label}</option>
                      ))}
                    </select>
                    <Button size="sm" onClick={handleQuickStatusUpdate} loading={isPending} disabled={!quickStatus}>
                      Update
                    </Button>
                  </div>
                </div>

                {/* Record Contact */}
                <div className="p-3 bg-[#0F1923]/40 rounded-brand border border-white/5 space-y-2">
                  <p className="text-xs font-semibold text-surface-300 uppercase tracking-wide flex items-center gap-1">
                    <MessageSquare size={12} /> Record Contact
                  </p>
                  <textarea
                    rows={3}
                    value={contactNote}
                    onChange={(e) => setContactNote(e.target.value)}
                    placeholder="Notes from this contact…"
                    className="w-full bg-[#0F1923] border border-white/10 text-white text-sm rounded-brand px-2 py-1.5 placeholder-surface-500 resize-none focus:outline-none focus:ring-1 focus:ring-primary-500"
                  />
                  <Button size="sm" onClick={handleRecordContact} loading={isPending} disabled={!contactNote.trim()} className="w-full justify-center">
                    Save Contact Note
                  </Button>
                </div>
              </div>
            </TabPanel>
          </Tabs>
        </div>
      )}
    </Modal>
  );
}
