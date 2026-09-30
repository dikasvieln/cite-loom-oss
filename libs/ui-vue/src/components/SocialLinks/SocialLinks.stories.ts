import type { Meta, StoryObj } from '@storybook/vue3-vite';
import SocialLinks from './SocialLinks.vue';

import { expect } from 'storybook/test';

const meta = {
  component: SocialLinks,
  title: 'Components/SocialLinks',
  tags: ['autodocs'],
} satisfies Meta<typeof SocialLinks>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Primary = {
  args: {},
} satisfies Story;

export const Heading = {
  args: {},
  play: async ({ canvas }) => {
    await expect(canvas.getByText(/SocialLinks/gi)).toBeTruthy();
  },
} satisfies Story;
