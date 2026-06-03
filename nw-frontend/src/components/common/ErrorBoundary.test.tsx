import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ErrorBoundary } from './ErrorBoundary';

// Mock captureError so monitoring side-effects don't interfere
vi.mock('@/utils/monitoring', () => ({ captureError: vi.fn() }));

// Always throws — safe because error boundaries stop re-rendering the child
class AlwaysThrow extends React.Component<{ message?: string }> {
  render(): React.ReactNode {
    throw new Error(this.props.message ?? 'Boom');
  }
}

beforeEach(() => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('ErrorBoundary (common)', () => {
  it('renders children when no error occurs', () => {
    render(
      <ErrorBoundary>
        <div>Safe content</div>
      </ErrorBoundary>,
    );
    expect(screen.getByText('Safe content')).toBeInTheDocument();
  });

  it('shows default fallback UI when child throws', () => {
    render(
      <ErrorBoundary>
        <AlwaysThrow />
      </ErrorBoundary>,
    );
    expect(screen.getByText('Something went wrong')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /try again/i })).toBeInTheDocument();
  });

  it('shows custom fallback prop when child throws', () => {
    render(
      <ErrorBoundary fallback={<div>Custom error view</div>}>
        <AlwaysThrow />
      </ErrorBoundary>,
    );
    expect(screen.getByText('Custom error view')).toBeInTheDocument();
  });

  it('displays the thrown error message in the default fallback', () => {
    render(
      <ErrorBoundary>
        <AlwaysThrow message="Something bad happened" />
      </ErrorBoundary>,
    );
    expect(screen.getByText('Something bad happened')).toBeInTheDocument();
  });

  it('recovers when Try again is clicked and child no longer throws', async () => {
    const user = userEvent.setup();
    const ref = { current: true }; // true = should throw

    function ControlledThrow() {
      if (ref.current) throw new Error('Boom');
      return <div>Recovered</div>;
    }

    render(
      <ErrorBoundary>
        <ControlledThrow />
      </ErrorBoundary>,
    );

    expect(screen.getByText('Something went wrong')).toBeInTheDocument();

    ref.current = false; // fix the underlying cause before clicking Try again
    await user.click(screen.getByRole('button', { name: /try again/i }));

    expect(screen.getByText('Recovered')).toBeInTheDocument();
  });
});
