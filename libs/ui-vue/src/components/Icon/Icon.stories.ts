import type { Meta, StoryObj } from '@storybook/vue3-vite';
import Icon from './Icon.vue';

const meta = {
  component: Icon,
  title: 'Components/Icon',
  tags: ['autodocs'],
  argTypes: {
    name: {
      control: 'select',
      options: [
        'code', 'arrow-right', 'arrow-up-right', 'download', 'mail',
        'phone', 'location', 'github', 'linkedin', 'twitter', 'search',
        'star', 'heart', 'check', 'user', 'briefcase', 'bulb', 'puzzle',
        'typescript', 'react', 'mongodb', 'more-horizontal', 'external', 'menu',
      ],
      description: 'Icon name from the built-in set',
    },
    size: {
      control: { type: 'range', min: 12, max: 64, step: 4 },
      description: 'Size in pixels',
    },
    color: {
      control: 'color',
      description: 'Icon color',
    },
  },
} satisfies Meta<typeof Icon>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    name: 'code',
    size: 24,
    color: '#1a1a1a',
  },
};

export const Large: Story = {
  args: {
    name: 'star',
    size: 48,
    color: '#e8590c',
  },
};

export const Colored: Story = {
  args: {
    name: 'heart',
    size: 32,
    color: '#e03131',
  },
};

export const AllIcons: Story = {
  args: {
    name: 'code',
    size: 28,
    color: '#333',
  },
  render: (args) => ({
    components: { Icon },
    setup() {
      const icons = [
        'code', 'arrow-right', 'arrow-up-right', 'download', 'mail',
        'phone', 'location', 'github', 'linkedin', 'twitter', 'search',
        'star', 'heart', 'check', 'user', 'briefcase', 'bulb', 'puzzle',
        'typescript', 'react', 'mongodb', 'more-horizontal', 'external', 'menu',
      ];
      return { icons, args };
    },
    template: `
      <div style="display: flex; flex-wrap: wrap; gap: 24px; padding: 16px;">
        <div v-for="icon in icons" :key="icon" style="display: flex; flex-direction: column; align-items: center; gap: 8px; min-width: 80px;">
          <Icon :name="icon" :size="args.size" :color="args.color" />
          <span style="font-size: 11px; color: #666; font-family: monospace;">{{ icon }}</span>
        </div>
      </div>
    `,
  }),
};
