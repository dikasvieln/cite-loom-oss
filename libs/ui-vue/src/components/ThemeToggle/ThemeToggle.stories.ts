import type { Meta, StoryObj } from '@storybook/vue3-vite';
import ThemeToggle from './ThemeToggle.vue';

import { expect } from 'storybook/test';

const meta = {
  component: ThemeToggle,
  title: 'Components/ThemeToggle',
  tags: ['autodocs'],
} satisfies Meta<typeof ThemeToggle>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Primary = {
  args: {},
} satisfies Story;

export const Heading = {
  args: {},
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/ThemeToggle/gi)).toBeTruthy();
  },
} satisfies Story;
