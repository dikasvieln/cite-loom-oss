import type { Meta, StoryObj } from '@storybook/vue3-vite';
import Input from './Input.vue';

import { expect } from 'storybook/test';

const meta = {
  component: Input,
  title: 'Components/Input',
  tags: ['autodocs'],
} satisfies Meta<typeof Input>;
export default meta;

type Story = StoryObj<typeof meta>;

interface InputProps {
  label: string;
  placeholder: string;
  value: string;
  error: string;
}

export const Primary = {
  args: {
    // label: "Search",
    // placeholder: 'Search something...',
    // value: '',
    // error: '',
  },
} satisfies Story;

export const Secondary = {
  args: {
    // label: 'Input Label',
    // placeholder: 'Input Placeholder',
    // value: '',
    // error: '',
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/Input/gi)).toBeTruthy();
  },
} satisfies Story;
