import { Clock } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';

interface SessionTimeoutModalProps {
  secondsLeft: number;
  onStaySignedIn: () => void;
  onLogout: () => void;
}

export function SessionTimeoutModal({
  secondsLeft,
  onStaySignedIn,
  onLogout,
}: SessionTimeoutModalProps) {
  const minutes = Math.floor(secondsLeft / 60);
  const seconds = secondsLeft % 60;
  const timeStr = minutes > 0 ? `${minutes}m ${seconds}s` : `${seconds}s`;

  return (
    <Modal
      open
      onClose={onStaySignedIn}
      title="Session expiring soon"
      staticBackdrop
      hideCloseButton
      size="sm"
      footer={
        <>
          <Button variant="outline" onClick={onLogout}>
            Sign out
          </Button>
          <Button onClick={onStaySignedIn}>Stay signed in</Button>
        </>
      }
    >
      <div className="flex flex-col items-center gap-4 py-2 text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-warning/10">
          <Clock size={28} className="text-warning" />
        </div>
        <div className="space-y-1">
          <p className="text-sm text-surface-600 dark:text-surface-300">
            Your session will expire in{' '}
            <span
              className="font-semibold text-warning tabular-nums"
              aria-live="polite"
              aria-atomic
            >
              {timeStr}
            </span>{' '}
            due to inactivity.
          </p>
          <p className="text-sm text-surface-500">
            Click "Stay signed in" to continue your session.
          </p>
        </div>
      </div>
    </Modal>
  );
}
