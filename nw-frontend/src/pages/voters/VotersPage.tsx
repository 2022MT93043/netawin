import React, { useRef, useState, useMemo, useCallback, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Plus,
  Download,
  Upload,
  Phone,
  MapPin,
  Edit3,
  Trash2,
  X,
  FileText,
  ChevronDown,
  CheckCircle2,
  AlertCircle,
  SkipForward,
  Loader2,
} from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/common/PageHeader';
import { SearchInput } from '@/components/common/SearchInput';
import { Pagination } from '@/components/common/Pagination';
import { Card, CardBody } from '@/components/ui';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Modal, ConfirmModal } from '@/components/ui/Modal';
import { Alert } from '@/components/ui/Alert';
import { DataTable, type Column } from '@/components/ui/DataTable';
import {
  useVoters,
  useCreateVoter,
  useBulkImportVoters,
  useBulkUpdateVoters, // Keep this for now, might be used elsewhere
  useBulkDeleteVoters,
  useAgents,
  useDebounce,
  useVoterImportStatus,
} from '@/hooks';
import { useUpdateVoter } from '@/hooks/useVoters';
import { useAuthStore } from '@/store/auth.store';
import { voterService, type ImportVoterRow, type BulkImportResult, type VoterListQuery } from '@/services/voter.service';
import { useServerErrors, INDIAN_PHONE_REGEX, PHONE_MESSAGE } from '@/lib/formUtils';
import { VoterDetailModal } from '@/components/voters/VoterDetailModal';
import type { Voter } from '@/types';

import { getSocket } from '@/services/socket';

// ── Types & constants ─────────────────────────────────────────────────────────

type SupportStatus =
  | 'UNKNOWN'
  | 'CONFIRMED_SUPPORTER'
  | 'LIKELY_SUPPORTER'
  | 'NEUTRAL'
  | 'OPPOSITION';

const SUPPORT_VARIANTS: Record<SupportStatus, 'success' | 'info' | 'warning' | 'default' | 'error'> = {
  CONFIRMED_SUPPORTER: 'success',
  LIKELY_SUPPORTER: 'info',
  NEUTRAL: 'default',
  UNKNOWN: 'warning',
  OPPOSITION: 'error',
};

const SUPPORT_OPTIONS = [
  { value: '', label: 'All Status' },
  { value: 'CONFIRMED_SUPPORTER', label: 'Confirmed' },
  { value: 'LIKELY_SUPPORTER', label: 'Likely' },
  { value: 'NEUTRAL', label: 'Neutral' },
  { value: 'UNKNOWN', label: 'Unknown' },
  { value: 'OPPOSITION', label: 'Opposition' },
];

const SUPPORT_FORM_OPTIONS = SUPPORT_OPTIONS.filter((o) => o.value);

const GENDER_OPTIONS = [
  { value: '', label: 'All Genders' },
  { value: 'M', label: 'Male' },
  { value: 'F', label: 'Female' },
  { value: 'OTHER', label: 'Other' },
];

const AGE_BAND_OPTIONS = [
  { value: '', label: 'All Ages' },
  { value: '18-30', label: '18–30' },
  { value: '31-45', label: '31–45' },
  { value: '46-60', label: '46–60' },
  { value: '60+', label: '60+' },
];

// CSV template columns
const CSV_COLUMNS = ['name', 'phone', 'epicId', 'boothNumber', 'age', 'gender', 'supportStatus'];

const FIELD_LABELS: Record<string, string> = {
  name: 'Name *',
  phone: 'Phone',
  epicId: 'EPIC ID',
  boothNumber: 'Booth Number',
  age: 'Age',
  gender: 'Gender (M/F/OTHER)',
  supportStatus: 'Support Status',
};

// ── CSV parser ────────────────────────────────────────────────────────────────

function parseCsv(text: string): { headers: string[]; rows: Record<string, string>[] } {
  const lines = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n').split('\n').filter(Boolean);
  if (lines.length < 2) return { headers: [], rows: [] };
  const headers = lines[0]!.split(',').map((h) => h.trim().replace(/^"|"$/g, ''));
  const rows = lines.slice(1).map((line) => {
    const vals = line.split(',').map((v) => v.trim().replace(/^"|"$/g, ''));
    const obj: Record<string, string> = {};
    headers.forEach((h, i) => { obj[h] = vals[i] ?? ''; });
    return obj;
  });
  return { headers, rows };
}

function autoMap(headers: string[]): Record<string, string> {
  const normalize = (s: string) => s.toLowerCase().replace(/[^a-z]/g, '');
  const map: Record<string, string> = {};
  const aliases: Record<string, string[]> = {
    name: ['name', 'fullname', 'votername', 'namevoter'],
    phone: ['phone', 'mobile', 'phonenumber', 'mobilenumber', 'contact'],
    epicId: ['epicid', 'voterid', 'epic', 'epicno'],
    boothNumber: ['booth', 'boothnumber', 'boothno', 'pollingstation'],
    age: ['age', 'years'],
    gender: ['gender', 'sex'],
    supportStatus: ['supportstatus', 'status', 'support'],
  };
  headers.forEach((h) => {
    const norm = normalize(h);
    for (const [field, aliasList] of Object.entries(aliases)) {
      if (aliasList.includes(norm)) { map[h] = field; break; }
    }
  });
  return map;
}

function rowsToVoters(rows: Record<string, string>[], mapping: Record<string, string>): ImportVoterRow[] {
  const reverseMap: Record<string, string> = {};
  for (const [col, field] of Object.entries(mapping)) reverseMap[field] = col;

  return rows
    .filter((row) => {
      const nameCol = reverseMap['name'];
      return nameCol && row[nameCol]?.trim();
    })
    .map((row) => {
      const get = (field: string) => (reverseMap[field] ? row[reverseMap[field]!] ?? '' : '');
      const ageStr = get('age');
      const age = ageStr ? parseInt(ageStr, 10) : undefined;
      return {
        name: get('name').trim(),
        phone: get('phone').trim() || undefined,
        epicId: get('epicId').trim() || undefined,
        boothNumber: get('boothNumber').trim() || undefined,
        age: age && !isNaN(age) ? age : undefined,
        gender: (['M', 'F', 'OTHER'].includes(get('gender').trim().toUpperCase())
          ? get('gender').trim().toUpperCase()
          : undefined) as ImportVoterRow['gender'],
        supportStatus: get('supportStatus').trim() || 'UNKNOWN',
      };
    });
}

function downloadTemplate() {
  const csv = [CSV_COLUMNS.join(','), 'Ram Lal,+919876543210,MH/12/34/5678,B-01,45,M,CONFIRMED_SUPPORTER'].join('\n');
  const blob = new Blob([csv], { type: 'text/csv' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'voters-import-template.csv';
  a.click();
}

// ── Inline support-status badge with dropdown ─────────────────────────────────

function InlineStatusBadge({ voter }: { voter: VoterRecord }) {
  const [open, setOpen] = useState(false);
  const { mutate: update } = useUpdateVoter();
  const status = (voter.supportStatus as SupportStatus) ?? 'UNKNOWN';

  function pick(val: string) {
    setOpen(false);
    update({ id: voter.id, data: { supportStatus: val } });
  }

  return (
    <div className="relative inline-block">
      <button
        onClick={(e) => { e.stopPropagation(); setOpen((v) => !v); }}
        className="flex items-center gap-1"
      >
        <Badge variant={SUPPORT_VARIANTS[status]}>{status.replace(/_/g, ' ')}</Badge>
        <ChevronDown size={11} className="text-surface-400" />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-full mt-1 z-50 w-44 bg-[#1E2A3A] border border-white/10 rounded-brand shadow-lg py-1">
            {SUPPORT_FORM_OPTIONS.map((opt) => (
              <button
                key={opt.value}
                onClick={() => pick(opt.value)}
                className={`w-full text-left px-3 py-1.5 text-xs hover:bg-white/5 transition-colors ${
                  opt.value === status ? 'text-primary-400' : 'text-surface-200'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function StatusMultiSelect({
  selected,
  onChange,
}: {
  selected: string[];
  onChange: (values: string[]) => void;
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const toggleOption = (value: string) => {
    if (selected.includes(value)) {
      onChange(selected.filter((item) => item !== value));
    } else {
      onChange([...selected, value]);
    }
  };

  const displayLabel = selected.length > 0
    ? `${selected.length} selected`
    : 'All statuses';

  return (
    <div ref={containerRef} className="relative min-w-[220px]">
      <button
        type="button"
        onClick={() => setOpen((open) => !open)}
        className="flex h-10 w-full items-center justify-between rounded-brand border border-white/10 bg-[#1E2A3A] px-3 text-sm text-white shadow-sm transition-colors hover:border-primary-400"
      >
        <span>{displayLabel}</span>
        <ChevronDown size={16} className="text-surface-400" />
      </button>
      {open && (
        <div className="absolute left-0 top-full z-50 mt-2 w-full rounded-brand border border-white/10 bg-[#1E2A3A] p-3 shadow-xl">
          <div className="mb-2 flex items-center justify-between gap-2">
            <p className="text-xs uppercase tracking-wide text-surface-500">Support Status</p>
            <button
              type="button"
              onClick={() => onChange([])}
              className="text-xs text-primary-400 hover:text-primary-300"
            >
              Clear
            </button>
          </div>
          <div className="space-y-2">
            {SUPPORT_OPTIONS.filter((o) => o.value).map((opt) => (
              <label key={opt.value} className="flex items-center gap-2 rounded-brand px-2 py-2 text-sm text-surface-200 hover:bg-white/5">
                <input
                  type="checkbox"
                  className="h-4 w-4 rounded border-white/20 text-primary-500 accent-primary-500"
                  checked={selected.includes(opt.value)}
                  onChange={() => toggleOption(opt.value)}
                />
                <span>{opt.label}</span>
              </label>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ── Voter record type ─────────────────────────────────────────────────────────

interface VoterRecord extends Voter {
  supportStatus?: SupportStatus;
  age?: number;
  gender?: string;
  address?: string;
}

// ── Zod schemas ───────────────────────────────────────────────────────────────

const addVoterSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(100),
  phone: z.string().regex(INDIAN_PHONE_REGEX, PHONE_MESSAGE).optional().or(z.literal('')),
  boothNumber: z.string().max(20).optional().or(z.literal('')),
  epicId: z.string().max(20).optional().or(z.literal('')),
  supportStatus: z.enum([
    'CONFIRMED_SUPPORTER', 'LIKELY_SUPPORTER', 'NEUTRAL', 'UNKNOWN', 'OPPOSITION',
  ]),
  consentGiven: z.boolean().default(false),
});
type AddVoterFormData = z.infer<typeof addVoterSchema>;

// ── Column definitions ────────────────────────────────────────────────────────

const getColumns = (): Column<VoterRecord>[] => [
  {
    key: 'name',
    header: 'Voter',
    cell: (row) => (
      <div className="flex flex-col">
        <span className="font-semibold text-white">{row.name}</span>
        <span className="text-xs text-surface-400">
          {row.gender ? row.gender : ''}
          {row.age ? ` • ${row.age} yrs` : ''}
        </span>
      </div>
    ),
  },
  {
    key: 'phone',
    header: 'Contact',
    cell: (row) => (
      <div className="flex items-center gap-2 text-surface-400">
        <Phone size={14} />
        <span>{row.phone || '—'}</span>
      </div>
    ),
  },
  {
    key: 'boothNumber',
    header: 'Booth',
    cell: (row) => (
      <div className="flex items-center gap-1.5">
        <MapPin size={13} className="text-primary-400" />
        <span className="text-surface-200">{row.boothNumber || '—'}</span>
      </div>
    ),
  },
  {
    key: 'epicId',
    header: 'EPIC ID',
    cell: (row) => (
      <span className="font-mono text-xs text-surface-400 uppercase">{row.epicId || '—'}</span>
    ),
  },
  {
    key: 'supportStatus',
    header: 'Support',
    align: 'right',
    cell: (row) => <InlineStatusBadge voter={row} />,
  },
];

// ── Add Voter Modal ───────────────────────────────────────────────────────────

function AddVoterModal({ onClose }: { onClose: () => void }) {
  const { mutate, isPending } = useCreateVoter();
  const { register, handleSubmit, setError, formState: { errors } } = useForm<AddVoterFormData>({
    resolver: zodResolver(addVoterSchema),
    defaultValues: { supportStatus: 'UNKNOWN', consentGiven: false },
  });
  const handleServerError = useServerErrors(setError);

  function onSubmit(data: AddVoterFormData) {
    mutate(
      {
        name: data.name,
        phone: data.phone || undefined,
        boothNumber: data.boothNumber || undefined,
        epicId: data.epicId || undefined,
        supportStatus: data.supportStatus,
        consentGiven: data.consentGiven,
      },
      { onSuccess: onClose, onError: handleServerError },
    );
  }

  return (
    <Modal open onClose={onClose} title="Add Voter" size="md"
      footer={
        <>
          <Button variant="outline" type="button" onClick={onClose}>Cancel</Button>
          <Button form="add-voter-form" loading={isPending} type="submit">Add Voter</Button>
        </>
      }
    >
      <form id="add-voter-form" onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        {errors.root && <Alert variant="error" title={errors.root.message} />}
        <Input label="Full Name" required error={errors.name?.message} placeholder="Ram Lal" {...register('name')} />
        <Input label="Phone" type="tel" error={errors.phone?.message} placeholder="+919876543210" hint="Optional — Indian mobile" {...register('phone')} />
        <div className="grid grid-cols-2 gap-3">
          <Input label="Booth Number" error={errors.boothNumber?.message} placeholder="B-12" {...register('boothNumber')} />
          <Input label="EPIC ID" error={errors.epicId?.message} placeholder="ABC1234567" {...register('epicId')} />
        </div>
        <Select label="Support Status" required error={errors.supportStatus?.message} options={SUPPORT_FORM_OPTIONS} {...register('supportStatus')} />
        <label className="flex items-center gap-2 text-sm text-surface-200 cursor-pointer">
          <input type="checkbox" className="h-4 w-4 accent-primary-500" {...register('consentGiven')} />
          Voter has given consent to be contacted
        </label>
      </form>
    </Modal>
  );
}

// ── Bulk Update Modal ─────────────────────────────────────────────────────────

function BulkUpdateModal({ selectedIds, onClose }: { selectedIds: string[]; onClose: () => void }) {
  const { mutate, isPending } = useBulkUpdateVoters();
  const { data: agentsData } = useAgents({ limit: 100, isActive: true });
  const [supportStatus, setSupportStatus] = useState('');
  const [agentId, setAgentId] = useState('');
  const agents = agentsData?.items ?? [];

  function handleUpdate() {
    if (!supportStatus && !agentId) { toast.error('Select at least one field to update'); return; }
    mutate({ ids: selectedIds, update: { ...(supportStatus ? { supportStatus } : {}), ...(agentId ? { agentId: agentId === 'none' ? null : agentId } : {}) } }, { onSuccess: onClose });
  }

  return (
    <Modal open onClose={onClose} title={`Bulk Update (${selectedIds.length} voters)`} size="sm"
      footer={<><Button variant="outline" onClick={onClose}>Cancel</Button><Button loading={isPending} onClick={handleUpdate}>Update</Button></>}
    >
      <div className="space-y-4">
        <Select label="Change Support Status" value={supportStatus} onChange={(e) => setSupportStatus(e.target.value)} options={[{ value: '', label: 'No Change' }, ...SUPPORT_FORM_OPTIONS]} />
        <Select label="Assign to Agent" value={agentId} onChange={(e) => setAgentId(e.target.value)} options={[{ value: '', label: 'No Change' }, { value: 'none', label: 'Unassign' }, ...agents.map((a) => ({ value: a.id, label: a.name }))]} />
      </div>
    </Modal>
  );
}

// ── Bulk Import Modal (multi-step) ────────────────────────────────────────────

type ImportStep = 'upload' | 'map' | 'preview' | 'progress' | 'done';

interface ImportState {
  step: ImportStep;
  file: File | null;
  headers: string[];
  rows: Record<string, string>[];
  mapping: Record<string, string>; // csvCol → voterField
  result: BulkImportResult | null;
  error: string;
  progressPct: number;
}

function BulkImportModal({ onClose }: { onClose: () => void }) {
  const { mutate: importVoters } = useBulkImportVoters();
  const fileRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  const [state, setState] = useState<ImportState>({
    step: 'upload', file: null, headers: [], rows: [], mapping: {}, result: null, error: '', progressPct: 0,
  });
  const [importJobId, setImportJobId] = useState<string | null>(null);
  const candidateId = useAuthStore((state) => state.user?.candidateId);
  const patch = useCallback((p: Partial<ImportState>) => setState((s) => ({ ...s, ...p })), []);

  useEffect(() => {
    if (!candidateId) return;
    const socket = getSocket();
    socket.emit('joinCandidate', candidateId);
  }, [candidateId]);

  async function loadFile(f: File) {
    if (!f.name.endsWith('.csv')) { patch({ error: 'Only CSV files are accepted' }); return; }
    if (f.size > 10 * 1024 * 1024) { patch({ error: 'File must be under 10 MB' }); return; }
    const text = await f.text();
    const { headers, rows } = parseCsv(text);
    if (!headers.length) { patch({ error: 'Could not parse CSV — is the file empty?' }); return; }
    patch({ file: f, headers, rows, mapping: autoMap(headers), step: 'map', error: '' });
  }

  function handleFileInput(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (f) loadFile(f);
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragging(false);
    const f = e.dataTransfer.files[0];
    if (f) loadFile(f);
  }

  function setMapping(col: string, field: string) {
    patch({ mapping: { ...state.mapping, [col]: field === '' ? undefined as any : field } });
  }

  function goToPreview() {
    const voters = rowsToVoters(state.rows.slice(0, 5), state.mapping);
    if (!voters.length) { patch({ error: 'No valid rows found. Make sure "name" column is mapped.' }); return; }
    patch({ step: 'preview', error: '' });
  }

  const { data: jobStatus } = useVoterImportStatus(importJobId);

  useEffect(() => {
    if (importJobId) {
      const socket = getSocket();
      if (candidateId) {
        socket.emit('joinCandidate', candidateId);
      }

      const normalizeErrors = (errors: any) =>
        Array.isArray(errors) ? errors : typeof errors === 'number' ? [] : [];

      const handleProgress = (data: any) => {
        if (data.jobId === importJobId) {
          const progress = state.rows.length ? (data.processed / state.rows.length) * 100 : 0;
          patch({
            progressPct: Math.min(progress, 99),
            result: {
              created: data.created ?? 0,
              skipped: data.skipped ?? 0,
              errors: normalizeErrors(data.errors),
            },
          });
        }
      };
      const handleComplete = (data: any) => {
        if (data.jobId === importJobId) {
          patch({
            progressPct: 100,
            step: 'done',
            result: {
              created: data.created ?? 0,
              skipped: data.skipped ?? 0,
              errors: normalizeErrors(data.errors),
            },
          });
          toast.success('Voter import completed successfully!');
        }
      };
      const handleFailed = (data: any) => {
        if (data.jobId === importJobId) {
          patch({
            progressPct: 100,
            step: 'done',
            result: {
              created: data.created ?? 0,
              skipped: data.skipped ?? 0,
              errors: normalizeErrors(data.errors),
            },
            error: data.errorMessage || 'Import failed',
          });
          toast.error('Voter import failed.');
        }
      };

      socket.on('voter-import:progress', handleProgress);
      socket.on('voter-import:complete', handleComplete);
      socket.on('voter-import:failed', handleFailed);

      return () => {
        socket.off('voter-import:progress', handleProgress);
        socket.off('voter-import:complete', handleComplete);
        socket.off('voter-import:failed', handleFailed);
      };
    }
  }, [importJobId, state.rows.length, patch, candidateId]);

  useEffect(() => {
    if (jobStatus && state.step === 'progress') {
      const progress = state.rows.length ? (jobStatus.progress.processed / state.rows.length) * 100 : 0;
      const progressErrors = Array.isArray(jobStatus.progress.errors) ? jobStatus.progress.errors : [];
      patch({
        progressPct: Math.min(progress, 99),
        result: {
          created: jobStatus.progress.created ?? 0,
          skipped: jobStatus.progress.skipped ?? 0,
          errors: progressErrors,
        },
      });
      if (jobStatus.status === 'completed' || jobStatus.status === 'failed') {
        patch({
          progressPct: 100,
          step: 'done',
          result: {
            created: jobStatus.progress.created ?? 0,
            skipped: jobStatus.progress.skipped ?? 0,
            errors: progressErrors,
          },
          error: jobStatus.errorMessage || '',
        });
      }
    }
  }, [jobStatus, state.step, state.rows.length, patch]);

  function submitImport() {
    if (!state.file) {
      patch({ error: 'No file selected' });
      return;
    }
    patch({ step: 'progress', progressPct: 0 });
    importVoters(state.file, {
      onSuccess: (data) => setImportJobId(data.jobId),
      onError: () => {
        patch({ step: 'upload', error: 'Import failed. Please try again.' });
      },
    });
  }

  const previewVoters = useMemo(
    () => rowsToVoters(state.rows.slice(0, 5), state.mapping),
    [state.rows, state.mapping],
  );

  const fieldOptions = [
    { value: '', label: '— Skip column —' },
    ...CSV_COLUMNS.map((f) => ({ value: f, label: FIELD_LABELS[f]! })),
  ];

  return (
    <Modal open onClose={onClose} title="Import Voters from CSV" size="lg"
      footer={
        state.step === 'upload' ? (
          <><Button variant="outline" onClick={onClose}>Cancel</Button><Button onClick={() => fileRef.current?.click()} disabled={!state.file}>Next</Button></>
        ) : state.step === 'map' ? (
          <><Button variant="outline" onClick={() => patch({ step: 'upload' })}>Back</Button><Button onClick={goToPreview}>Preview</Button></>
        ) : state.step === 'preview' ? (
          <><Button variant="outline" onClick={() => patch({ step: 'map' })}>Back</Button><Button onClick={submitImport}>Import {state.rows.length} Rows</Button></>
        ) : state.step === 'progress' ? (
          <Button disabled loading>Processing…</Button>
        ) : (
          <Button onClick={onClose}>Done</Button>
        )
      }
    >
      {/* Step: Upload */}
      {state.step === 'upload' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-sm text-surface-300">
              Upload a CSV with voter data. Columns will be mapped in the next step.
            </p>
            <button onClick={downloadTemplate} className="flex items-center gap-1 text-xs text-primary-400 hover:text-primary-300 transition-colors">
              <FileText size={13} /> Download Template
            </button>
          </div>

          <div
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            onClick={() => fileRef.current?.click()}
            className={`cursor-pointer rounded-brand border-2 border-dashed p-10 text-center transition-colors ${
              dragging ? 'border-primary-400 bg-primary-500/10' : 'border-white/20 hover:border-primary-400/60'
            }`}
          >
            <Upload size={28} className="mx-auto mb-3 text-surface-400" />
            {state.file ? (
              <p className="text-sm font-medium text-white">{state.file.name}</p>
            ) : (
              <>
                <p className="text-sm text-surface-300">Drag & drop a CSV file or click to browse</p>
                <p className="text-xs text-surface-500 mt-1">Max 10 MB · UTF-8 encoding</p>
              </>
            )}
            <input ref={fileRef} type="file" accept=".csv" className="hidden" onChange={handleFileInput} />
          </div>

          {state.error && <Alert variant="error" title={state.error} />}
        </div>
      )}

      {/* Step: Map columns */}
      {state.step === 'map' && (
        <div className="space-y-4">
          <p className="text-sm text-surface-300">
            Auto-detected {Object.values(state.mapping).filter(Boolean).length} of {state.headers.length} columns.
            Adjust mappings as needed.
          </p>
          <div className="max-h-72 overflow-y-auto space-y-2 pr-1">
            {state.headers.map((col) => (
              <div key={col} className="flex items-center gap-3">
                <span className="w-40 text-sm font-medium text-white truncate flex-shrink-0">{col}</span>
                <span className="text-surface-500">→</span>
                <select
                  value={state.mapping[col] ?? ''}
                  onChange={(e) => setMapping(col, e.target.value)}
                  className="flex-1 bg-[#0F1923] border border-white/10 text-white text-sm rounded-brand px-2 py-1.5"
                >
                  {fieldOptions.map((opt) => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
              </div>
            ))}
          </div>
          {state.error && <Alert variant="error" title={state.error} />}
        </div>
      )}

      {/* Step: Preview */}
      {state.step === 'preview' && (
        <div className="space-y-4">
          <p className="text-sm text-surface-300">
            Showing first {Math.min(5, previewVoters.length)} of {state.rows.length} rows.
          </p>
          <div className="overflow-x-auto rounded-brand border border-white/5">
            <table className="min-w-full text-xs">
              <thead className="bg-[#0F1923]/60">
                <tr>
                  {(['name', 'phone', 'epicId', 'boothNumber', 'age', 'gender', 'supportStatus'] as const).map((f) => (
                    <th key={f} className="px-3 py-2 text-left text-surface-400 font-medium">{FIELD_LABELS[f]}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {previewVoters.map((v, i) => (
                  <tr key={i} className="hover:bg-white/5">
                    <td className="px-3 py-2 text-white font-medium">{v.name}</td>
                    <td className="px-3 py-2 text-surface-300">{v.phone || '—'}</td>
                    <td className="px-3 py-2 font-mono text-surface-400">{v.epicId || '—'}</td>
                    <td className="px-3 py-2 text-surface-300">{v.boothNumber || '—'}</td>
                    <td className="px-3 py-2 text-surface-300">{v.age ?? '—'}</td>
                    <td className="px-3 py-2 text-surface-300">{v.gender || '—'}</td>
                    <td className="px-3 py-2 text-surface-300">{v.supportStatus || 'UNKNOWN'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {state.error && <Alert variant="error" title={state.error} />}
        </div>
      )}

      {/* Step: Progress */}
      {state.step === 'progress' && (
        <div className="py-8 space-y-6 text-center">
          <Loader2 size={36} className="mx-auto animate-spin text-primary-400" />
          <div>
            <p className="text-sm font-medium text-white mb-1">Importing {state.rows.length} voters…</p>
            <p className="text-xs text-surface-400">Please wait, do not close this window</p>
          </div>
          <div className="grid grid-cols-3 gap-3 text-left max-w-2xl mx-auto">
            <div className="rounded-brand bg-[#0F1923]/60 p-3">
              <p className="text-[10px] uppercase tracking-wide text-surface-400">Processed</p>
              <p className="mt-1 text-lg font-semibold text-white">
                {state.result ? state.result.created + state.result.skipped + state.result.errors.length : 0} / {state.rows.length}
              </p>
            </div>
            <div className="rounded-brand bg-[#0F1923]/60 p-3">
              <p className="text-[10px] uppercase tracking-wide text-surface-400">Created</p>
              <p className="mt-1 text-lg font-semibold text-success">{state.result?.created ?? 0}</p>
            </div>
            <div className="rounded-brand bg-[#0F1923]/60 p-3">
              <p className="text-[10px] uppercase tracking-wide text-surface-400">Errors</p>
              <p className="mt-1 text-lg font-semibold text-error">{state.result?.errors.length ?? 0}</p>
            </div>
          </div>
          <div className="mx-auto max-w-sm">
            <div className="flex justify-between text-xs text-surface-400 mb-1">
              <span>Progress</span>
              <span>{Math.round(state.progressPct)}%</span>
            </div>
            <div className="h-2 rounded-full bg-white/10">
              <div
                className="h-2 rounded-full bg-primary-500 transition-all duration-300"
                style={{ width: `${state.progressPct}%` }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Step: Done */}
      {state.step === 'done' && state.result && (
        <div className="py-4 space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <div className="bg-success/10 rounded-brand p-4 text-center">
              <CheckCircle2 size={20} className="mx-auto mb-1 text-success" />
              <p className="text-2xl font-bold text-success">{state.result.created}</p>
              <p className="text-xs text-surface-400">Created</p>
            </div>
            <div className="bg-warning/10 rounded-brand p-4 text-center">
              <SkipForward size={20} className="mx-auto mb-1 text-warning" />
              <p className="text-2xl font-bold text-warning">{state.result.skipped}</p>
              <p className="text-xs text-surface-400">Skipped</p>
            </div>
            <div className="bg-error/10 rounded-brand p-4 text-center">
              <AlertCircle size={20} className="mx-auto mb-1 text-error" />
              <p className="text-2xl font-bold text-error">{state.result.errors.length}</p>
              <p className="text-xs text-surface-400">Errors</p>
            </div>
          </div>

          {state.result.errors.length > 0 && (
            <div className="max-h-40 overflow-y-auto space-y-1">
              <p className="text-xs font-medium text-surface-400 mb-2">Error details:</p>
              {state.result.errors.map((e) => (
                <div key={e.index} className="text-xs bg-error/5 border border-error/20 rounded px-2 py-1 text-surface-200">
                  Row {e.index + 2}: {e.reason}
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </Modal>
  );
}

// ── Page ──────────────────────────────────────────────────────────────────────

export default function VotersPage() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatus] = useState<string[]>([]);
  const [boothFilter, setBooth] = useState('');
  const [genderFilter, setGender] = useState('');
  const [ageBandFilter, setAgeBand] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [showImport, setImport] = useState(false);
  const [showBulk, setShowBulk] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [selectedVoterId, setSelectedVoterId] = useState<string | null>(null);
  const [selectedRowIds, setSelectedRowIds] = useState<string[]>([]);

  const hasFilters = Boolean(search || statusFilter.length || boothFilter || genderFilter || ageBandFilter);
  const debouncedSearch = useDebounce(search, 500);
  const { mutate: bulkDelete, isPending: isDeleting } = useBulkDeleteVoters();

  // Build query params including age band conversion
  const queryParams = useMemo(() => {
    const p: Record<string, any> = {
      page,
      limit: 20,
      search: debouncedSearch || undefined,
      supportStatus: statusFilter.length > 0 ? statusFilter : undefined,
      boothNumber: boothFilter || undefined,
      gender: genderFilter || undefined,
    };
    if (ageBandFilter) {
      if (ageBandFilter === '18-30') { p.ageFrom = 18; p.ageTo = 30; }
      else if (ageBandFilter === '31-45') { p.ageFrom = 31; p.ageTo = 45; }
      else if (ageBandFilter === '46-60') { p.ageFrom = 46; p.ageTo = 60; }
      else if (ageBandFilter === '60+') { p.ageFrom = 60; }
    }
    return p;
  }, [page, debouncedSearch, statusFilter, boothFilter, genderFilter, ageBandFilter]);

  const { data, isLoading } = useVoters(queryParams);
  const voters = (data?.items as VoterRecord[]) ?? [];
  const meta = data?.meta;

  function buildExportParams() {
    const params: Omit<VoterListQuery, 'page' | 'limit'> = {
      search: debouncedSearch || undefined,
      supportStatus: statusFilter.length > 0 ? statusFilter : undefined,
      boothNumber: boothFilter || undefined,
      gender: genderFilter || undefined,
    };

    if (ageBandFilter) {
      if (ageBandFilter === '18-30') { params.ageFrom = 18; params.ageTo = 30; }
      else if (ageBandFilter === '31-45') { params.ageFrom = 31; params.ageTo = 45; }
      else if (ageBandFilter === '46-60') { params.ageFrom = 46; params.ageTo = 60; }
      else if (ageBandFilter === '60+') { params.ageFrom = 60; }
    }

    return params;
  }

  function handleExport() {
    voterService.exportCsv(buildExportParams());
    toast.success('Export started');
  }

  const columns = useMemo(() => getColumns(), []);

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Voters"
        subtitle="Manage voter database and support tracking"
        breadcrumbs={[{ label: 'Home', to: '/dashboard' }, { label: 'Voters' }]}
        actions={
          <div className="flex gap-2 flex-wrap">
            {selectedRowIds.length > 0 && (
              <>
                <Button variant="secondary" size="sm" onClick={() => setShowBulk(true)}>
                  <Edit3 size={14} /> Bulk Update ({selectedRowIds.length})
                </Button>
                <Button variant="danger" size="sm" onClick={() => setShowDeleteConfirm(true)}>
                  <Trash2 size={14} /> Delete ({selectedRowIds.length})
                </Button>
              </>
            )}
            <Button variant="outline" size="sm" onClick={() => setImport(true)}>
              <Upload size={14} /> Import Voters
            </Button>
            <Button variant="outline" size="sm" onClick={handleExport}>
              <Download size={14} /> Export CSV
            </Button>
            <Button size="sm" onClick={() => setShowAdd(true)}>
              <Plus size={14} /> Add Voter
            </Button>
          </div>
        }
      />

      {/* Filter bar */}
      <div className="flex flex-wrap gap-3 items-center">
        <SearchInput
          value={search}
          onChange={(v) => { setSearch(v); setPage(1); }}
          placeholder="Search by name, phone, EPIC ID…"
          className="w-full sm:w-72"
        />
        <StatusMultiSelect
          selected={statusFilter}
          onChange={(values) => { setStatus(values); setPage(1); }}
        />
        <select
          value={genderFilter}
          onChange={(e) => { setGender(e.target.value); setPage(1); }}
          className="h-10 rounded-brand bg-[#1E2A3A] border border-white/10 px-3 text-sm text-white focus:outline-none focus:ring-1 focus:ring-primary-500"
          aria-label="Filter by gender"
        >
          {GENDER_OPTIONS.map(({ value, label }) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
        <select
          value={ageBandFilter}
          onChange={(e) => { setAgeBand(e.target.value); setPage(1); }}
          className="h-10 rounded-brand bg-[#1E2A3A] border border-white/10 px-3 text-sm text-white focus:outline-none focus:ring-1 focus:ring-primary-500"
          aria-label="Filter by age band"
        >
          {AGE_BAND_OPTIONS.map(({ value, label }) => (
            <option key={value} value={value}>{label}</option>
          ))}
        </select>
        <Input
          placeholder="Booth No."
          value={boothFilter}
          onChange={(e) => { setBooth(e.target.value); setPage(1); }}
          className="w-28 h-10"
        />
        {hasFilters && (
          <Button variant="ghost" size="sm" onClick={() => { setSearch(''); setStatus([]); setBooth(''); setGender(''); setAgeBand(''); setPage(1); }} className="h-10 text-surface-400 hover:text-white">
            <X size={14} className="mr-1" /> Clear
          </Button>
        )}
      </div>

      <Card className="bg-[#1E2A3A] border-white/5 overflow-hidden shadow-card">
        <DataTable
          columns={columns}
          data={voters}
          isLoading={isLoading}
          selectedRowIds={selectedRowIds}
          onSelectedRowIdsChange={setSelectedRowIds}
          onRowClick={(voter) => setSelectedVoterId(voter.id)}
          keyFn={(v) => v.id}
          emptyTitle="No voters found"
          emptyDescription={hasFilters ? 'Try adjusting your filters.' : 'Add your first voter to start tracking support.'}
          emptyAction={!hasFilters && <Button onClick={() => setShowAdd(true)}><Plus size={16} /> Add Voter</Button>}
        />
        {meta && voters.length > 0 && (
          <CardBody className="border-t border-white/5 bg-[#0F1923]/30">
            <Pagination meta={meta} onPageChange={setPage} />
          </CardBody>
        )}
      </Card>

      {showAdd && <AddVoterModal onClose={() => setShowAdd(false)} />}
      {showImport && <BulkImportModal onClose={() => { setImport(false); }} />}
      {showBulk && <BulkUpdateModal selectedIds={selectedRowIds} onClose={() => { setShowBulk(false); setSelectedRowIds([]); }} />}

      <ConfirmModal
        open={showDeleteConfirm}
        onClose={() => setShowDeleteConfirm(false)}
        onConfirm={() => bulkDelete(selectedRowIds, { onSuccess: () => { setShowDeleteConfirm(false); setSelectedRowIds([]); } })}
        title="Delete Voters"
        message={`Delete ${selectedRowIds.length} voters? This cannot be undone.`}
        confirmLabel="Delete"
        loading={isDeleting}
      />

      {selectedVoterId && (
        <VoterDetailModal voterId={selectedVoterId} onClose={() => setSelectedVoterId(null)} />
      )}
    </div>
  );
}
