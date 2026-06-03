import type { Meta, StoryObj } from '@storybook/react';
import { Button } from './Button';

/**
 * Button Component
 *
 * A flexible, reusable button component with multiple variants and sizes.
 * Use this for all clickable actions in the application.
 */
const meta = {
  title: 'Components/UI/Button',
  component: Button,
  parameters: {
    layout: 'centered',
  },
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: { type: 'select' },
      options: ['primary', 'secondary', 'danger', 'ghost'],
      description: 'The visual style of the button',
    },
    size: {
      control: { type: 'select' },
      options: ['sm', 'md', 'lg'],
      description: 'The size of the button',
    },
    disabled: {
      control: 'boolean',
      description: 'Whether the button is disabled',
    },
    isLoading: {
      control: 'boolean',
      description: 'Whether the button shows a loading state',
    },
    fullWidth: {
      control: 'boolean',
      description: 'Whether the button takes full width',
    },
    children: {
      control: 'text',
      description: 'The button text content',
    },
  },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

/**
 * Default Button - Primary variant with medium size
 */
export const Primary: Story = {
  args: {
    children: 'Click me',
    variant: 'primary',
    size: 'md',
  },
};

/**
 * Secondary Button variant
 */
export const Secondary: Story = {
  args: {
    children: 'Secondary Action',
    variant: 'secondary',
    size: 'md',
  },
};

/**
 * Danger Button - For destructive actions
 */
export const Danger: Story = {
  args: {
    children: 'Delete',
    variant: 'danger',
    size: 'md',
  },
};

/**
 * Ghost Button - For subtle, secondary actions
 */
export const Ghost: Story = {
  args: {
    children: 'Learn More',
    variant: 'ghost',
    size: 'md',
  },
};

/**
 * Small Button size
 */
export const Small: Story = {
  args: {
    children: 'Small Button',
    size: 'sm',
    variant: 'primary',
  },
};

/**
 * Medium Button size (default)
 */
export const Medium: Story = {
  args: {
    children: 'Medium Button',
    size: 'md',
    variant: 'primary',
  },
};

/**
 * Large Button size
 */
export const Large: Story = {
  args: {
    children: 'Large Button',
    size: 'lg',
    variant: 'primary',
  },
};

/**
 * Disabled Button state
 */
export const Disabled: Story = {
  args: {
    children: 'Disabled Button',
    disabled: true,
    variant: 'primary',
  },
};

/**
 * Loading state - shows spinner and disables interaction
 */
export const Loading: Story = {
  args: {
    children: 'Loading...',
    isLoading: true,
    variant: 'primary',
  },
};

/**
 * Full width Button
 */
export const FullWidth: Story = {
  args: {
    children: 'Full Width Button',
    fullWidth: true,
    variant: 'primary',
  },
};

/**
 * Button with custom className
 */
export const WithCustomClass: Story = {
  args: {
    children: 'Custom Button',
    className: 'shadow-lg',
    variant: 'primary',
  },
};

/**
 * All variants together for comparison
 */
export const AllVariants: Story = {
  render: () => (
    <div className="flex flex-wrap gap-4">
      <Button variant="primary">Primary</Button>
      <Button variant="secondary">Secondary</Button>
      <Button variant="danger">Danger</Button>
      <Button variant="ghost">Ghost</Button>
    </div>
  ),
};

/**
 * All sizes together for comparison
 */
export const AllSizes: Story = {
  render: () => (
    <div className="flex flex-wrap items-center gap-4">
      <Button size="sm">Small</Button>
      <Button size="md">Medium</Button>
      <Button size="lg">Large</Button>
    </div>
  ),
};

/**
 * Interactive playground showing all combinations
 */
export const Playground: Story = {
  args: {
    children: 'Playground Button',
    variant: 'primary',
    size: 'md',
    disabled: false,
    isLoading: false,
    fullWidth: false,
  },
};
