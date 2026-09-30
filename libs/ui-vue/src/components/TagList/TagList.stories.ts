import type { Meta, StoryObj } from '@storybook/vue3-vite';
import TagList from './TagList.vue';

import { expect } from 'storybook/test';

const meta = {
  component: TagList,
  title: 'Components/TagList',
  tags: ['autodocs'],
} satisfies Meta<typeof TagList>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Primary = {
  args: {},
} satisfies Story;

export const Heading = {
  args: {},
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/TagList/gi)).toBeTruthy();
  },
} satisfies Story;
