import type { Meta, StoryObj } from '@storybook/vue3-vite';
import ProjectGrid from './ProjectGrid.vue';

const meta = {
  component: ProjectGrid,
  title: 'Sections/ProjectGrid',
} satisfies Meta<typeof ProjectGrid>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Primary = {
  args: {},
} satisfies Story;