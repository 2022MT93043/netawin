import { render, screen } from '@testing-library/react';
import { OfflineBanner } from './OfflineBanner';

describe('OfflineBanner', () => {
  it('renders offline message', () => {
    render(<OfflineBanner />);
    expect(screen.getByText(/you're offline/i)).toBeInTheDocument();
  });

  it('has role="alert" for screen readers', () => {
    render(<OfflineBanner />);
    expect(screen.getByRole('alert')).toBeInTheDocument();
  });

  it('has aria-live="assertive" so screen readers announce immediately', () => {
    render(<OfflineBanner />);
    expect(screen.getByRole('alert')).toHaveAttribute('aria-live', 'assertive');
  });

  it('applies custom className', () => {
    render(<OfflineBanner className="my-custom-class" />);
    expect(screen.getByRole('alert')).toHaveClass('my-custom-class');
  });
});
