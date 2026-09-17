import type { Meta, StoryObj } from '@storybook/vue3-vite';
import Input from './Input.vue';

import { expect } from 'storybook/test';

const meta = {
  component: Input,
  title: 'Components/Input',
} satisfies Meta<typeof Input>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Primary = {
  args: {},
} satisfies Story;

export const Heading = {
  args: {},
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/Input/gi)).toBeTruthy();
  },
} satisfies Story;
