import type { Meta, StoryObj } from '@storybook/vue3-vite';
import Card from './Card.vue';
import type { StoryFn } from '@storybook/vue3';

const meta = {
  component: Card,
  title: 'Components/Card',
  tags: ['autodocs'],
  decorators: [() => ({
    template: `
      <div class="flex justify-center">
        <story />
      </div>
    `,
  })],
} satisfies Meta<typeof Card>;
export default meta;

type Story = StoryObj<typeof meta>;

interface CardProps {
  title: string;
  content: string;
}

export const Primary: Story = {
  args: {
    title: 'Card Title',
    content: 'Card Content',
  } as CardProps,
};
