import { RouterProvider } from 'react-router-dom';
import { QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { Toaster } from 'sonner';
import { Suspense } from 'react';
import { ErrorBoundary } from './components/ErrorBoundary';
import { ToastContainer } from './components/ui/Toast';
import { router } from './router';
import { PageSkeleton } from './components/ui/Skeleton';
import { queryClient } from './lib/queryClient';
import { useSocket } from './hooks/useSocket';

function SocketListener() {
  useSocket();
  return null;
}

function AppContent() {
  return (
    <RouterProvider router={router}>
      <SocketListener />
    </RouterProvider>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <Suspense fallback={<PageSkeleton />}>
          <AppContent />
        </Suspense>

        <ToastContainer />

        <Toaster
          position="top-right"
          richColors
          toastOptions={{
            style: { fontFamily: 'Inter, system-ui, sans-serif' },
          }}
        />

        {import.meta.env.DEV && <ReactQueryDevtools initialIsOpen={false} />}
      </QueryClientProvider>
    </ErrorBoundary>
  );
}
