import type { Meta, StoryObj } from '@storybook/vue3-vite';
import Card from './Card.vue';

const meta = {
  component: Card,
  title: 'Components/Card',
} satisfies Meta<typeof Card>;
export default meta;

type Story = StoryObj<typeof meta>;

interface CardProps {
  title: string;
  content: string;
}

export const Primary = {
  args: {
    title: 'Card Title',
    content: 'Card Content',
  } as CardProps,
} satisfies Story;
