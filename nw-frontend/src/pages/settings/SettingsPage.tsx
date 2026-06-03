import { useState, useRef, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  User, Bell, Shield, Globe, Users, Mail, Trash2,
  Wifi, WifiOff, Monitor, Smartphone, Tablet, X,
  QrCode, KeyRound, Plus,
} from 'lucide-react';
import { toast } from 'sonner';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { PageHeader } from '@/components/common/PageHeader';
import { Card, CardBody, CardHeader } from '@/components/ui';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { TextArea } from '@/components/ui/TextArea';
import { Select } from '@/components/ui/Select';
import { Modal } from '@/components/ui/Modal';
import { Alert } from '@/components/ui/Alert';
import { Badge } from '@/components/ui/Badge';
import { TableSkeleton } from '@/components/ui/Skeleton';
import { useAuthStore } from '@/store';
import {
  useChangePassword,
  useTeam,
  useInviteMember,
  useRemoveMember,
  useUpdateMemberRole,
  useTenantProfile,
  useUpdateTenantProfile,
  useNotifPrefs,
  useSaveNotifPrefs,
  useSessions,
  useRevokeSession,
  useSetupMfa,
  useVerifyMfa,
  useDisableMfa,
} from '@/hooks/useSettings';
import { useChannelConnections, useDisconnectChannel } from '@/hooks/usePublishing';
import { mediaService } from '@/services/media.service';
import { useServerErrors, INDIAN_PHONE_REGEX, PHONE_MESSAGE } from '@/lib/formUtils';
import { keys } from '@/lib/queryKeys';
import { getInitials, formatDateTime } from '@/utils/format';
import type { PublishChannel, UserRole } from '@/types';

// ── Schemas ───────────────────────────────────────────────────────────────────

const profileSchema = z.object({
  fullName: z.string().min(2).max(80),
  phone: z.string().regex(INDIAN_PHONE_REGEX, PHONE_MESSAGE).optional().or(z.literal('')),
  bio: z.string().max(1000).optional().or(z.literal('')),
  slogan: z.string().max(120).optional().or(z.literal('')),
});
type ProfileForm = z.infer<typeof profileSchema>;

const passwordSchema = z
  .object({
    currentPassword: z.string().min(8),
    newPassword: z.string().min(8),
    confirmPassword: z.string(),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });
type PasswordForm = z.infer<typeof passwordSchema>;

const inviteSchema = z.object({
  fullName: z.string().min(2, 'Name required'),
  email: z.string().email('Invalid email').optional().or(z.literal('')),
  phone: z.string().regex(INDIAN_PHONE_REGEX, PHONE_MESSAGE).optional().or(z.literal('')),
  role: z.enum(['CAMPAIGN_MANAGER', 'FIELD_AGENT', 'VIEWER']),
}).refine((form) => Boolean(form.email || form.phone), {
  message: 'Provide either email or phone',
  path: ['email'],
});
type InviteForm = z.infer<typeof inviteSchema>;

// ── Constants ─────────────────────────────────────────────────────────────────

type TabId = 'profile' | 'team' | 'notifications' | 'social' | 'security';

const TABS: { id: TabId; label: string; icon: typeof User }[] = [
  { id: 'profile',       label: 'Profile',      icon: User },
  { id: 'team',          label: 'Team',          icon: Users },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'social',        label: 'Social',        icon: Globe },
  { id: 'security',      label: 'Security',      icon: Shield },
];

const ROLE_OPTIONS = [
  { value: 'CAMPAIGN_MANAGER', label: 'Campaign Manager' },
  { value: 'FIELD_AGENT', label: 'Field Agent' },
  { value: 'VIEWER', label: 'Viewer (read-only)' },
];

const SOCIAL_CHANNELS: PublishChannel[] = [
  'FACEBOOK', 'INSTAGRAM', 'YOUTUBE', 'WHATSAPP', 'TWITTER', 'LINKEDIN', 'TELEGRAM',
];

// ── Helper components ─────────────────────────────────────────────────────────

function TabButton({
  label, icon: Icon, active, onClick,
}: { id: TabId; label: string; icon: typeof User; active: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 w-full px-3 py-2.5 rounded-lg text-sm font-medium transition-colors text-left ${
        active
          ? 'bg-primary-900/30 text-primary-400'
          : 'text-surface-400 hover:bg-white/5 hover:text-surface-200'
      }`}
    >
      <Icon size={15} />
      {label}
    </button>
  );
}

function ToggleRow({
  label, description, checked, onChange,
}: { label: string; description?: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="flex items-center justify-between gap-4">
      <div>
        <p className="text-sm font-medium text-surface-100">{label}</p>
        {description && <p className="text-xs text-surface-500 mt-0.5">{description}</p>}
      </div>
      <button
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-5 w-9 flex-shrink-0 items-center rounded-full transition-colors ${
          checked ? 'bg-primary-500' : 'bg-surface-600'
        }`}
      >
        <span
          className={`inline-block h-4 w-4 rounded-full bg-white shadow transition-transform ${
            checked ? 'translate-x-4' : 'translate-x-0.5'
          }`}
        />
      </button>
    </div>
  );
}

// ── Invite Member Modal ───────────────────────────────────────────────────────

function InviteMemberModal({ onClose }: { onClose: () => void }) {
  const { mutate, isPending } = useInviteMember();
  const {
    register, handleSubmit, setError,
    formState: { errors },
  } = useForm<InviteForm>({
    resolver: zodResolver(inviteSchema),
    defaultValues: { role: 'FIELD_AGENT' },
  });
  const handleServerError = useServerErrors(setError);

  function onSubmit(data: InviteForm) {
    mutate(
      {
        name: data.fullName,
        email: data.email || undefined,
        mobile: data.phone || undefined,
        role: data.role,
      },
      { onSuccess: onClose, onError: handleServerError },
    );
  }

  return (
    <Modal
      open onClose={onClose} title="Invite Team Member" size="sm"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button form="invite-form" loading={isPending} type="submit">Send Invite</Button>
        </>
      }
    >
      <form id="invite-form" onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        {errors.root && <Alert variant="error" title={errors.root.message} />}
        <Input label="Full Name" required placeholder="Rajesh Kumar"
          error={errors.fullName?.message} {...register('fullName')} />
        <Input label="Email" type="email" placeholder="colleague@party.org"
          error={errors.email?.message} {...register('email')} />
        <Input label="Phone (alternative)" type="tel" placeholder="+919876543210"
          error={errors.phone?.message} hint="Email or Phone required"
          {...register('phone')} />
        <Select label="Role" required options={ROLE_OPTIONS}
          error={errors.role?.message} {...register('role')} />
      </form>
    </Modal>
  );
}

// ── Profile Tab ───────────────────────────────────────────────────────────────

function ProfileTab() {
  const { user } = useAuthStore();
  const { data: tenantProfile, isLoading: loadingTenant } = useTenantProfile();
  const { mutate: updateTenant, isPending: savingTenant } = useUpdateTenantProfile();
  const photoInputRef = useRef<HTMLInputElement>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const {
    register, handleSubmit, setError, reset,
    formState: { errors, isDirty },
  } = useForm<ProfileForm>({
    resolver: zodResolver(profileSchema),
    defaultValues: { fullName: '', phone: user?.phone ?? '', bio: '', slogan: '' },
  });
  const handleServerError = useServerErrors(setError);

  useEffect(() => {
    if (!tenantProfile) return;
    reset({
      fullName: tenantProfile.name ?? '',
      phone: user?.phone ?? '',
      bio: tenantProfile.bio ?? '',
      slogan: tenantProfile.manifesto ?? '',
    });
  }, [tenantProfile, user?.phone, reset]);

  // Brand kit local state mirrors tenant profile
  const [primaryColor, setPrimaryColor] = useState(tenantProfile?.primaryColor ?? '#6366f1');
  const [secondaryColor, setSecondaryColor] = useState(tenantProfile?.secondaryColor ?? '#22c55e');

  useEffect(() => {
    if (!tenantProfile) return;
    setPrimaryColor(tenantProfile.primaryColor ?? '#6366f1');
    setSecondaryColor(tenantProfile.secondaryColor ?? '#22c55e');
  }, [tenantProfile]);

  async function handlePhotoUpload(file: File, field: 'photoUrl') {
    try {
      setUploading(true);
      const { url } = await mediaService.uploadFile(file);
      updateTenant({ [field]: url });
    } finally {
      setUploading(false);
    }
  }

  function onProfileSave(data: ProfileForm) {
    updateTenant(
      {
        name: data.fullName,
        bio: data.bio || undefined,
        manifesto: data.slogan || undefined,
      },
      { onError: handleServerError },
    );
  }

  function onBrandSave() {
    updateTenant({ primaryColor, secondaryColor });
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <h2 className="font-semibold text-white">Profile Information</h2>
        </CardHeader>
        <CardBody>
          <div className="flex items-center gap-4 mb-6">
            <div
              className="flex h-16 w-16 flex-shrink-0 items-center justify-center rounded-full bg-primary-600 text-white text-xl font-bold cursor-pointer"
              onClick={() => photoInputRef.current?.click()}
              title="Click to change photo"
            >
              {tenantProfile?.photoUrl ? (
                <img src={tenantProfile.photoUrl} alt="Campaign" className="h-full w-full rounded-full object-cover" />
              ) : (
                tenantProfile ? getInitials(tenantProfile.name || '') : '?'
              )}
            </div>
            <div>
              <p className="font-semibold text-white">{tenantProfile?.name ?? user?.fullName}</p>
              <p className="text-sm text-surface-400">{user?.email}</p>
              <button
                className="text-xs text-primary-400 mt-1 hover:underline"
                onClick={() => photoInputRef.current?.click()}
              >
                {uploading ? 'Uploading…' : 'Change photo'}
              </button>
            </div>
            <input
              ref={photoInputRef} type="file" accept="image/*" className="hidden"
              onChange={(e) => { const f = e.target.files?.[0]; if (f) handlePhotoUpload(f, 'photoUrl'); }}
            />
          </div>

          <form onSubmit={handleSubmit(onProfileSave)} className="space-y-4" noValidate>
            {errors.root && <Alert variant="error" title={errors.root.message} />}
            <Input label="Campaign Name" required autoComplete="name"
              error={errors.fullName?.message} {...register('fullName')} />
            <Input label="Phone" type="tel" autoComplete="tel" placeholder="+91XXXXXXXXXX"
              hint="Managed by your account, read-only" disabled {...register('phone')} />
            <TextArea label="Campaign Bio" placeholder="Describe the campaign mission"
              error={errors.bio?.message} {...register('bio')} />
            <Input label="Slogan" placeholder="Enter a short campaign slogan"
              error={errors.slogan?.message} {...register('slogan')} />
            <div className="flex justify-end">
              <Button type="submit" loading={savingTenant} disabled={!isDirty}>
                Save Profile
              </Button>
            </div>
          </form>
        </CardBody>
      </Card>

      <Card>
        <CardHeader>
          <h2 className="font-semibold text-white">Brand Kit</h2>
        </CardHeader>
        <CardBody className="space-y-5">
          {loadingTenant ? (
            <TableSkeleton rows={2} />
          ) : (
            <>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-surface-300">Primary Color</label>
                  <div className="flex items-center gap-3">
                    <input type="color" value={primaryColor} onChange={(e) => setPrimaryColor(e.target.value)}
                      className="h-9 w-16 cursor-pointer rounded border border-white/10 bg-transparent p-0.5" />
                    <code className="text-xs text-surface-400">{primaryColor}</code>
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-surface-300">Secondary Color</label>
                  <div className="flex items-center gap-3">
                    <input type="color" value={secondaryColor} onChange={(e) => setSecondaryColor(e.target.value)}
                      className="h-9 w-16 cursor-pointer rounded border border-white/10 bg-transparent p-0.5" />
                    <code className="text-xs text-surface-400">{secondaryColor}</code>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-medium text-surface-300">Campaign Logo</label>
                <div
                  className="flex items-center gap-4 p-4 border-2 border-dashed border-white/10 rounded-lg cursor-pointer hover:border-primary-500/40 transition-colors"
                  onClick={() => logoInputRef.current?.click()}
                >
                  {tenantProfile?.photoUrl ? (
                    <img src={tenantProfile.photoUrl} alt="logo" className="h-12 w-12 object-contain rounded" />
                  ) : (
                    <div className="h-12 w-12 flex items-center justify-center bg-white/5 rounded">
                      <Plus size={20} className="text-surface-500" />
                    </div>
                  )}
                  <div>
                    <p className="text-sm text-surface-300">Click to upload logo</p>
                    <p className="text-xs text-surface-500">PNG or SVG, up to 2 MB</p>
                  </div>
                </div>
                <input
                  ref={logoInputRef} type="file" accept="image/*" className="hidden"
                  onChange={(e) => { const f = e.target.files?.[0]; if (f) handlePhotoUpload(f, 'photoUrl'); }}
                />
              </div>

              <div className="flex justify-end pt-2 border-t border-white/5">
                <Button onClick={onBrandSave} loading={savingTenant}>
                  Save Brand Kit
                </Button>
              </div>
            </>
          )}
        </CardBody>
      </Card>
    </div>
  );
}

// ── Team Tab ──────────────────────────────────────────────────────────────────

// ── Team Tab ──────────────────────────────────────────────────────────────────

function TeamTab() {
  const { user } = useAuthStore();
  const [showInvite, setShowInvite] = useState(false);
  const { data: teamMembers = [], isLoading } = useTeam();
  const { mutate: removeMember, isPending: removing } = useRemoveMember();
  const { mutate: updateMemberRole } = useUpdateMemberRole();

  return (
    <Card>
      <CardHeader className="flex items-center justify-between">
        <h2 className="font-semibold text-white">Team Members</h2>
        <Button size="sm" onClick={() => setShowInvite(true)}>
          <Mail size={14} className="mr-1" /> Invite
        </Button>
      </CardHeader>
      <CardBody>
        {isLoading ? (
          <TableSkeleton rows={4} />
        ) : teamMembers.length === 0 ? (
          <div className="py-8 text-center text-surface-500 text-sm">
            No team members yet.{' '}
            <button className="text-primary-400 hover:underline" onClick={() => setShowInvite(true)}>
              Invite someone!
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="border-b border-white/5">
                  {['Member', 'Role', 'Status', ''].map((h) => (
                    <th key={h} className="px-4 py-3 text-xs font-semibold uppercase tracking-wide text-surface-400">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {teamMembers.map((m: any) => (
                  <tr key={m.id} className="hover:bg-white/5 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-primary-900/40 text-primary-300 font-semibold text-sm">
                          {getInitials(m.fullName)}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-white">{m.fullName}</p>
                          <p className="text-xs text-surface-400">{m.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <Select
                        value={m.role}
                        options={ROLE_OPTIONS}
                        onChange={(event) => updateMemberRole({ userId: m.id, role: event.target.value as UserRole })}
                        disabled={m.id === user?.id}
                        className="max-w-[200px]"
                      />
                    </td>
                    <td className="px-4 py-3">
                      {m.isActive ? (
                        <Badge variant="success">Active</Badge>
                      ) : (
                        <Badge variant="default">Inactive</Badge>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">
                      {m.id !== user?.id && (
                        <Button
                          variant="ghost" size="sm"
                          className="text-error-400 hover:text-error-300"
                          loading={removing}
                          onClick={() => {
                            if (confirm(`Remove ${m.fullName} from the team?`)) removeMember(m.id);
                          }}
                        >
                          <Trash2 size={13} />
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </CardBody>
      {showInvite && <InviteMemberModal onClose={() => setShowInvite(false)} />}
    </Card>
  );
}

// ── Notifications Tab ─────────────────────────────────────────────────────────

const NOTIF_DEFAULTS = {
  emailDigest: true, campaignAlerts: true, agentUpdates: false,
  publishingDone: true, whatsappAlerts: false, pushEnabled: false,
};

function NotificationsTab() {
  const { data: savedPrefs, isLoading } = useNotifPrefs();
  const { mutate: save, isPending: saving } = useSaveNotifPrefs();
  const [prefs, setPrefs] = useState({ ...NOTIF_DEFAULTS });

  // Sync loaded preferences into local state once
  const [synced, setSynced] = useState(false);
  if (savedPrefs && !synced) {
    setPrefs({ ...NOTIF_DEFAULTS, ...savedPrefs });
    setSynced(true);
  }

  const toggle = (key: keyof typeof prefs) => (v: boolean) =>
    setPrefs((p) => ({ ...p, [key]: v }));

  return (
    <Card>
      <CardHeader><h2 className="font-semibold text-white">Notification Preferences</h2></CardHeader>
      <CardBody className="space-y-6">
        {isLoading ? <TableSkeleton rows={4} /> : (
          <>
            <div className="space-y-4">
              <p className="text-xs uppercase font-semibold text-surface-500 tracking-wide">Email</p>
              <ToggleRow label="Daily Digest" description="Daily summary of campaign activity"
                checked={prefs.emailDigest} onChange={toggle('emailDigest')} />
              <ToggleRow label="Campaign Alerts" description="Status changes and milestones"
                checked={prefs.campaignAlerts} onChange={toggle('campaignAlerts')} />
            </div>
            <div className="border-t border-white/5 pt-4 space-y-4">
              <p className="text-xs uppercase font-semibold text-surface-500 tracking-wide">Push Notifications</p>
              <ToggleRow label="Push Notifications" description="Browser/device push alerts"
                checked={prefs.pushEnabled} onChange={toggle('pushEnabled')} />
              <ToggleRow label="Agent Activity" description="When agents complete tasks or check in"
                checked={prefs.agentUpdates} onChange={toggle('agentUpdates')} />
              <ToggleRow label="Publishing Done" description="When a scheduled post is published"
                checked={prefs.publishingDone} onChange={toggle('publishingDone')} />
            </div>
            <div className="border-t border-white/5 pt-4 space-y-4">
              <p className="text-xs uppercase font-semibold text-surface-500 tracking-wide">WhatsApp</p>
              <ToggleRow label="WhatsApp Alerts" description="Receive important alerts via WhatsApp"
                checked={prefs.whatsappAlerts} onChange={toggle('whatsappAlerts')} />
            </div>
            <div className="flex justify-end pt-2 border-t border-white/5">
              <Button onClick={() => save(prefs)} loading={saving}>
                Save Preferences
              </Button>
            </div>
          </>
        )}
      </CardBody>
    </Card>
  );
}

// ── Social Connections Tab ────────────────────────────────────────────────────

const CHANNEL_COLORS: Record<string, string> = {
  FACEBOOK: 'bg-blue-600', INSTAGRAM: 'bg-pink-600', YOUTUBE: 'bg-red-600',
  WHATSAPP: 'bg-green-600', TWITTER: 'bg-sky-500', LINKEDIN: 'bg-blue-800',
  TELEGRAM: 'bg-cyan-600',
};

const CHANNEL_META: Partial<Record<PublishChannel, { label: string; oauthPath: string }>> = {
  FACEBOOK: { label: 'Facebook', oauthPath: '/publishing/oauth/facebook' },
  INSTAGRAM: { label: 'Instagram', oauthPath: '/publishing/oauth/instagram' },
  YOUTUBE: { label: 'YouTube', oauthPath: '/publishing/oauth/youtube' },
  WHATSAPP: { label: 'WhatsApp', oauthPath: '/publishing/oauth/whatsapp' },
  TWITTER: { label: 'Twitter', oauthPath: '/publishing/oauth/twitter' },
  LINKEDIN: { label: 'LinkedIn', oauthPath: '/publishing/oauth/linkedin' },
  TELEGRAM: { label: 'Telegram', oauthPath: '/publishing/oauth/telegram' },
};

function openOAuthPopup(path: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const baseUrl = import.meta.env.VITE_API_BASE_URL ?? '/api/v1';
    const callbackUrl = `${window.location.origin}/oauth-callback`;
    const url = `${baseUrl}${path}?callbackUrl=${encodeURIComponent(callbackUrl)}`;
    const popup = window.open(url, 'oauth', 'width=600,height=700,scrollbars=yes');

    if (!popup) {
      reject(new Error('Popup blocked'));
      return;
    }

    const listener = (e: MessageEvent) => {
      if (e.origin !== window.location.origin) return;
      if (e.data?.type === 'oauth_complete') {
        window.removeEventListener('message', listener);
        resolve();
      }
    };

    window.addEventListener('message', listener);

    const timer = setInterval(() => {
      if (popup.closed) {
        clearInterval(timer);
        window.removeEventListener('message', listener);
        resolve();
      }
    }, 500);
  });
}

function SocialTab() {
  const queryClient = useQueryClient();
  const { data: connections = [], isLoading } = useChannelConnections();
  const { mutate: disconnect, isPending: disconnecting } = useDisconnectChannel();
  const { mutateAsync: connect, isPending: connecting } = useMutation({
    mutationFn: async (channel: PublishChannel) => {
      const meta = CHANNEL_META[channel];
      if (!meta) throw new Error('Unsupported channel');
      await openOAuthPopup(meta.oauthPath);
      await queryClient.invalidateQueries({ queryKey: keys.publishing.channels() });
    },
    onError: () => {
      toast.error('Failed to connect channel');
    },
  });

  const connectionMap = new Map(connections.map((c) => [c.channel, c]));

  return (
    <div className="space-y-4">
      <p className="text-sm text-surface-400">
        Connect your social accounts to enable publishing from the Publishing dashboard.
      </p>
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-24 bg-[#1E2A3A] rounded-xl animate-pulse" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {SOCIAL_CHANNELS.map((ch) => {
            const conn = connectionMap.get(ch);
            const connected = conn?.connected ?? false;
            const color = CHANNEL_COLORS[ch] ?? 'bg-surface-600';
            const meta = CHANNEL_META[ch]!;
            return (
              <div key={ch} className="bg-[#1E2A3A] border border-white/5 rounded-xl p-4 flex items-center gap-4">
                <div className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full ${color}`}>
                  {connected ? <Wifi size={16} className="text-white" /> : <WifiOff size={16} className="text-white/60" />}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-white">{meta.label}</p>
                  {conn?.accountName && (
                    <p className="text-xs text-surface-400 truncate">{conn.accountName}</p>
                  )}
                  {connected ? (
                    <Badge variant="success" className="text-xs mt-1">Connected</Badge>
                  ) : (
                    <Badge variant="default" className="text-xs mt-1">Not connected</Badge>
                  )}
                </div>
                {connected ? (
                  <Button
                    variant="outline" size="sm"
                    className="text-error-400 border-error-500/30 hover:bg-error-500/10 flex-shrink-0"
                    onClick={() => {
                      if (confirm(`Disconnect ${meta.label}?`)) disconnect(ch);
                    }}
                    loading={disconnecting}
                  >
                    Disconnect
                  </Button>
                ) : (
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-shrink-0"
                    onClick={() => connect(ch)}
                    loading={connecting}
                  >
                    Connect
                  </Button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ── Security Tab ──────────────────────────────────────────────────────────────

function SecurityTab() {
  const [showMfaSetup, setShowMfaSetup] = useState(false);
  const [qrData, setQrData] = useState<{ qrCodeUrl: string; secret: string } | null>(null);
  const [totpCode, setTotpCode] = useState('');
  const [disablePassword, setDisablePassword] = useState('');

  const { data: sessions = [], isLoading: loadingSessions } = useSessions();
  const { mutate: revokeSession } = useRevokeSession();
  const { mutate: setupMfa, isPending: settingUp } = useSetupMfa();
  const { mutate: verifyMfa, isPending: verifying } = useVerifyMfa();
  const { mutate: disableMfa, isPending: disabling } = useDisableMfa();
  const { mutate: changePassword, isPending: changingPassword } = useChangePassword();

  const {
    register, handleSubmit, reset,
    formState: { errors },
  } = useForm<PasswordForm>({ resolver: zodResolver(passwordSchema) });

  function onPasswordChange(data: PasswordForm) {
    changePassword({ currentPassword: data.currentPassword, newPassword: data.newPassword }, {
      onSuccess: () => reset(),
    });
  }

  function handleSetupMfa() {
    setupMfa(undefined, {
      onSuccess: (data) => { setQrData(data); setShowMfaSetup(true); },
    });
  }

  function handleVerifyMfa() {
    if (!totpCode) return;
    verifyMfa(totpCode, { onSuccess: () => { setShowMfaSetup(false); setQrData(null); setTotpCode(''); } });
  }

  function handleDisableMfa() {
    if (!disablePassword) return;
    disableMfa(disablePassword, { onSuccess: () => setDisablePassword('') });
  }

  const deviceIcon = (ua?: string) => {
    if (!ua) return <Monitor size={14} />;
    if (/mobile|android|iphone/i.test(ua)) return <Smartphone size={14} />;
    if (/tablet|ipad/i.test(ua)) return <Tablet size={14} />;
    return <Monitor size={14} />;
  };

  return (
    <div className="space-y-6">
      {/* Change Password */}
      <Card>
        <CardHeader><h2 className="font-semibold text-white">Change Password</h2></CardHeader>
        <CardBody>
          <form onSubmit={handleSubmit(onPasswordChange)} className="space-y-4 max-w-sm" noValidate>
            {errors.root && <Alert variant="error" title={(errors.root as any).message} />}
            <Input label="Current Password" required type="password" autoComplete="current-password"
              error={errors.currentPassword?.message} {...register('currentPassword')} />
            <Input label="New Password" required type="password" autoComplete="new-password"
              error={errors.newPassword?.message} {...register('newPassword')} />
            <Input label="Confirm New Password" required type="password" autoComplete="new-password"
              error={errors.confirmPassword?.message} {...register('confirmPassword')} />
            <Button type="submit" loading={changingPassword}>Update Password</Button>
          </form>
        </CardBody>
      </Card>

      {/* MFA */}
      <Card>
        <CardHeader className="flex items-center justify-between">
          <h2 className="font-semibold text-white">Two-Factor Authentication</h2>
        </CardHeader>
        <CardBody className="space-y-4">
          <p className="text-sm text-surface-400">
            Protect your account with an authenticator app (TOTP).
          </p>
          {!showMfaSetup ? (
            <div className="flex gap-3">
              <Button variant="outline" onClick={handleSetupMfa} loading={settingUp}>
                <QrCode size={14} className="mr-2" /> Enable MFA
              </Button>
              <div className="flex items-center gap-2 max-w-xs">
                <Input
                  placeholder="Password to disable MFA"
                  type="password"
                  value={disablePassword}
                  onChange={(e) => setDisablePassword(e.target.value)}
                />
                <Button
                  variant="outline"
                  className="text-error-400 border-error-500/30 flex-shrink-0"
                  onClick={handleDisableMfa}
                  loading={disabling}
                  disabled={!disablePassword}
                >
                  Disable
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-4 max-w-sm">
              <div className="bg-[#0F1923] border border-white/5 rounded-lg p-4">
                {qrData ? (
                  <>
                    <p className="text-xs text-surface-400 mb-3">
                      Scan this QR code with your authenticator app (Google Authenticator, Authy, etc.)
                    </p>
                    <img src={qrData.qrCodeUrl} alt="MFA QR Code" className="h-40 w-40 mx-auto rounded bg-white p-1" />
                    <p className="text-xs text-surface-500 text-center mt-2 font-mono break-all">{qrData.secret}</p>
                  </>
                ) : (
                  <div className="h-40 flex items-center justify-center">
                    <QrCode size={48} className="text-surface-500 animate-pulse" />
                  </div>
                )}
              </div>
              <Input
                label="Verification Code"
                placeholder="Enter 6-digit code"
                value={totpCode}
                onChange={(e) => setTotpCode(e.target.value)}
                maxLength={6}
              />
              <div className="flex gap-2">
                <Button onClick={handleVerifyMfa} loading={verifying} disabled={totpCode.length !== 6}>
                  <KeyRound size={14} className="mr-2" /> Verify & Enable
                </Button>
                <Button variant="outline" onClick={() => { setShowMfaSetup(false); setQrData(null); }}>
                  Cancel
                </Button>
              </div>
            </div>
          )}
        </CardBody>
      </Card>

      {/* Active Sessions */}
      <Card>
        <CardHeader><h2 className="font-semibold text-white">Active Sessions</h2></CardHeader>
        <CardBody>
          {loadingSessions ? (
            <TableSkeleton rows={3} />
          ) : sessions.length === 0 ? (
            <p className="text-sm text-surface-500 py-4 text-center">No active sessions.</p>
          ) : (
            <div className="space-y-2">
              {sessions.map((s) => (
                <div key={s.id} className="flex items-center gap-3 p-3 bg-[#0F1923]/50 rounded-lg border border-white/5">
                  <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-white/5 text-surface-400">
                    {deviceIcon(s.userAgent)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-white flex items-center gap-2">
                      {s.deviceName ?? 'Unknown device'}
                      {s.isCurrent && (
                        <Badge variant="success" className="text-[10px]">Current</Badge>
                      )}
                    </p>
                    <p className="text-xs text-surface-500">
                      {s.ipAddress && `${s.ipAddress} · `}
                      Last active {formatDateTime(s.lastActiveAt)}
                    </p>
                  </div>
                  {!s.isCurrent && (
                    <Button
                      variant="ghost" size="sm"
                      className="text-error-400 hover:text-error-300 flex-shrink-0"
                      onClick={() => revokeSession(s.id)}
                    >
                      <X size={13} className="mr-1" /> Revoke
                    </Button>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardBody>
      </Card>
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState<TabId>('profile');

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Settings"
        breadcrumbs={[{ label: 'Home', to: '/dashboard' }, { label: 'Settings' }]}
      />

      <div className="flex flex-col sm:flex-row gap-6">
        <nav
          aria-label="Settings navigation"
          className="flex sm:flex-col gap-1 sm:w-44 flex-shrink-0 overflow-x-auto sm:overflow-visible"
        >
          {TABS.map((t) => (
            <TabButton key={t.id} {...t} active={activeTab === t.id} onClick={() => setActiveTab(t.id)} />
          ))}
        </nav>

        <div className="flex-1 min-w-0">
          {activeTab === 'profile'       && <ProfileTab />}
          {activeTab === 'team'          && <TeamTab />}
          {activeTab === 'notifications' && <NotificationsTab />}
          {activeTab === 'social'        && <SocialTab />}
          {activeTab === 'security'      && <SecurityTab />}
        </div>
      </div>
    </div>
  );
}
