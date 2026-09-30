import type { Meta, StoryObj } from '@storybook/vue3-vite';
import SearchInput from './SearchInput.vue';

import { expect } from 'storybook/test';

const meta = {
  component: SearchInput,
  title: 'Components/SearchInput',
  tags: ['autodocs'],
} satisfies Meta<typeof SearchInput>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Primary = {
  args: {},
} satisfies Story;

export const Heading = {
  args: {},
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/SearchInput/gi)).toBeTruthy();
  },
} satisfies Story;
