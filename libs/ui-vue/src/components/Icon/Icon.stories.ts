import type { Meta, StoryObj } from '@storybook/vue3-vite';
import Icon from './Icon.vue';

import { expect } from 'storybook/test';

const meta = {
  component: Icon,
  title: 'Components/Icon',
  tags: ['autodocs'],
} satisfies Meta<typeof Icon>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Primary = {
  args: {},
} satisfies Story;

export const Heading = {
  args: {},
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/Icon/gi)).toBeTruthy();
  },
} satisfies Story;
