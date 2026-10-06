import type { Meta, StoryObj } from '@storybook/vue3-vite';
import Button from './Button.vue';

const meta = {
  component: Button,
  title: 'Components/Button',
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: 'select',
      options: ['solid', 'outline', 'ghost', 'link'],
    },
    size: {
      control: 'select',
      options: ['sm', 'md', 'lg'],
    },
    icon: {
      control: 'select',
      options: ['', 'arrow-right', 'download', 'mail', 'search', 'code', 'star', 'heart'],
    },
    iconRight: {
      control: 'select',
      options: ['', 'arrow-right', 'arrow-up-right', 'download', 'external'],
    },
    disabled: { control: 'boolean' },
    fullWidth: { control: 'boolean' },
  },
  decorators: [
    () => ({
      template: '<div style="display: flex; gap: 16px; align-items: center; flex-wrap: wrap; padding: 24px;"><story /></div>',
    }),
  ],
} satisfies Meta<typeof Button>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Solid: Story = {
  args: {
    label: 'View My Work',
    variant: 'solid',
    size: 'lg',
    iconRight: 'arrow-right',
  },
};

export const Outline: Story = {
  args: {
    label: 'Download CV',
    variant: 'outline',
    size: 'lg',
    iconRight: 'download',
  },
};

export const Ghost: Story = {
  args: {
    label: 'Learn More',
    variant: 'ghost',
    size: 'md',
  },
};

export const LinkVariant: Story = {
  args: {
    label: 'View All Projects',
    variant: 'link',
    size: 'md',
    iconRight: 'arrow-up-right',
  },
};

export const Small: Story = {
  args: {
    label: 'Small Button',
    variant: 'solid',
    size: 'sm',
  },
};

export const WithIcon: Story = {
  args: {
    label: 'Search',
    variant: 'outline',
    size: 'md',
    icon: 'search',
  },
};

export const Disabled: Story = {
  args: {
    label: 'Disabled',
    variant: 'solid',
    size: 'md',
    disabled: true,
  },
};

export const AllVariants: Story = {
  args: { label: 'Button' },
  render: () => ({
    components: { Button },
    template: `
      <div style="display: flex; gap: 16px; align-items: center; flex-wrap: wrap;">
        <Button label="Solid" variant="solid" size="md" />
        <Button label="Outline" variant="outline" size="md" />
        <Button label="Ghost" variant="ghost" size="md" />
        <Button label="Link" variant="link" size="md" iconRight="arrow-up-right" />
      </div>
    `,
  }),
};
