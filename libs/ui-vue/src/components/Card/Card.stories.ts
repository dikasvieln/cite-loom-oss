import type { Meta, StoryObj } from '@storybook/vue3-vite';
import Card from './Card.vue';

const meta = {
  component: Card,
  title: 'Components/Card',
  tags: ['autodocs'],
  argTypes: {
    variant: {
      control: 'select',
      options: ['default', 'project', 'experience', 'process'],
    },
    icon: {
      control: 'select',
      options: ['', 'code', 'briefcase', 'bulb', 'puzzle', 'search', 'star', 'heart', 'user'],
    },
  },
  decorators: [
    () => ({
      template: '<div style="padding: 24px; background: #fafafa; min-height: 200px;"><story /></div>',
    }),
  ],
} satisfies Meta<typeof Card>;
export default meta;

type Story = StoryObj<typeof meta>;

export const Default: Story = {
  args: {
    title: 'Clean Code Advocate',
    description: 'Passionate about creating clean, efficient and scalable solutions with great user experiences.',
    icon: 'code',
  },
};

export const ProjectCard: Story = {
  args: {
    variant: 'project',
    title: 'BigBrains',
    description: 'E-learning platform with interactive courses, analytics and payments.',
    image: 'https://picsum.photos/seed/bigbrains/400/300',
    tags: ['Next.js', 'TypeScript', 'Tailwind'],
    href: '#',
    external: true,
    icon: 'bulb',
  },
};

export const ExperienceCard: Story = {
  args: {
    variant: 'experience',
    title: 'Web Developer',
    subtitle: 'CodeWings',
    description: 'Building scalable web applications and admin dashboards for clients.',
    dateRange: '2024 – Present',
    icon: 'briefcase',
    step: 1,
  },
};

export const ProcessCard: Story = {
  args: {
    variant: 'process',
    title: 'Discover',
    description: 'Understand the problem deeply.',
    step: 1,
    icon: 'search',
  },
};

export const ProjectCardGrid: Story = {
  args: { title: '' },
  render: () => ({
    components: { Card },
    template: `
      <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px; max-width: 960px;">
        <Card
          variant="project"
          title="BigBrains"
          description="E-learning platform with interactive courses, analytics and payments."
          image="https://picsum.photos/seed/brains/400/300"
          :tags="['Next.js', 'TypeScript', 'Tailwind']"
          href="#"
          :external="true"
          icon="bulb"
        />
        <Card
          variant="project"
          title="BoardInsight Lahore"
          description="Data visualization dashboard for BISE Lahore results (2016-2025)."
          image="https://picsum.photos/seed/board/400/300"
          :tags="['Next.js', 'Recharts', 'Node.js']"
          href="#"
          :external="true"
          icon="puzzle"
        />
        <Card
          variant="project"
          title="PGS Learning App"
          description="Secure learning app with DRM protection and role based access."
          image="https://picsum.photos/seed/pgs/400/300"
          :tags="['Next.js', 'MongoDB', 'Stripe']"
          href="#"
          :external="true"
          icon="code"
        />
      </div>
    `,
  }),
};

export const ExperienceTimeline: Story = {
  args: { title: '' },
  render: () => ({
    components: { Card },
    template: `
      <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 24px; max-width: 960px;">
        <Card
          variant="experience"
          title="Web Developer"
          subtitle="CodeWings"
          description="Building scalable web applications and admin dashboards for clients."
          dateRange="2024 – Present"
          icon="briefcase"
          :step="1"
        />
        <Card
          variant="experience"
          title="Full Stack Intern"
          subtitle="Various Projects"
          description="Worked on real-world projects and APIs using MERN stack."
          dateRange="2023 – 2024"
          icon="code"
          :step="2"
        />
        <Card
          variant="experience"
          title="Freelance Developer"
          subtitle="Self Employed"
          description="Delivered websites and solutions for startups and businesses."
          dateRange="2022 – 2023"
          icon="star"
          :step="3"
        />
      </div>
    `,
  }),
};

export const ProcessSteps: Story = {
  args: { title: '' },
  render: () => ({
    components: { Card },
    template: `
      <div style="display: grid; grid-template-columns: repeat(5, 1fr); gap: 16px; max-width: 960px;">
        <Card variant="process" title="Discover" description="Understand the problem deeply." :step="1" icon="search" />
        <Card variant="process" title="Design" description="Plan and craft simple solutions." :step="2" icon="bulb" />
        <Card variant="process" title="Develop" description="Write clean code and build features." :step="3" icon="code" />
        <Card variant="process" title="Deploy" description="Test thoroughly and launch." :step="4" icon="arrow-up-right" />
        <Card variant="process" title="Improve" description="Monitor, iterate and improve." :step="5" icon="star" />
      </div>
    `,
  }),
};
