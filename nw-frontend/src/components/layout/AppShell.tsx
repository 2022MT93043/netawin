import { Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Header } from './Header';
import { ErrorBoundary } from '@/components/common/ErrorBoundary';
import { OfflineBanner } from '@/components/common/OfflineBanner';
import { SessionTimeoutModal } from '@/components/auth/SessionTimeoutModal';
import { useAuth } from '@/hooks/useAuth';
import { useSessionTimeout } from '@/hooks/useSessionTimeout';
import { useNetworkStatus } from '@/hooks/useNetworkStatus';

export function AppShell() {
  const { logout } = useAuth();
  const { online } = useNetworkStatus();

  const { showWarning, secondsLeft, extendSession } = useSessionTimeout({
    timeoutMs: 25 * 60 * 1000, // 25 min total inactivity
    warningMs: 2 * 60 * 1000, // warn 2 min before
    onTimeout: () => logout(),
  });

  return (
    <div className="flex h-screen overflow-hidden bg-brand">
      <Sidebar />

      <div className="flex flex-1 flex-col overflow-hidden">
        {!online && <OfflineBanner />}
        <Header />

        <main className="flex-1 overflow-y-auto p-6">
          <ErrorBoundary>
            <Outlet />
          </ErrorBoundary>
        </main>
      </div>

      {showWarning && (
        <SessionTimeoutModal
          secondsLeft={secondsLeft}
          onStaySignedIn={extendSession}
          onLogout={() => logout()}
        />
      )}
    </div>
  );
}
