import { describe, it, expect, vi } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Button } from '@/components/ui/Button';
import { render } from '@/test/test-utils';

/**
 * Unit Tests for Button Component
 */
describe('Button', () => {
  describe('Rendering', () => {
    it('should render button with text', () => {
      render(<Button>Click me</Button>);

      expect(screen.getByRole('button', { name: /click me/i })).toBeInTheDocument();
    });

    it('should render button with children', () => {
      render(<Button>Submit Form</Button>);

      expect(screen.getByRole('button', { name: /submit form/i })).toBeInTheDocument();
    });

    it('should apply variant styles', () => {
      const { rerender } = render(<Button variant="primary">Primary</Button>);
      let button = screen.getByRole('button', { name: /primary/i });
      expect(button).toHaveClass('bg-primary');

      rerender(<Button variant="secondary">Secondary</Button>);
      button = screen.getByRole('button', { name: /secondary/i });
      expect(button).toHaveClass('bg-secondary');

      rerender(<Button variant="danger">Danger</Button>);
      button = screen.getByRole('button', { name: /danger/i });
      expect(button).toHaveClass('bg-error');
    });

    it('should apply size styles', () => {
      const { rerender } = render(<Button size="sm">Small</Button>);
      let button = screen.getByRole('button', { name: /small/i });
      expect(button).toHaveClass('px-3', 'py-1', 'text-sm');

      rerender(<Button size="md">Medium</Button>);
      button = screen.getByRole('button', { name: /medium/i });
      expect(button).toHaveClass('px-4', 'py-2', 'text-base');

      rerender(<Button size="lg">Large</Button>);
      button = screen.getByRole('button', { name: /large/i });
      expect(button).toHaveClass('px-6', 'py-3', 'text-lg');
    });
  });

  describe('States', () => {
    it('should be disabled when disabled prop is true', () => {
      render(<Button disabled>Disabled Button</Button>);

      const button = screen.getByRole('button', { name: /disabled button/i });
      expect(button).toBeDisabled();
      expect(button).toHaveClass('opacity-50', 'cursor-not-allowed');
    });

    it('should show loading state', () => {
      render(<Button isLoading>Loading</Button>);

      const button = screen.getByRole('button', { name: /loading/i });
      expect(button).toBeDisabled();
      expect(screen.getByTestId('button-loading-spinner')).toBeInTheDocument();
    });

    it('should be full width when fullWidth prop is true', () => {
      render(<Button fullWidth>Full Width</Button>);

      const button = screen.getByRole('button', { name: /full width/i });
      expect(button).toHaveClass('w-full');
    });
  });

  describe('Interactions', () => {
    it('should call onClick handler when clicked', async () => {
      const handleClick = vi.fn();
      const user = userEvent.setup();

      render(<Button onClick={handleClick}>Click me</Button>);

      await user.click(screen.getByRole('button', { name: /click me/i }));

      expect(handleClick).toHaveBeenCalledTimes(1);
    });

    it('should not call onClick when disabled', async () => {
      const handleClick = vi.fn();
      const user = userEvent.setup();

      render(
        <Button onClick={handleClick} disabled>
          Disabled
        </Button>,
      );

      await user.click(screen.getByRole('button', { name: /disabled/i }));

      expect(handleClick).not.toHaveBeenCalled();
    });

    it('should not call onClick when loading', async () => {
      const handleClick = vi.fn();
      const user = userEvent.setup();

      render(
        <Button onClick={handleClick} isLoading>
          Loading
        </Button>,
      );

      await user.click(screen.getByRole('button', { name: /loading/i }));

      expect(handleClick).not.toHaveBeenCalled();
    });
  });

  describe('Accessibility', () => {
    it('should be keyboard accessible', async () => {
      const handleClick = vi.fn();
      const user = userEvent.setup();

      render(<Button onClick={handleClick}>Click</Button>);

      const button = screen.getByRole('button', { name: /click/i });
      await user.tab();
      expect(button).toHaveFocus();

      await user.keyboard('{Enter}');
      expect(handleClick).toHaveBeenCalled();
    });

    it('should have proper ARIA attributes', () => {
      render(<Button aria-label="Custom label">Button</Button>);

      const button = screen.getByRole('button', { name: /custom label/i });
      expect(button).toHaveAttribute('aria-label', 'Custom label');
    });

    it('should indicate loading state with aria-busy', () => {
      render(<Button isLoading>Loading</Button>);

      const button = screen.getByRole('button', { name: /loading/i });
      expect(button).toHaveAttribute('aria-busy', 'true');
    });
  });

  describe('Props', () => {
    it('should accept className prop', () => {
      render(<Button className="custom-class">Button</Button>);

      const button = screen.getByRole('button', { name: /button/i });
      expect(button).toHaveClass('custom-class');
    });

    it('should forward HTML button attributes', () => {
      render(
        <Button type="submit" id="submit-btn" data-testid="test-button">
          Submit
        </Button>,
      );

      const button = screen.getByRole('button', { name: /submit/i });
      expect(button).toHaveAttribute('type', 'submit');
      expect(button).toHaveAttribute('id', 'submit-btn');
      expect(button).toHaveAttribute('data-testid', 'test-button');
    });
  });
});
