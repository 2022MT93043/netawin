import { Loader2, CheckCircle2, Circle, ExternalLink, Unlink } from 'lucide-react';
import { toast } from 'sonner';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { PageHeader } from '@/components/common/PageHeader';
import { Card, CardBody } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { publishingService, type ChannelConnection } from '@/services/publishing.service';
import { keys } from '@/lib/queryKeys';
import type { PublishChannel } from '@/types';

const CHANNEL_META: Record<string, { label: string; color: string; bg: string; oauthPath: string }> = {
  FACEBOOK:  { label: 'Facebook',  color: 'text-blue-400',   bg: 'bg-blue-500/10',   oauthPath: '/auth/oauth/facebook' },
  INSTAGRAM: { label: 'Instagram', color: 'text-pink-400',   bg: 'bg-pink-500/10',   oauthPath: '/auth/oauth/instagram' },
  YOUTUBE:   { label: 'YouTube',   color: 'text-red-400',    bg: 'bg-red-500/10',    oauthPath: '/auth/oauth/youtube' },
  WHATSAPP:  { label: 'WhatsApp',  color: 'text-green-400',  bg: 'bg-green-500/10',  oauthPath: '/auth/oauth/whatsapp' },
  TWITTER:   { label: 'Twitter/X', color: 'text-sky-400',    bg: 'bg-sky-500/10',    oauthPath: '/auth/oauth/twitter' },
  LINKEDIN:  { label: 'LinkedIn',  color: 'text-blue-500',   bg: 'bg-blue-600/10',   oauthPath: '/auth/oauth/linkedin' },
  TELEGRAM:  { label: 'Telegram',  color: 'text-cyan-400',   bg: 'bg-cyan-500/10',   oauthPath: '/auth/oauth/telegram' },
};

const SHOWN_CHANNELS = Object.keys(CHANNEL_META) as PublishChannel[];

function openOAuthPopup(path: string): Promise<string | null> {
  return new Promise((resolve) => {
    const baseUrl = import.meta.env.VITE_API_URL ?? 'http://localhost:4000';
    const callbackUrl = `${window.location.origin}/oauth-callback`;
    const url = `${baseUrl}${path}?callbackUrl=${encodeURIComponent(callbackUrl)}`;
    const popup = window.open(url, 'oauth', 'width=600,height=700,scrollbars=yes');

    if (!popup) {
      resolve(null);
      return;
    }

    const listener = (e: MessageEvent) => {
      if (e.origin !== window.location.origin) return;
      if (e.data?.type === 'oauth_success') {
        window.removeEventListener('message', listener);
        resolve(e.data.accessToken as string);
      }
    };
    window.addEventListener('message', listener);

    const timer = setInterval(() => {
      if (popup.closed) {
        clearInterval(timer);
        window.removeEventListener('message', listener);
        resolve(null);
      }
    }, 500);
  });
}

function ChannelCard({ conn }: { conn: ChannelConnection }) {
  const qc = useQueryClient();
  const meta = CHANNEL_META[conn.channel];

  const { mutate: connect, isPending: connecting } = useMutation({
    mutationFn: async () => {
      const token = await openOAuthPopup(meta!.oauthPath);
      if (!token) throw new Error('OAuth cancelled');
      return publishingService.connectChannel(conn.channel, token);
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.publishing.channels() });
      toast.success(`${meta?.label} connected`);
    },
    onError: (err: Error) => {
      if (err.message !== 'OAuth cancelled') toast.error(`Failed to connect ${meta?.label}`);
    },
  });

  const { mutate: disconnect, isPending: disconnecting } = useMutation({
    mutationFn: () => publishingService.disconnectChannel(conn.channel),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: keys.publishing.channels() });
      toast.success(`${meta?.label} disconnected`);
    },
    onError: () => toast.error(`Failed to disconnect ${meta?.label}`),
  });

  if (!meta) return null;

  return (
    <Card className="bg-[#1E2A3A] border-white/5">
      <CardBody>
        <div className="flex items-center gap-4">
          <div className={`h-12 w-12 rounded-brand flex items-center justify-center ${meta.bg}`}>
            <span className={`text-lg font-bold ${meta.color}`}>
              {meta.label.charAt(0)}
            </span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-white">{meta.label}</p>
            {conn.connected ? (
              <div className="flex items-center gap-1 mt-0.5">
                <CheckCircle2 size={13} className="text-success" />
                <span className="text-xs text-success">Connected</span>
                {conn.accountName && (
                  <span className="text-xs text-surface-400 ml-1">— {conn.accountName}</span>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-1 mt-0.5">
                <Circle size={13} className="text-surface-500" />
                <span className="text-xs text-surface-400">Not connected</span>
              </div>
            )}
          </div>
          <div className="flex items-center gap-2">
            {conn.connected ? (
              <Button
                variant="outline"
                size="sm"
                onClick={() => disconnect()}
                loading={disconnecting}
                className="text-error border-error/30 hover:bg-error/10"
              >
                <Unlink size={13} /> Disconnect
              </Button>
            ) : (
              <Button
                variant="outline"
                size="sm"
                onClick={() => connect()}
                loading={connecting}
              >
                <ExternalLink size={13} /> Connect
              </Button>
            )}
          </div>
        </div>
        {conn.expiresAt && (
          <p className="text-xs text-warning mt-2 pl-16">
            Token expires {new Date(conn.expiresAt).toLocaleDateString()}
          </p>
        )}
      </CardBody>
    </Card>
  );
}

export default function SocialConnectionsPage() {
  const { data: connections, isLoading } = useQuery({
    queryKey: keys.publishing.channels(),
    queryFn: () => publishingService.getChannelConnections(),
    staleTime: 2 * 60 * 1000,
  });

  const channelMap = new Map((connections ?? []).map((c) => [c.channel, c]));

  const displayConnections: ChannelConnection[] = SHOWN_CHANNELS.map((ch) => ({
    channel: ch,
    connected: false,
    ...(channelMap.get(ch) ?? {}),
  }));

  return (
    <div className="space-y-6 animate-fade-in">
      <PageHeader
        title="Social Connections"
        subtitle="Connect your social media accounts to enable publishing."
        breadcrumbs={[
          { label: 'Settings', to: '/dashboard/settings' },
          { label: 'Social Connections' },
        ]}
      />

      {isLoading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="animate-spin text-primary-400" size={28} />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3">
          {displayConnections.map((conn) => (
            <ChannelCard key={conn.channel} conn={conn} />
          ))}
        </div>
      )}
    </div>
  );
}
