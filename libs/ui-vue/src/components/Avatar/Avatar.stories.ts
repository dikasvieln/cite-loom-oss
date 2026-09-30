import type { Meta, StoryObj } from '@storybook/vue3-vite';
import Avatar from './Avatar.vue';

import { expect } from 'storybook/test';

const meta = {
  component: Avatar,
  title: 'Components/Avatar',
  tags: ['autodocs'],
} satisfies Meta<typeof Avatar>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Primary = {
  args: {},
} satisfies Story;

export const Secondary = {
  args: {},
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/Avatar/gi)).toBeTruthy();
  },
} satisfies Story;
