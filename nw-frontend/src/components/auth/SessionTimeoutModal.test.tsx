import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { SessionTimeoutModal } from './SessionTimeoutModal';

describe('SessionTimeoutModal', () => {
  it('displays remaining seconds when under 1 minute', () => {
    render(
      <SessionTimeoutModal secondsLeft={45} onStaySignedIn={vi.fn()} onLogout={vi.fn()} />,
    );
    expect(screen.getByText('45s')).toBeInTheDocument();
  });

  it('displays minutes and seconds when 1 minute or more remains', () => {
    render(
      <SessionTimeoutModal secondsLeft={90} onStaySignedIn={vi.fn()} onLogout={vi.fn()} />,
    );
    expect(screen.getByText('1m 30s')).toBeInTheDocument();
  });

  it('calls onStaySignedIn when Stay signed in button is clicked', async () => {
    const onStaySignedIn = vi.fn();
    const user = userEvent.setup();
    render(
      <SessionTimeoutModal secondsLeft={60} onStaySignedIn={onStaySignedIn} onLogout={vi.fn()} />,
    );
    await user.click(screen.getByRole('button', { name: /stay signed in/i }));
    expect(onStaySignedIn).toHaveBeenCalledOnce();
  });

  it('calls onLogout when Sign out button is clicked', async () => {
    const onLogout = vi.fn();
    const user = userEvent.setup();
    render(
      <SessionTimeoutModal secondsLeft={60} onStaySignedIn={vi.fn()} onLogout={onLogout} />,
    );
    await user.click(screen.getByRole('button', { name: /sign out/i }));
    expect(onLogout).toHaveBeenCalledOnce();
  });

  it('renders countdown with aria-live="polite" for screen reader announcements', () => {
    render(
      <SessionTimeoutModal secondsLeft={45} onStaySignedIn={vi.fn()} onLogout={vi.fn()} />,
    );
    const countdown = screen.getByText('45s');
    expect(countdown).toHaveAttribute('aria-live', 'polite');
    expect(countdown).toHaveAttribute('aria-atomic');
  });

  it('shows the modal title', () => {
    render(
      <SessionTimeoutModal secondsLeft={60} onStaySignedIn={vi.fn()} onLogout={vi.fn()} />,
    );
    expect(screen.getByText(/session expiring soon/i)).toBeInTheDocument();
  });
});
