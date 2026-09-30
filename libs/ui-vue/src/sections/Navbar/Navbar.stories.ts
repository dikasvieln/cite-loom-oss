import type { Meta, StoryObj } from '@storybook/vue3-vite';
import Navbar from './Navbar.vue';

const meta = {
  component: Navbar,
  title: 'Sections/Navbar',
  tags: ['autodocs'],
} satisfies Meta<typeof Navbar>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Primary = {
  args: {},
} satisfies Story;