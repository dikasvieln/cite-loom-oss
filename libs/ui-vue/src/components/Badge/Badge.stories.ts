import type { Meta, StoryObj } from '@storybook/vue3-vite';
import Badge from './Badge.vue';
import { expect } from 'storybook/test';

const meta = {
  component: Badge,
  title: 'Components/Badge',
  tags: ['autodocs'],
  argTypes: {
    label: { control: 'text', description: 'Badge text label' },
    icon: { control: 'text', description: 'Optional icon string/character' },
    variant: {
      control: 'select',
      options: ['default', 'primary'],
      description: 'Visual style variant based on design tokens',
    },
  },
  args: {
    label: 'Badge',
    variant: 'default',
  },
} satisfies Meta<typeof Badge>;

export default meta;
type Story = StoryObj<typeof meta>;

// 1. Default Variant
export const Default: Story = {
  args: {
    label: 'Default Badge',
    variant: 'default',
  },
};

// 2. Primary Variant (using token colors)
export const Primary: Story = {
  args: {
    label: 'Primary Badge',
    variant: 'primary',
  },
};

// 3. With Icon
export const WithIcon: Story = {
  args: {
    label: 'Verified',
    icon: '✓',
    variant: 'primary',
  },
};

// 4. Token Showcase (Side-by-Side comparison)
export const AllVariants: Story = {
  render: () => ({
    components: { Badge },
    template: `
      <div style="display: flex; gap: 12px; align-items: center;">
        <Badge label="Default" variant="default" />
        <Badge label="Primary" variant="primary" />
        <Badge label="With Icon" icon="★" variant="primary" />
      </div>
    `,
  }),
};

// 5. Interaction / Play Test
export const Tests: Story = {
  args: {
    label: 'Badge Test',
    variant: 'primary',
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/Badge Test/gi)).toBeTruthy();
  },
};
