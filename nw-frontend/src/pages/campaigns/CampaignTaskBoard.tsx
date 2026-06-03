import { useState } from 'react';
import { Plus, X, GripVertical, Trash2 } from 'lucide-react';
import {
  DndContext,
  DragEndEvent,
  closestCorners,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useSortable } from '@dnd-kit/sortable';
import { Button } from '@/components/ui/Button';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { TextArea } from '@/components/ui/TextArea';
import {
  useCampaignTasks,
  useCreateCampaignTask,
  useUpdateCampaignTask,
  useDeleteCampaignTask,
} from '@/hooks/useCampaigns';
import type { AgentTask, TaskStatus, TaskType } from '@/types';
import { formatDate } from '@/utils/format';

const COLUMNS: Record<TaskStatus, { label: string; color: 'default' | 'info' | 'warning' | 'success' | 'error' }> = {
  PENDING: { label: 'Pending', color: 'default' },
  IN_PROGRESS: { label: 'In Progress', color: 'info' },
  COMPLETED: { label: 'Completed', color: 'success' },
  OVERDUE: { label: 'Overdue', color: 'error' },
  CANCELLED: { label: 'Cancelled', color: 'default' },
};

const TASK_TYPES = [
  'DOOR_TO_DOOR',
  'VOTER_CONTACT',
  'BOOTH_DUTY',
  'MATERIAL_DISTRIBUTION',
  'SURVEY',
  'OTHER',
];

function TaskCard({ task, onEdit, onDelete }: { task: AgentTask; onEdit: (task: AgentTask) => void; onDelete: (id: string) => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: task.id,
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="bg-white dark:bg-surface-700 border border-surface-200 dark:border-surface-600 rounded-lg p-3 space-y-2 hover:shadow-md transition-shadow"
    >
      <div className="flex items-start gap-2">
        <div {...attributes} {...listeners} className="text-surface-400 hover:text-surface-600 mt-0.5">
          <GripVertical size={16} />
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="font-medium text-sm text-surface-800 dark:text-surface-100 truncate">
            {task.title}
          </h4>
          {task.boothNumber && (
            <p className="text-xs text-surface-500">Booth {task.boothNumber}</p>
          )}
        </div>
        <button
          onClick={() => onDelete(task.id)}
          className="text-surface-400 hover:text-error-600 flex-shrink-0"
        >
          <Trash2 size={14} />
        </button>
      </div>

      {task.description && (
        <p className="text-xs text-surface-600 dark:text-surface-400 line-clamp-2">
          {task.description}
        </p>
      )}

      {task.dueDate && (
        <p className="text-xs text-surface-500">
          Due: {formatDate(task.dueDate)}
        </p>
      )}

      <Badge variant="outline" size="sm">{task.type}</Badge>

      <button
        onClick={() => onEdit(task)}
        className="w-full mt-2 text-xs text-primary-600 hover:text-primary-700 font-medium"
      >
        Edit Task
      </button>
    </div>
  );
}

function TaskColumn({
  status,
  tasks,
  onAddTask,
  onEditTask,
  onDeleteTask,
}: {
  status: TaskStatus;
  tasks: AgentTask[];
  onAddTask: (status: TaskStatus) => void;
  onEditTask: (task: AgentTask) => void;
  onDeleteTask: (id: string) => void;
}) {
  const { setNodeRef } = useSortable({
    id: status,
    data: { type: 'Column' },
  });

  return (
    <div ref={setNodeRef} className="bg-surface-50 dark:bg-surface-900 rounded-brand border border-surface-200 dark:border-surface-700 p-4 flex flex-col min-h-96">
      <div className="mb-4">
        <h3 className="font-semibold text-surface-800 dark:text-surface-100">
          {COLUMNS[status].label}
        </h3>
        <p className="text-xs text-surface-500">{tasks.length} tasks</p>
      </div>

      <div className="flex-1 space-y-3 overflow-y-auto mb-4 pr-2">
        {tasks.length === 0 ? (
          <p className="text-xs text-surface-400 italic py-8 text-center">
            No tasks yet
          </p>
        ) : (
          <SortableContext items={tasks.map((t) => t.id)} strategy={verticalListSortingStrategy}>
            {tasks.map((task) => (
              <TaskCard
                key={task.id}
                task={task}
                onEdit={onEditTask}
                onDelete={onDeleteTask}
              />
            ))}
          </SortableContext>
        )}
      </div>

      <Button
        variant="outline"
        size="sm"
        onClick={() => onAddTask(status)}
        className="w-full"
      >
        <Plus size={14} /> Add Task
      </Button>
    </div>
  );
}

function TaskModal({
  isOpen,
  task,
  onClose,
  onSave,
  isSaving,
  defaultStatus,
}: {
  isOpen: boolean;
  task: Partial<AgentTask> | null;
  onClose: () => void;
  onSave: (data: any, status: TaskStatus) => Promise<void>;
  isSaving: boolean;
  defaultStatus?: TaskStatus;
}) {
  const [formData, setFormData] = useState<any>({
    type: task?.type || 'BOOTH_DUTY',
    title: task?.title || '',
    description: task?.description || '',
    boothNumber: task?.boothNumber || '',
    dueDate: task?.dueDate?.split('T')[0] || '',
    status: task?.status || defaultStatus || 'PENDING',
  });

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const status = formData.status;
    await onSave(formData, status);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="flex items-center justify-between">
          <h3 className="font-semibold">{task?.id ? 'Edit Task' : 'Add Task'}</h3>
          <button onClick={onClose} className="text-surface-400 hover:text-surface-600">
            <X size={20} />
          </button>
        </CardHeader>
        <CardBody>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Task Type</label>
              <Select
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
              >
                {TASK_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type.replace(/_/g, ' ')}
                  </option>
                ))}
              </Select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Title</label>
              <Input
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="Task title"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Status</label>
              <Select
                value={formData.status}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              >
                {Object.entries(COLUMNS).map(([status, config]) => (
                  <option key={status} value={status}>
                    {config.label}
                  </option>
                ))}
              </Select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Booth Number</label>
              <Input
                value={formData.boothNumber}
                onChange={(e) => setFormData({ ...formData, boothNumber: e.target.value })}
                placeholder="Booth number"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Due Date</label>
              <Input
                type="date"
                value={formData.dueDate}
                onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Description</label>
              <Textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Task description"
                rows={3}
              />
            </div>

            <div className="flex gap-2 pt-4">
              <Button variant="outline" onClick={onClose} disabled={isSaving}>
                Cancel
              </Button>
              <Button type="submit" loading={isSaving}>
                Save Task
              </Button>
            </div>
          </form>
        </CardBody>
      </Card>
    </div>
  );
}

export function CampaignTaskBoard({ campaignId }: { campaignId: string }) {
  const [showModal, setShowModal] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Partial<AgentTask> | null>(null);
  const [defaultStatusForNew, setDefaultStatusForNew] = useState<TaskStatus>('PENDING');

  const { data: tasksData } = useCampaignTasks(campaignId);
  const tasks = tasksData?.items || [];

  const { mutate: createTask, isPending: isCreating } = useCreateCampaignTask();
  const { mutate: updateTask, isPending: isUpdating } = useUpdateCampaignTask();
  const { mutate: deleteTask } = useDeleteCampaignTask();

  const sensors = useSensors(
    useSensor(PointerSensor, {
      distance: 8,
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (!over || active.id === over.id) return;

    const activeTask = tasks.find((t) => t.id === active.id);
    if (!activeTask) return;

    const newStatus = (over.id as TaskStatus) || activeTask.status;
    updateTask({
      campaignId,
      taskId: activeTask.id,
      data: { status: newStatus },
    });
  };

  const handleAddTask = (status: TaskStatus) => {
    setDefaultStatusForNew(status);
    setSelectedTask(null);
    setShowModal(true);
  };

  const handleEditTask = (task: AgentTask) => {
    setSelectedTask(task);
    setShowModal(true);
  };

  const handleSaveTask = async (data: any, status: TaskStatus) => {
    if (selectedTask?.id) {
      updateTask({
        campaignId,
        taskId: selectedTask.id,
        data: { ...data, status },
      });
    } else {
      createTask({
        campaignId,
        data: { ...data, status },
      });
    }
  };

  const handleDeleteTask = (taskId: string) => {
    if (confirm('Delete this task?')) {
      deleteTask({ campaignId, taskId });
    }
  };

  const tasksByStatus: Record<TaskStatus, AgentTask[]> = {
    PENDING: tasks.filter((t) => t.status === 'PENDING'),
    IN_PROGRESS: tasks.filter((t) => t.status === 'IN_PROGRESS'),
    COMPLETED: tasks.filter((t) => t.status === 'COMPLETED'),
    OVERDUE: tasks.filter((t) => t.status === 'OVERDUE'),
    CANCELLED: tasks.filter((t) => t.status === 'CANCELLED'),
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <h3 className="font-semibold text-lg">Task Board</h3>
        </CardHeader>
        <CardBody>
          <DndContext sensors={sensors} collisionDetection={closestCorners} onDragEnd={handleDragEnd}>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 overflow-x-auto pb-4">
              {Object.keys(COLUMNS).map((status) => (
                <TaskColumn
                  key={status}
                  status={status as TaskStatus}
                  tasks={tasksByStatus[status as TaskStatus]}
                  onAddTask={handleAddTask}
                  onEditTask={handleEditTask}
                  onDeleteTask={handleDeleteTask}
                />
              ))}
            </div>
          </DndContext>
        </CardBody>
      </Card>

      <TaskModal
        isOpen={showModal}
        task={selectedTask || null}
        onClose={() => {
          setShowModal(false);
          setSelectedTask(null);
        }}
        onSave={handleSaveTask}
        isSaving={isCreating || isUpdating}
        defaultStatus={defaultStatusForNew}
      />
    </div>
  );
}
