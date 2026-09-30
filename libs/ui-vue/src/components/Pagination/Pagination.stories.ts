import type { Meta, StoryObj } from '@storybook/vue3-vite';
import Pagination from './Pagination.vue';

import { expect } from 'storybook/test';

const meta = {
  component: Pagination,
  title: 'Components/Pagination',
  tags: ['autodocs'],
} satisfies Meta<typeof Pagination>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Primary = {
  args: {},
} satisfies Story;

export const Heading = {
  args: {},
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/Pagination/gi)).toBeTruthy();
  },
} satisfies Story;
