import { render, screen } from '@testing-library/react';
import { Skeleton, CardSkeleton, ListSkeleton, TableSkeleton, PageSkeleton } from './Skeleton';

describe('Skeleton', () => {
  it('renders with aria-hidden to hide from screen readers', () => {
    render(<Skeleton />);
    expect(screen.getByTestId('skeleton-loader')).toHaveAttribute('aria-hidden', 'true');
  });

  it('renders with default variant classes', () => {
    render(<Skeleton />);
    expect(screen.getByTestId('skeleton-loader')).toHaveClass('animate-pulse');
  });

  it('applies custom className', () => {
    render(<Skeleton className="w-32" />);
    expect(screen.getByTestId('skeleton-loader')).toHaveClass('w-32');
  });

  it('renders text variant', () => {
    render(<Skeleton variant="text" />);
    expect(screen.getByTestId('skeleton-loader')).toBeInTheDocument();
  });

  it('renders avatar variant', () => {
    render(<Skeleton variant="avatar" />);
    expect(screen.getByTestId('skeleton-loader')).toHaveClass('rounded-full');
  });
});

describe('CardSkeleton', () => {
  it('renders without errors', () => {
    const { container } = render(<CardSkeleton />);
    expect(container.firstChild).toBeInTheDocument();
  });

  it('renders multiple skeleton elements', () => {
    render(<CardSkeleton />);
    expect(screen.getAllByTestId('skeleton-loader').length).toBeGreaterThan(1);
  });
});

describe('ListSkeleton', () => {
  it('renders default 5 rows', () => {
    render(<ListSkeleton />);
    expect(screen.getAllByTestId('skeleton-loader')).toHaveLength(5);
  });

  it('renders custom count of rows', () => {
    render(<ListSkeleton count={3} />);
    expect(screen.getAllByTestId('skeleton-loader')).toHaveLength(3);
  });
});

describe('TableSkeleton', () => {
  it('renders default 5 rows', () => {
    render(<TableSkeleton />);
    expect(screen.getAllByTestId('skeleton-loader')).toHaveLength(5);
  });

  it('renders custom row count', () => {
    render(<TableSkeleton rows={8} />);
    expect(screen.getAllByTestId('skeleton-loader')).toHaveLength(8);
  });
});

describe('PageSkeleton', () => {
  it('renders without errors', () => {
    const { container } = render(<PageSkeleton />);
    expect(container.firstChild).toBeInTheDocument();
  });
});
