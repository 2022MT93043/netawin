import { render, screen } from '@testing-library/react';
import { FileX } from 'lucide-react';
import { EmptyState } from './EmptyState';

describe('EmptyState', () => {
  it('renders the title', () => {
    render(<EmptyState title="No voters found" />);
    expect(screen.getByText('No voters found')).toBeInTheDocument();
  });

  it('renders optional description', () => {
    render(<EmptyState title="No data" description="Add a voter to get started" />);
    expect(screen.getByText('Add a voter to get started')).toBeInTheDocument();
  });

  it('renders only the title paragraph when no description is provided', () => {
    const { container } = render(<EmptyState title="No data" />);
    // Only one <p> (the title) — the description <p> is conditionally rendered
    expect(container.querySelectorAll('p')).toHaveLength(1);
  });

  it('renders optional icon inside an icon container', () => {
    render(<EmptyState title="No data" icon={<FileX data-testid="empty-icon" />} />);
    expect(screen.getByTestId('empty-icon')).toBeInTheDocument();
  });

  it('renders optional action', () => {
    render(<EmptyState title="No data" action={<button>Create new</button>} />);
    expect(screen.getByRole('button', { name: 'Create new' })).toBeInTheDocument();
  });

  it('applies custom className to root element', () => {
    const { container } = render(<EmptyState title="No data" className="py-4" />);
    expect(container.firstChild).toHaveClass('py-4');
  });

  it('does not render icon container when no icon is provided', () => {
    const { container } = render(<EmptyState title="No data" />);
    expect(container.querySelector('.rounded-full')).not.toBeInTheDocument();
  });
});
