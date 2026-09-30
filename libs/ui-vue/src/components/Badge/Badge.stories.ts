import type { Meta, StoryObj } from '@storybook/vue3-vite';
import Badge from './Badge.vue';

import { expect } from 'storybook/test';

const meta = {
  component: Badge,
  title: 'Components/Badge',
  tags: ['autodocs'],
} satisfies Meta<typeof Badge>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Primary = {
  args: { label: 'Badge' },
} satisfies Story;

export const Heading = {
  args: { label: 'Badge' },
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/Badge/gi)).toBeTruthy();
  },
} satisfies Story;
