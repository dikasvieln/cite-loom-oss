import type { Meta, StoryObj } from '@storybook/vue3-vite';
import Banner from './Banner.vue';

import { expect } from 'storybook/test';

const meta = {
  component: Banner,
  title: 'Components/Banner',
  tags: ['autodocs'],
} satisfies Meta<typeof Banner>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Primary = {
  args: {},
} satisfies Story;

export const Heading = {
  args: {},
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/Banner/gi)).toBeTruthy();
  },
} satisfies Story;
