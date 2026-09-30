import { Meta, StoryObj } from '@storybook/vue3';

import Button from './Button.vue';

const meta = {
    component: Button,
    title: 'Components/Button',
    tags: ['autodocs'],
} satisfies Meta<typeof Button>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Primary: Story = {
    args: {
        primary: true,
        label: 'Button',
    },
};
