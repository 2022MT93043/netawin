import { useState } from 'react';
import {
  Plus, Users, Phone, MapPin, Mail, ChevronRight,
  CheckCircle, XCircle, Clock, AlertTriangle, X,
} from 'lucide-react';
import { PageHeader } from '@/components/common/PageHeader';
import { EmptyState } from '@/components/common/EmptyState';
import { SearchInput } from '@/components/common/SearchInput';
import { Pagination } from '@/components/common/Pagination';
import { Card, CardBody } from '@/components/ui';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { TableSkeleton } from '@/components/ui/Skeleton';
import {
  useAgents, useAgent, useCreateAgent, useUpdateAgent, useDeactivateAgent,
  useAgentTasks, useCreateTask, useUpdateTask, useSurveyResponses,
} from '@/hooks/useAgents';
import { formatDate, formatDateTime } from '@/utils/format';
import type { Agent, AgentLevel, AgentTask, TaskStatus, TaskType } from '@/types';

// ── Constants ─────────────────────────────────────────────────────────────────

type BadgeVariant = 'default' | 'info' | 'warning' | 'success' | 'error' | 'secondary';

const LEVEL_META: Record<AgentLevel, { label: string; variant: BadgeVariant }> = {
  DISTRICT_INCHARGE: { label: 'District',  variant: 'info' },
  AREA_COORDINATOR:  { label: 'Area',      variant: 'warning' },
  BOOTH_AGENT:       { label: 'Booth',     variant: 'success' },
  VOLUNTEER:         { label: 'Volunteer', variant: 'default' },
};

const TASK_STATUS_META: Record<TaskStatus, { label: string; variant: BadgeVariant; icon: typeof Clock }> = {
  PENDING:     { label: 'Pending',     variant: 'default',   icon: Clock },
  IN_PROGRESS: { label: 'In Progress', variant: 'info',      icon: Clock },
  COMPLETED:   { label: 'Completed',   variant: 'success',   icon: CheckCircle },
  OVERDUE:     { label: 'Overdue',     variant: 'error',     icon: AlertTriangle },
  CANCELLED:   { label: 'Cancelled',   variant: 'secondary', icon: XCircle },
};

const TASK_TYPES: TaskType[] = [
  'DOOR_TO_DOOR', 'VOTER_CONTACT', 'BOOTH_DUTY', 'MATERIAL_DISTRIBUTION', 'SURVEY', 'OTHER',
];

const TASK_STATUSES: TaskStatus[] = ['PENDING', 'IN_PROGRESS', 'COMPLETED', 'OVERDUE', 'CANCELLED'];

// ── Add Agent Modal ───────────────────────────────────────────────────────────

function AddAgentModal({ onClose }: { onClose: () => void }) {
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [level, setLevel] = useState<AgentLevel>('BOOTH_AGENT');
  const [zone, setZone] = useState('');
  const [boothNumbers, setBoothNumbers] = useState('');
  const { mutate, isPending } = useCreateAgent();

  function handleSubmit() {
    if (!name.trim() || !phone.trim()) return;
    mutate(
      {
        name: name.trim(),
        phone: phone.trim(),
        email: email.trim() || undefined,
        level,
        zone: zone.trim() || undefined,
        boothNumbers: boothNumbers
          ? boothNumbers.split(',').map((s) => s.trim()).filter(Boolean)
          : [],
      },
      { onSuccess: onClose },
    );
  }

  return (
    <div className="fixed inset-0 z-40 flex">
      <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={onClose} />
      <div className="relative ml-auto h-full w-full max-w-md bg-[#0F1923] border-l border-white/10 shadow-2xl overflow-y-auto">
        <div className="flex items-center justify-between px-6 py-5 border-b border-white/5">
          <div>
            <p className="text-lg font-semibold text-white">Add Field Agent</p>
            <p className="text-sm text-surface-500">Create a new agent and assign booths.</p>
          </div>
          <button onClick={onClose} className="text-surface-400 hover:text-white">
            <X size={20} />
          </button>
        </div>
        <div className="space-y-4 px-6 py-5">
          <Input label="Full Name" required placeholder="Rajesh Kumar"
            value={name} onChange={(e) => setName(e.target.value)} />
          <Input label="Phone" required type="tel" placeholder="+919876543210"
            value={phone} onChange={(e) => setPhone(e.target.value)} />
          <Input label="Email (optional)" type="email" placeholder="agent@example.com"
            value={email} onChange={(e) => setEmail(e.target.value)} />
          <div className="space-y-1">
            <label className="text-sm font-medium text-surface-300">Level</label>
            <select
              value={level}
              onChange={(e) => setLevel(e.target.value as AgentLevel)}
              className="w-full bg-[#0F1923] border border-white/10 text-surface-200 text-sm rounded-lg px-3 py-2 focus:outline-none focus:ring-1 focus:ring-primary-500"
            >
              {(Object.keys(LEVEL_META) as AgentLevel[]).map((l) => (
                <option key={l} value={l}>{LEVEL_META[l].label} — {l}</option>
              ))}
            </select>
          </div>
          <Input label="Zone / Area" placeholder="Ward 5 – North"
            value={zone} onChange={(e) => setZone(e.target.value)} />
          <Input label="Booth Numbers (comma-separated)" placeholder="42, 43, 44"
            value={boothNumbers} onChange={(e) => setBoothNumbers(e.target.value)}
            hint="Leave empty if not yet assigned" />
        </div>
        <div className="flex items-center justify-end gap-2 border-t border-white/5 px-6 py-4 bg-[#111C27]">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={handleSubmit} loading={isPending} disabled={!name.trim() || !phone.trim()}>
            Add Agent
          </Button>
        </div>
      </div>
    </div>
  );
}

// ── Agent Detail Drawer ───────────────────────────────────────────────────────

function AgentDrawer({ agentId, onClose }: { agentId: string; onClose: () => void }) {
  const { data: agent, isLoading } = useAgent(agentId);
  const { data: taskData, isLoading: loadingTasks } = useAgentTasks({ agentId, limit: 20 });
  const { mutate: updateAgent } = useUpdateAgent();
  const tasks = taskData?.items ?? [];
  const completed = tasks.filter((t) => t.status === 'COMPLETED').length;

  return (
    <div className="fixed inset-0 z-40 flex justify-end" onClick={onClose}>
      <div
        className="relative w-full max-w-md bg-[#0F1923] border-l border-white/5 h-full overflow-y-auto shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-white/5">
          <h2 className="text-base font-semibold text-white">Agent Profile</h2>
          <button onClick={onClose} className="text-surface-400 hover:text-white">
            <X size={18} />
          </button>
        </div>

        {isLoading || !agent ? (
          <div className="p-5"><TableSkeleton rows={4} /></div>
        ) : (
          <div className="p-5 space-y-6">
            {/* Profile */}
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-full bg-primary-600 text-white font-bold text-lg">
                {(agent as Agent).name.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-semibold text-white">{(agent as Agent).name}</p>
                <div className="mt-1 flex flex-wrap gap-2">
                  <Badge variant={LEVEL_META[(agent as Agent).level]?.variant ?? 'default'}>
                    {(agent as Agent).level.replace(/_/g, ' ')}
                  </Badge>
                  {(agent as Agent).isActive ? (
                    <Badge variant="success">Active</Badge>
                  ) : (
                    <Badge variant="error">Inactive</Badge>
                  )}
                </div>
              </div>
            </div>

            <div className="space-y-2 text-sm">
              <div className="flex items-center gap-2 text-surface-300">
                <Phone size={13} className="text-surface-500" />
                {(agent as Agent).phone}
              </div>
              {(agent as Agent).email && (
                <div className="flex items-center gap-2 text-surface-300">
                  <Mail size={13} className="text-surface-500" />
                  {(agent as Agent).email}
                </div>
              )}
              {(agent as Agent).zone && (
                <div className="flex items-center gap-2 text-surface-300">
                  <MapPin size={13} className="text-surface-500" />
                  {(agent as Agent).zone}
                </div>
              )}
              {(agent as Agent).boothNumbers?.length > 0 && (
                <div className="flex items-start gap-2 text-surface-300">
                  <MapPin size={13} className="text-surface-500 mt-0.5" />
                  <span>Booths: {(agent as Agent).boothNumbers.join(', ')}</span>
                </div>
              )}
              {(agent as Agent).lastActiveAt && (
                <div className="text-xs text-surface-500">
                  Last active: {formatDateTime((agent as Agent).lastActiveAt!)}
                </div>
              )}
            </div>

            {/* Performance */}
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-[#1E2A3A] rounded-lg p-3 text-center">
                <p className="text-2xl font-bold text-white">{tasks.length}</p>
                <p className="text-xs text-surface-400 mt-1">Total Tasks</p>
              </div>
              <div className="bg-[#1E2A3A] rounded-lg p-3 text-center">
                <p className="text-2xl font-bold text-success-400">{completed}</p>
                <p className="text-xs text-surface-400 mt-1">Completed</p>
              </div>
            </div>

            {/* Tasks */}
            <div>
              <h3 className="text-sm font-semibold text-surface-300 mb-3">Recent Tasks</h3>
              {loadingTasks ? (
                <TableSkeleton rows={3} />
              ) : tasks.length === 0 ? (
                <p className="text-sm text-surface-500">No tasks assigned.</p>
              ) : (
                <div className="space-y-2">
                  {tasks.slice(0, 8).map((task) => {
                    const meta = TASK_STATUS_META[task.status];
                    const Icon = meta.icon;
                    return (
                      <div key={task.id} className="flex items-start gap-3 bg-[#1E2A3A] rounded-lg p-3">
                        <Icon size={14} className={`mt-0.5 flex-shrink-0 ${
                          task.status === 'COMPLETED' ? 'text-success-400' :
                          task.status === 'OVERDUE' ? 'text-error-400' :
                          task.status === 'IN_PROGRESS' ? 'text-info-400' : 'text-surface-500'
                        }`} />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm text-white truncate">{task.title}</p>
                          <p className="text-xs text-surface-500">
                            {task.type.replace(/_/g, ' ')}
                            {task.dueDate && ` · Due ${formatDate(task.dueDate)}`}
                          </p>
                        </div>
                        <Badge variant={meta.variant} className="text-xs flex-shrink-0">
                          {meta.label}
                        </Badge>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Deactivate */}
            {(agent as Agent).isActive && (
              <Button
                variant="outline"
                className="w-full text-error-400 border-error-500/30"
                onClick={() => {
                  if (confirm(`Deactivate ${(agent as Agent).name}?`)) {
                    updateAgent(
                      { id: agentId, data: { isActive: false } },
                      { onSuccess: onClose },
                    );
                  }
                }}
              >
                Deactivate Agent
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// ── Agent List Tab ────────────────────────────────────────────────────────────

function AgentListTab() {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [levelFilter, setLevelFilter] = useState<AgentLevel | ''>('');
  const [zoneFilter, setZoneFilter] = useState('');
  const [activeFilter, setActiveFilter] = useState<'' | 'true' | 'false'>('');
  const [showAdd, setShowAdd] = useState(false);
  const [drawerAgentId, setDrawerAgentId] = useState<string | null>(null);

  const { data, isLoading } = useAgents({
    page,
    limit: 20,
    search: search || undefined,
    level: levelFilter || undefined,
    zone: zoneFilter || undefined,
    isActive: activeFilter === '' ? undefined : activeFilter === 'true',
  });

  const agents = (data?.items as Agent[]) ?? [];
  const meta = data?.meta;

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="flex flex-wrap gap-3 items-center">
        <SearchInput
          value={search}
          onChange={(v) => { setSearch(v); setPage(1); }}
          placeholder="Search by name or phone…"
          className="w-full sm:w-64"
        />
        <select
          value={levelFilter}
          onChange={(e) => { setLevelFilter(e.target.value as AgentLevel | ''); setPage(1); }}
          className="bg-[#0F1923] border border-white/10 text-surface-300 text-sm rounded-lg px-3 py-2 focus:outline-none focus:ring-1 focus:ring-primary-500"
        >
          <option value="">All Levels</option>
          {(Object.keys(LEVEL_META) as AgentLevel[]).map((l) => (
            <option key={l} value={l}>{LEVEL_META[l].label}</option>
          ))}
        </select>
        <Input
          value={zoneFilter}
          onChange={(e) => { setZoneFilter(e.target.value); setPage(1); }}
          placeholder="Zone / area"
          className="w-44"
        />
        <select
          value={activeFilter}
          onChange={(e) => { setActiveFilter(e.target.value as '' | 'true' | 'false'); setPage(1); }}
          className="bg-[#0F1923] border border-white/10 text-surface-300 text-sm rounded-lg px-3 py-2 focus:outline-none focus:ring-1 focus:ring-primary-500"
        >
          <option value="">All Status</option>
          <option value="true">Active</option>
          <option value="false">Inactive</option>
        </select>
        <div className="ml-auto">
          <Button size="sm" onClick={() => setShowAdd(true)}>
            <Plus size={14} className="mr-1" /> Add Agent
          </Button>
        </div>
      </div>

      <Card>
        {isLoading ? (
          <CardBody><TableSkeleton rows={5} /></CardBody>
        ) : agents.length === 0 ? (
          <EmptyState
            icon={<Users size={28} />}
            title="No agents found"
            description={search || levelFilter ? 'No agents match your filters.' : 'Add field agents to assign tasks and track ground-level work.'}
            action={!search && !levelFilter ? (
              <Button onClick={() => setShowAdd(true)}><Plus size={16} className="mr-1" /> Add Agent</Button>
            ) : undefined}
          />
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b border-white/5">
                    {['Agent', 'Phone', 'Level', 'Zone', 'Booths', 'Status', ''].map((h) => (
                      <th key={h} className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-surface-400">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {agents.map((agent) => (
                    <tr
                      key={agent.id}
                      className="hover:bg-white/5 transition-colors cursor-pointer"
                      onClick={() => setDrawerAgentId(agent.id)}
                    >
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-primary-900/50 text-primary-300 font-semibold text-sm">
                            {agent.name.charAt(0).toUpperCase()}
                          </div>
                          <span className="text-sm font-medium text-white">{agent.name}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-sm text-surface-400">
                        <span className="flex items-center gap-1">
                          <Phone size={11} />{agent.phone}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={LEVEL_META[agent.level]?.variant ?? 'default'}>
                          {LEVEL_META[agent.level]?.label ?? agent.level}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-sm text-surface-400">
                        {agent.zone ? (
                          <span className="flex items-center gap-1"><MapPin size={11} />{agent.zone}</span>
                        ) : '—'}
                      </td>
                      <td className="px-4 py-3 text-sm text-surface-400">
                        {agent.boothNumbers?.length > 0
                          ? agent.boothNumbers.slice(0, 3).join(', ') + (agent.boothNumbers.length > 3 ? `…+${agent.boothNumbers.length - 3}` : '')
                          : '—'}
                      </td>
                      <td className="px-4 py-3">
                        {agent.isActive ? (
                          <span className="flex items-center gap-1 text-success-400 text-sm">
                            <CheckCircle size={13} /> Active
                          </span>
                        ) : (
                          <span className="flex items-center gap-1 text-surface-500 text-sm">
                            <XCircle size={13} /> Inactive
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <ChevronRight size={15} className="text-surface-500" />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {meta && (
              <CardBody className="border-t border-white/5">
                <Pagination meta={meta} onPageChange={setPage} />
              </CardBody>
            )}
          </>
        )}
      </Card>

      {showAdd && <AddAgentModal onClose={() => setShowAdd(false)} />}
      {drawerAgentId && (
        <AgentDrawer agentId={drawerAgentId} onClose={() => setDrawerAgentId(null)} />
      )}
    </div>
  );
}

// ── Task Assignment Tab ───────────────────────────────────────────────────────

function TasksTab() {
  const [statusFilter, setStatusFilter] = useState<TaskStatus | ''>('');
  const [showCreate, setShowCreate] = useState(false);

  const { data: agentData } = useAgents({ limit: 100 });
  const agents = (agentData?.items as Agent[]) ?? [];

  const { data: taskData, isLoading } = useAgentTasks({
    status: statusFilter || undefined,
    limit: 50,
  });
  const tasks = taskData?.items ?? [];

  const { mutate: updateTask } = useUpdateTask();

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="flex gap-0 border border-white/5 rounded-lg overflow-hidden">
          {([['', 'All'], ...TASK_STATUSES.map((s) => [s, TASK_STATUS_META[s].label])] as [string, string][]).map(
            ([v, label]) => (
              <button
                key={v}
                onClick={() => setStatusFilter(v as TaskStatus | '')}
                className={`px-3 py-1.5 text-xs font-medium transition-colors ${
                  statusFilter === v
                    ? 'bg-primary-600 text-white'
                    : 'text-surface-400 hover:text-surface-200 hover:bg-white/5'
                }`}
              >
                {label}
              </button>
            ),
          )}
        </div>
        <div className="ml-auto">
          <Button size="sm" onClick={() => setShowCreate(true)}>
            <Plus size={14} className="mr-1" /> New Task
          </Button>
        </div>
      </div>

      <Card>
        {isLoading ? (
          <CardBody><TableSkeleton rows={5} /></CardBody>
        ) : tasks.length === 0 ? (
          <EmptyState
            icon={<CheckCircle size={28} />}
            title="No tasks found"
            description={statusFilter ? 'No tasks match this status.' : 'Assign tasks to your agents to track ground-level activities.'}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-white/5">
                  {['Task', 'Type', 'Agent', 'Booth', 'Due Date', 'Status', ''].map((h) => (
                    <th key={h} className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-surface-400">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {tasks.map((task: AgentTask) => {
                  const meta = TASK_STATUS_META[task.status];
                  return (
                    <tr key={task.id} className="hover:bg-white/5 transition-colors">
                      <td className="px-4 py-3">
                        <p className="text-sm font-medium text-white">{task.title}</p>
                        {task.description && (
                          <p className="text-xs text-surface-500 truncate max-w-[200px]">{task.description}</p>
                        )}
                      </td>
                      <td className="px-4 py-3 text-sm text-surface-400">{task.type.replace(/_/g, ' ')}</td>
                      <td className="px-4 py-3 text-sm text-surface-400">
                        {agents.find((a) => a.id === task.agentId)?.name ?? '—'}
                      </td>
                      <td className="px-4 py-3 text-sm text-surface-400">{task.boothNumber ?? '—'}</td>
                      <td className="px-4 py-3 text-sm text-surface-400">
                        {task.dueDate ? formatDate(task.dueDate) : '—'}
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={meta.variant}>{meta.label}</Badge>
                      </td>
                      <td className="px-4 py-3 text-right">
                        {task.status === 'IN_PROGRESS' && (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-success-400"
                            onClick={() => updateTask({ id: task.id, data: { status: 'COMPLETED' } })}
                          >
                            Mark Done
                          </Button>
                        )}
                        {task.status === 'PENDING' && (
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => updateTask({ id: task.id, data: { status: 'IN_PROGRESS' } })}
                          >
                            Start
                          </Button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {showCreate && <CreateTaskModal agents={agents} onClose={() => setShowCreate(false)} />}
    </div>
  );
}

function CreateTaskModal({ agents, onClose }: { agents: Agent[]; onClose: () => void }) {
  const [agentId, setAgentId]       = useState('');
  const [type, setType]             = useState<TaskType>('DOOR_TO_DOOR');
  const [title, setTitle]           = useState('');
  const [description, setDescription] = useState('');
  const [boothNumber, setBoothNumber] = useState('');
  const [dueDate, setDueDate]       = useState('');
  const { mutate, isPending } = useCreateTask();

  function handleSubmit() {
    if (!agentId || !title.trim()) return;
    mutate(
      {
        agentId,
        type,
        title: title.trim(),
        description: description.trim() || undefined,
        boothNumber: boothNumber.trim() || undefined,
        dueDate: dueDate || undefined,
      },
      { onSuccess: onClose },
    );
  }

  return (
    <Modal
      open
      onClose={onClose}
      title="Create Task"
      size="md"
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={handleSubmit} loading={isPending} disabled={!agentId || !title.trim()}>
            Create Task
          </Button>
        </div>
      }
    >
      <div className="space-y-4">
        <div className="space-y-1">
          <label className="text-sm font-medium text-surface-300">Agent <span className="text-error-400">*</span></label>
          <select
            value={agentId}
            onChange={(e) => setAgentId(e.target.value)}
            className="w-full bg-[#0F1923] border border-white/10 text-surface-200 text-sm rounded-lg px-3 py-2 focus:outline-none focus:ring-1 focus:ring-primary-500"
          >
            <option value="">Select agent…</option>
            {agents.map((a) => (
              <option key={a.id} value={a.id}>{a.name} — {a.phone}</option>
            ))}
          </select>
        </div>
        <div className="space-y-1">
          <label className="text-sm font-medium text-surface-300">Task Type <span className="text-error-400">*</span></label>
          <select
            value={type}
            onChange={(e) => setType(e.target.value as TaskType)}
            className="w-full bg-[#0F1923] border border-white/10 text-surface-200 text-sm rounded-lg px-3 py-2 focus:outline-none focus:ring-1 focus:ring-primary-500"
          >
            {TASK_TYPES.map((t) => (
              <option key={t} value={t}>{t.replace(/_/g, ' ')}</option>
            ))}
          </select>
        </div>
        <Input label="Title" required placeholder="Conduct door-to-door survey in sector 4"
          value={title} onChange={(e) => setTitle(e.target.value)} />
        <div className="space-y-1">
          <label className="text-sm font-medium text-surface-300">Description (optional)</label>
          <textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            placeholder="Additional instructions…"
            className="w-full bg-[#0F1923] border border-white/10 text-surface-200 text-sm rounded-lg px-3 py-2 focus:outline-none focus:ring-1 focus:ring-primary-500 resize-none"
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <Input label="Booth Number" placeholder="42"
            value={boothNumber} onChange={(e) => setBoothNumber(e.target.value)} />
          <Input label="Due Date" type="date"
            value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
        </div>
      </div>
    </Modal>
  );
}

// ── Survey Responses Tab ──────────────────────────────────────────────────────

function SurveysTab() {
  const { data, isLoading } = useSurveyResponses({ limit: 50 });
  const responses = data?.items ?? [];

  // Tally top issues
  const issueTally: Record<string, number> = {};
  for (const r of responses) {
    const issue = (r.answers as any)?.topIssue;
    if (issue) issueTally[issue] = (issueTally[issue] ?? 0) + 1;
  }
  const topIssues = Object.entries(issueTally).sort((a, b) => b[1] - a[1]).slice(0, 6);
  const maxCount = topIssues[0]?.[1] ?? 1;

  return (
    <div className="space-y-6">
      {/* Issue distribution chart */}
      {topIssues.length > 0 && (
        <Card>
          <CardBody>
            <h3 className="text-sm font-semibold text-surface-300 mb-4">Top Issues Distribution</h3>
            <div className="space-y-2">
              {topIssues.map(([issue, count]) => (
                <div key={issue} className="flex items-center gap-3">
                  <span className="text-xs text-surface-300 w-32 truncate">{issue}</span>
                  <div className="flex-1 bg-white/5 rounded-full h-2 overflow-hidden">
                    <div
                      className="bg-primary-500 h-2 rounded-full transition-all"
                      style={{ width: `${(count / maxCount) * 100}%` }}
                    />
                  </div>
                  <span className="text-xs text-surface-400 w-8 text-right">{count}</span>
                </div>
              ))}
            </div>
          </CardBody>
        </Card>
      )}

      <Card>
        {isLoading ? (
          <CardBody><TableSkeleton rows={5} /></CardBody>
        ) : responses.length === 0 ? (
          <EmptyState
            icon={<Users size={28} />}
            title="No survey responses"
            description="Survey responses submitted by agents will appear here."
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-white/5">
                  {['Voter', 'Top Issue', 'Will Vote', 'Agent', 'Recorded At'].map((h) => (
                    <th key={h} className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-surface-400">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {responses.map((r) => {
                  const answers = r.answers as any;
                  const willVote = answers?.willVote;
                  return (
                    <tr key={r.id} className="hover:bg-white/5 transition-colors">
                      <td className="px-4 py-3 text-sm text-white">
                        {r.voter?.name ?? r.voterId.slice(0, 8) + '…'}
                      </td>
                      <td className="px-4 py-3 text-sm text-surface-300">
                        {answers?.topIssue ?? '—'}
                      </td>
                      <td className="px-4 py-3">
                        {willVote === true || willVote === 'yes' ? (
                          <Badge variant="success">Yes</Badge>
                        ) : willVote === false || willVote === 'no' ? (
                          <Badge variant="error">No</Badge>
                        ) : willVote ? (
                          <Badge variant="default">{String(willVote)}</Badge>
                        ) : (
                          <span className="text-surface-500 text-sm">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-sm text-surface-400">{r.agent?.name ?? '—'}</td>
                      <td className="px-4 py-3 text-sm text-surface-500">{formatDateTime(r.recordedAt)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────

type Tab = 'agents' | 'tasks' | 'surveys';

export default function AgentsPage() {
  const [activeTab, setActiveTab] = useState<Tab>('agents');

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Field Agents"
        subtitle="Manage your ground-level campaign team, assign tasks, and review voter surveys"
        breadcrumbs={[{ label: 'Home', to: '/dashboard' }, { label: 'Agents' }]}
      />

      {/* Tabs */}
      <div className="flex gap-0 border-b border-white/10">
        {([
          ['agents',  'Agent List'],
          ['tasks',   'Task Assignment'],
          ['surveys', 'Survey Responses'],
        ] as [Tab, string][]).map(([tab, label]) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-5 py-2.5 text-sm font-medium border-b-2 transition-colors ${
              activeTab === tab
                ? 'border-primary-500 text-primary-400'
                : 'border-transparent text-surface-500 hover:text-surface-300'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {activeTab === 'agents'  && <AgentListTab />}
      {activeTab === 'tasks'   && <TasksTab />}
      {activeTab === 'surveys' && <SurveysTab />}
    </div>
  );
}
