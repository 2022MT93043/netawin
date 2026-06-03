import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Plus, X, Edit, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card, CardBody, CardHeader } from '@/components/ui';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { TextArea } from '@/components/ui/TextArea';
import {
  useCampaignEvents,
  useCreateCampaignEvent,
  useUpdateCampaignEvent,
  useDeleteCampaignEvent,
} from '@/hooks/useCampaigns';
import type { CalendarEvent, CalendarEventType } from '@/types';
import { formatDate } from '@/utils/format';

const EVENT_COLORS: Record<CalendarEventType, { bg: string; text: string; badge: 'error' | 'warning' | 'info' | 'success' | 'default' }> = {
  RALLY: { bg: 'bg-error-50', text: 'text-error-600', badge: 'error' },
  DOOR_TO_DOOR: { bg: 'bg-blue-50', text: 'text-blue-600', badge: 'info' },
  MILESTONE: { bg: 'bg-purple-50', text: 'text-purple-600', badge: 'warning' },
  SILENT_PERIOD: { bg: 'bg-slate-100', text: 'text-slate-600', badge: 'default' },
  POLLING_DAY: { bg: 'bg-amber-50', text: 'text-amber-700', badge: 'warning' },
  TASK: { bg: 'bg-primary-50', text: 'text-primary-600', badge: 'info' },
};

function DaysOfWeek() {
  const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  return (
    <div className="grid grid-cols-7 gap-px mb-px">
      {days.map((day) => (
        <div
          key={day}
          className="text-center py-2 font-semibold text-xs text-surface-500 uppercase"
        >
          {day}
        </div>
      ))}
    </div>
  );
}

function CalendarDay({
  day,
  isCurrentMonth,
  events,
  onAddEvent,
  onEditEvent,
  onDeleteEvent,
}: {
  day: number | null;
  isCurrentMonth: boolean;
  events: CalendarEvent[];
  onAddEvent: (date: string) => void;
  onEditEvent: (event: CalendarEvent) => void;
  onDeleteEvent: (eventId: string) => void;
}) {
  if (day === null) {
    return <div className="bg-surface-50 dark:bg-surface-900 min-h-32" />;
  }

  const dateStr = `${day}`.padStart(2, '0');
  const textColor = isCurrentMonth ? 'text-surface-800 dark:text-surface-100' : 'text-surface-400';

  return (
    <div
      className={`border border-surface-200 dark:border-surface-700 min-h-32 p-2 ${
        isCurrentMonth ? 'bg-white dark:bg-surface-800' : 'bg-surface-50 dark:bg-surface-900'
      }`}
    >
      <div className={`text-sm font-medium ${textColor} mb-1`}>{day}</div>
      <div className="space-y-1">
        {events.map((event) => (
          <div
            key={event.id}
            className={`text-xs p-1 rounded cursor-pointer group relative ${EVENT_COLORS[event.type].bg} ${EVENT_COLORS[event.type].text}`}
          >
            <div className="truncate">{event.title}</div>
            <div className="opacity-0 group-hover:opacity-100 absolute right-1 top-1 flex gap-1 z-10">
              <button
                className="p-0.5 hover:bg-surface-200 rounded"
                onClick={(e) => {
                  e.stopPropagation();
                  onEditEvent(event);
                }}
              >
                <Edit size={12} />
              </button>
              <button
                className="p-0.5 hover:bg-error-200 rounded"
                onClick={(e) => {
                  e.stopPropagation();
                  onDeleteEvent(event.id);
                }}
              >
                <Trash2 size={12} />
              </button>
            </div>
          </div>
        ))}
      </div>
      {isCurrentMonth && (
        <button
          onClick={() => onAddEvent(dateStr)}
          className="text-xs text-primary-500 hover:text-primary-600 mt-2 w-full text-left"
        >
          + Add event
        </button>
      )}
    </div>
  );
}

function EventModal({
  isOpen,
  event,
  onClose,
  onSave,
  isSaving,
}: {
  isOpen: boolean;
  event: Partial<CalendarEvent> | null;
  onClose: () => void;
  onSave: (data: any) => Promise<void>;
  isSaving: boolean;
}) {
  const initialDate = event?.date ? new Date(event.date) : null;
  const [formData, setFormData] = useState<any>({
    type: event?.type || 'RALLY',
    title: event?.title || '',
    description: event?.description || '',
    date: initialDate ? initialDate.toISOString().slice(0, 10) : '',
    time: initialDate ? initialDate.toISOString().slice(11, 16) : '09:00',
    venue: event?.venue || '',
    crowdEstimate: event?.crowdEstimate || '',
  });

  useEffect(() => {
    if (!event) return;
    const eventDate = event.date ? new Date(event.date) : null;
    setFormData({
      type: event.type || 'RALLY',
      title: event.title || '',
      description: event.description || '',
      date: eventDate ? eventDate.toISOString().slice(0, 10) : '',
      time: eventDate ? eventDate.toISOString().slice(11, 16) : '09:00',
      venue: event.venue || '',
      crowdEstimate: event.crowdEstimate || '',
    });
  }, [event]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSave(formData);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="flex items-center justify-between">
          <h3 className="font-semibold">{event?.id ? 'Edit Event' : 'Add Event'}</h3>
          <button onClick={onClose} className="text-surface-400 hover:text-surface-600">
            <X size={20} />
          </button>
        </CardHeader>
        <CardBody>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Event Type</label>
              <Select
                value={formData.type}
                onChange={(e) => setFormData({ ...formData, type: e.target.value })}
              >
                <option value="RALLY">Rally</option>
                <option value="DOOR_TO_DOOR">Door-to-Door</option>
                <option value="MILESTONE">Milestone</option>
                <option value="TASK">Task</option>
                <option value="SILENT_PERIOD">Silent Period</option>
                <option value="POLLING_DAY">Polling Day</option>
              </Select>
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Title</label>
              <Input
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="Event title"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Date</label>
              <Input
                type="date"
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Time</label>
              <Input
                type="time"
                value={formData.time}
                onChange={(e) => setFormData({ ...formData, time: e.target.value })}
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Venue</label>
              <Input
                value={formData.venue}
                onChange={(e) => setFormData({ ...formData, venue: e.target.value })}
                placeholder="Venue location"
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-1">Description</label>
              <Textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="Event description"
                rows={3}
              />
            </div>

            <div className="flex gap-2 pt-4">
              <Button variant="outline" onClick={onClose} disabled={isSaving}>
                Cancel
              </Button>
              <Button type="submit" loading={isSaving}>
                Save Event
              </Button>
            </div>
          </form>
        </CardBody>
      </Card>
    </div>
  );
}

export function CampaignCalendar({ campaignId }: { campaignId: string }) {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [showModal, setShowModal] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<Partial<CalendarEvent> | null>(null);
  const [selectedDateForNewEvent, setSelectedDateForNewEvent] = useState<string | null>(null);

  const { data: events = [] } = useCampaignEvents(
    campaignId,
    currentDate.getMonth() + 1,
    currentDate.getFullYear()
  );
  const { mutate: createEvent, isPending: isCreating } = useCreateCampaignEvent();
  const { mutate: updateEvent, isPending: isUpdating } = useUpdateCampaignEvent();
  const { mutate: deleteEvent } = useDeleteCampaignEvent();

  const month = currentDate.getMonth();
  const year = currentDate.getFullYear();
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const daysInMonth = lastDay.getDate();
  const startingDayOfWeek = firstDay.getDay();

  const days = [];
  for (let i = 0; i < startingDayOfWeek; i++) {
    days.push(null);
  }
  for (let i = 1; i <= daysInMonth; i++) {
    days.push(i);
  }

  const handlePrevMonth = () => {
    setCurrentDate(new Date(year, month - 1));
  };

  const handleNextMonth = () => {
    setCurrentDate(new Date(year, month + 1));
  };

  const handleAddEvent = (day: string) => {
    setSelectedDateForNewEvent(day);
    setSelectedEvent(null);
    setShowModal(true);
  };

  const handleEditEvent = (event: CalendarEvent) => {
    setSelectedEvent(event);
    setSelectedDateForNewEvent(null);
    setShowModal(true);
  };

  const handleSaveEvent = async (data: any) => {
    const day = selectedDateForNewEvent || selectedEvent?.date?.split('-')[2];
    const date = data.date || `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    const dateTime = `${date}T${data.time || '09:00'}:00`;

    if (selectedEvent?.id) {
      updateEvent({
        campaignId,
        eventId: selectedEvent.id,
        data: { ...data, date: dateTime },
      });
    } else {
      createEvent({
        campaignId,
        data: { ...data, date: dateTime },
      });
    }
  };

  const handleDeleteEvent = (eventId: string) => {
    if (confirm('Delete this event?')) {
      deleteEvent({ campaignId, eventId });
    }
  };

  const monthName = currentDate.toLocaleString('default', { month: 'long' });

  const getEventsForDay = (day: number) => {
    const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
    return events.filter((e) => e.date.startsWith(dateStr));
  };

  return (
    <div className="space-y-4">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <h3 className="font-semibold text-lg">
              {monthName} {year}
            </h3>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={handlePrevMonth}>
                <ChevronLeft size={16} />
              </Button>
              <Button variant="outline" size="sm" onClick={handleNextMonth}>
                <ChevronRight size={16} />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardBody>
          <div className="bg-white dark:bg-surface-800 rounded-brand overflow-hidden border border-surface-200 dark:border-surface-700">
            <DaysOfWeek />
            <div className="grid grid-cols-7 gap-px bg-surface-200 dark:bg-surface-700">
              {days.map((day, idx) => (
                <CalendarDay
                  key={idx}
                  day={day}
                  isCurrentMonth={day !== null}
                  events={day ? getEventsForDay(day) : []}
                  onAddEvent={handleAddEvent}
                  onEditEvent={handleEditEvent}
                  onDeleteEvent={handleDeleteEvent}
                />
              ))}
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            {Object.entries(EVENT_COLORS).map(([type, colors]) => (
              <div key={type} className="flex items-center gap-2">
                <div className={`w-3 h-3 rounded ${colors.bg}`} />
                <span className="text-sm text-surface-600 dark:text-surface-400">
                  {type.replace(/_/g, ' ')}
                </span>
              </div>
            ))}
          </div>
        </CardBody>
      </Card>

      <EventModal
        isOpen={showModal}
        event={selectedEvent || null}
        onClose={() => {
          setShowModal(false);
          setSelectedEvent(null);
          setSelectedDateForNewEvent(null);
        }}
        onSave={handleSaveEvent}
        isSaving={isCreating || isUpdating}
      />
    </div>
  );
}
