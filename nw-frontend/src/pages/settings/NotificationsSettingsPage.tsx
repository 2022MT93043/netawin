import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { PageHeader } from '@/components/common/PageHeader';
import { Card, CardBody, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { useQuery, useMutation } from '@tanstack/react-query';
import { apiClient, extractData } from '@/services/api';

type NotifType =
  | 'PUBLISH_SUCCESS'
  | 'PUBLISH_FAILED'
  | 'AI_CREDIT_LOW'
  | 'SUBSCRIPTION_EXPIRING'
  | 'AGENT_TASK_OVERDUE'
  | 'BOOTH_TURNOUT_ALERT'
  | 'IMPORT_COMPLETE'
  | 'IMPORT_FAILED'
  | 'SYSTEM';

const ALL_TYPES: { value: NotifType; label: string }[] = [
  { value: 'PUBLISH_SUCCESS', label: 'Publish success' },
  { value: 'PUBLISH_FAILED', label: 'Publish failed' },
  { value: 'AI_CREDIT_LOW', label: 'AI credit low' },
  { value: 'SUBSCRIPTION_EXPIRING', label: 'Subscription expiring' },
  { value: 'AGENT_TASK_OVERDUE', label: 'Agent task overdue' },
  { value: 'BOOTH_TURNOUT_ALERT', label: 'Booth turnout alert' },
  { value: 'IMPORT_COMPLETE', label: 'Import complete' },
  { value: 'IMPORT_FAILED', label: 'Import failed' },
  { value: 'SYSTEM', label: 'System messages' },
];

interface NotifPrefs {
  emailEnabled: boolean;
  emailTypes: NotifType[];
  pushEnabled: boolean;
  pushTypes: NotifType[];
  whatsappEnabled: boolean;
  whatsappTypes: NotifType[];
}

const DEFAULT_PREFS: NotifPrefs = {
  emailEnabled: true,
  emailTypes: ['PUBLISH_SUCCESS', 'PUBLISH_FAILED', 'AI_CREDIT_LOW'],
  pushEnabled: true,
  pushTypes: ['PUBLISH_SUCCESS', 'PUBLISH_FAILED'],
  whatsappEnabled: false,
  whatsappTypes: [],
};

function ToggleSwitch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${
        checked ? 'bg-primary-500' : 'bg-surface-600'
      }`}
    >
      <span
        className={`inline-block h-4 w-4 rounded-full bg-white shadow transition-transform ${
          checked ? 'translate-x-4' : 'translate-x-0.5'
        }`}
      />
    </button>
  );
}

function CheckboxGroup({
  enabled,
  selected,
  onChange,
}: {
  enabled: boolean;
  selected: NotifType[];
  onChange: (types: NotifType[]) => void;
}) {
  function toggle(type: NotifType) {
    if (selected.includes(type)) {
      onChange(selected.filter((t) => t !== type));
    } else {
      onChange([...selected, type]);
    }
  }

  return (
    <div className={`grid grid-cols-1 sm:grid-cols-2 gap-2 mt-3 ${!enabled ? 'opacity-40 pointer-events-none' : ''}`}>
      {ALL_TYPES.map((t) => (
        <label key={t.value} className="flex items-center gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={selected.includes(t.value)}
            onChange={() => toggle(t.value)}
            className="w-4 h-4 accent-primary-500"
          />
          <span className="text-sm text-surface-200">{t.label}</span>
        </label>
      ))}
    </div>
  );
}

export default function NotificationsSettingsPage() {
  const [prefs, setPrefs] = useState<NotifPrefs>(DEFAULT_PREFS);

  const { isLoading } = useQuery({
    queryKey: ['notifications', 'preferences'],
    queryFn: async () => {
      const res = await apiClient.get('/notifications/preferences');
      return extractData(res) as NotifPrefs;
    },
    onSuccess: (data: NotifPrefs) => setPrefs(data),
  } as any);

  const { mutate: save, isPending: saving } = useMutation({
    mutationFn: async (data: NotifPrefs) => {
      await apiClient.put('/notifications/preferences', data);
    },
    onSuccess: () => toast.success('Notification preferences saved'),
    onError: () => toast.error('Failed to save preferences'),
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="animate-spin text-primary-400" size={28} />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Notification Preferences"
        subtitle="Choose how and when you receive notifications."
        breadcrumbs={[
          { label: 'Settings', to: '/dashboard/settings' },
          { label: 'Notifications' },
        ]}
      />

      <div className="space-y-4">
        {/* Email */}
        <Card className="bg-[#1E2A3A] border-white/5">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-white">Email Notifications</h3>
                <p className="text-xs text-surface-400 mt-0.5">
                  Receive notifications via email
                </p>
              </div>
              <ToggleSwitch
                checked={prefs.emailEnabled}
                onChange={(v) => setPrefs((p) => ({ ...p, emailEnabled: v }))}
                label="Toggle email notifications"
              />
            </div>
          </CardHeader>
          <CardBody>
            <p className="text-xs text-surface-400 mb-1">Send email for:</p>
            <CheckboxGroup
              enabled={prefs.emailEnabled}
              selected={prefs.emailTypes}
              onChange={(types) => setPrefs((p) => ({ ...p, emailTypes: types }))}
            />
          </CardBody>
        </Card>

        {/* Push */}
        <Card className="bg-[#1E2A3A] border-white/5">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-white">Push Notifications</h3>
                <p className="text-xs text-surface-400 mt-0.5">
                  Browser and mobile push notifications
                </p>
              </div>
              <ToggleSwitch
                checked={prefs.pushEnabled}
                onChange={(v) => setPrefs((p) => ({ ...p, pushEnabled: v }))}
                label="Toggle push notifications"
              />
            </div>
          </CardHeader>
          <CardBody>
            <p className="text-xs text-surface-400 mb-1">Send push for:</p>
            <CheckboxGroup
              enabled={prefs.pushEnabled}
              selected={prefs.pushTypes as NotifType[]}
              onChange={(types) => setPrefs((p) => ({ ...p, pushTypes: types }))}
            />
          </CardBody>
        </Card>

        {/* WhatsApp */}
        <Card className="bg-[#1E2A3A] border-white/5">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-white">WhatsApp Notifications</h3>
                <p className="text-xs text-surface-400 mt-0.5">
                  Receive alerts via WhatsApp
                </p>
              </div>
              <ToggleSwitch
                checked={prefs.whatsappEnabled}
                onChange={(v) => setPrefs((p) => ({ ...p, whatsappEnabled: v }))}
                label="Toggle WhatsApp notifications"
              />
            </div>
          </CardHeader>
          <CardBody>
            <p className="text-xs text-surface-400 mb-1">Send WhatsApp for:</p>
            <CheckboxGroup
              enabled={prefs.whatsappEnabled}
              selected={prefs.whatsappTypes as NotifType[]}
              onChange={(types) => setPrefs((p) => ({ ...p, whatsappTypes: types }))}
            />
          </CardBody>
        </Card>
      </div>

      <div className="flex justify-end">
        <Button onClick={() => save(prefs)} loading={saving}>
          Save Preferences
        </Button>
      </div>
    </div>
  );
}
