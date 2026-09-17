import type { Meta, StoryObj } from '@storybook/vue3-vite';
import Badge from './Badge.vue';

import { expect } from 'storybook/test';

const meta = {
  component: Badge,
  title: 'Components/Badge',
} satisfies Meta<typeof Badge>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Primary = {
  args: {},
} satisfies Story;

export const Heading = {
  args: {},
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/Badge/gi)).toBeTruthy();
  },
} satisfies Story;
