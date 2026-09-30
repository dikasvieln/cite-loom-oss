import type { Meta, StoryObj } from '@storybook/vue3-vite';
import Herobanner from './Herobanner.vue';

const meta = {
  component: Herobanner,
  title: 'Sections/Herobanner',
  tags: ['autodocs'],
} satisfies Meta<typeof Herobanner>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Primary = {
  args: {},
} satisfies Story;