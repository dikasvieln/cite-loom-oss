import type { Meta, StoryObj } from '@storybook/vue3-vite';
import Banner from './Banner.vue';

const meta = {
  component: Banner,
  title: 'Components/Banner',
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: 'select',
      options: ['hero', 'cta', 'info'],
    },
    primaryIcon: {
      control: 'select',
      options: ['', 'arrow-right', 'arrow-up-right', 'download', 'mail'],
    },
    secondaryIcon: {
      control: 'select',
      options: ['', 'arrow-right', 'arrow-up-right', 'download', 'mail'],
    },
  },
  decorators: [
    () => ({
      template: '<div style="max-width: 1100px;"><story /></div>',
    }),
  ],
} satisfies Meta<typeof Banner>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Hero: Story = {
  args: {
    variant: 'hero',
    subtitle: 'Hi, I\'m',
    heading: 'Aulia',
    headingAccent: 'Dika',
    description: 'I build digital products that solve real problems and create meaningful impact. From idea to deployment, I turn complex challenges into simple, beautiful solutions.',
    primaryAction: 'View My Work',
    primaryIcon: 'arrow-right',
    secondaryAction: 'Download CV',
    secondaryIcon: 'download',
  },
};

export const CTABanner: Story = {
  args: {
    variant: 'cta',
    heading: 'Let\'s build something meaningful together.',
    headingAccent: 'together.',
    primaryAction: 'Get in Touch',
    primaryIcon: 'mail',
    tags: [
      { label: 'alihamza.dev@gmail.com', icon: 'mail' },
      { label: '+92 312 3456789', icon: 'phone' },
      { label: 'Lahore, Pakistan', icon: 'location' },
    ],
  },
};

export const InfoBanner: Story = {
  args: {
    variant: 'info',
    heading: 'About Me',
    description: 'Passionate about creating clean, efficient and scalable solutions with great user experiences. I love working with technologies that push the web forward.',
    tags: [
      { label: 'Problem Solver', icon: 'puzzle' },
      { label: 'Detail Oriented', icon: 'search' },
      { label: 'Clean Code Advocate', icon: 'code' },
      { label: 'Always Learning', icon: 'bulb' },
      { label: 'Team Player', icon: 'user' },
      { label: 'Curious Mind', icon: 'star' },
    ],
  },
};

export const HeroWithVisual: Story = {
  args: {
    variant: 'hero',
    subtitle: 'Hi, I\'m',
    heading: 'Aulia Mahardika',
    headingAccent: 'Dika',
    description: 'Software Engineer & Full-Stack Developer. I build digital products that solve real problems and create meaningful impact.',
    primaryAction: 'View My Work',
    primaryIcon: 'arrow-right',
    secondaryAction: 'Download CV',
    secondaryIcon: 'download',
  },
  render: (args) => ({
    components: { Banner },
    setup() { return { args }; },
    template: `
      <Banner v-bind="args">
        <template #visual>
          <img
            src="https://picsum.photos/seed/developer/380/320"
            alt="Developer illustration"
            style="border-radius: 24px;"
          />
        </template>
      </Banner>
    `,
  }),
};
