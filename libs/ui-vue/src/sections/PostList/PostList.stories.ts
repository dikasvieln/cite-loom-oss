import type { Meta, StoryObj } from '@storybook/vue3-vite';
import PostList from './PostList.vue';

const meta = {
  component: PostList,
  title: 'Sections/PostList',
  tags: ['autodocs'],
} satisfies Meta<typeof PostList>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Primary = {
  args: {},
} satisfies Story;