import type { Meta, StoryObj } from '@storybook/vue3-vite';
import Link from './Link.vue';

import { expect } from 'storybook/test';

const meta = {
  component: Link,
  title: 'Components/Link',
  tags: ['autodocs'],
} satisfies Meta<typeof Link>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Primary = {
  args: {},
} satisfies Story;

export const Heading = {
  args: {},
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/Link/gi)).toBeTruthy();
  },
} satisfies Story;
