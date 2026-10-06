<script setup lang="ts">
/**
 * HomeView demonstrates importing and using UI components from the
 * @org/ui-vue Storybook library inside a real Vue application.
 *
 * Components used: Banner, Card, Icon, Button
 */
import { Banner, Card, Icon, Button } from '@org/ui-vue';

const skills = [
  { name: 'JavaScript', icon: 'code' },
  { name: 'TypeScript', icon: 'typescript' },
  { name: 'React', icon: 'react' },
  { name: 'MongoDB', icon: 'mongodb' },
  { name: 'Git & GitHub', icon: 'github' },
];

const projects = [
  {
    title: 'BigBrains',
    description:
      'E-learning platform with interactive courses, analytics and payments.',
    image: 'https://picsum.photos/seed/bigbrains/400/300',
    tags: ['Next.js', 'TypeScript', 'Tailwind'],
    href: '#',
  },
  {
    title: 'BoardInsight Lahore',
    description:
      'Data visualization dashboard for BISE Lahore results (2016-2025).',
    image: 'https://picsum.photos/seed/board/400/300',
    tags: ['Next.js', 'Recharts', 'Node.js'],
    href: '#',
  },
  {
    title: 'PGS Learning App',
    description:
      'Secure learning app with DRM protection and role based access.',
    image: 'https://picsum.photos/seed/pgs/400/300',
    tags: ['Next.js', 'MongoDB', 'Stripe'],
    href: '#',
  },
];

const experiences = [
  {
    title: 'Web Developer',
    subtitle: 'CodeWings',
    description:
      'Building scalable web applications and admin dashboards for clients.',
    dateRange: '2024 – Present',
    step: 1,
  },
  {
    title: 'Full Stack Intern',
    subtitle: 'Various Projects',
    description: 'Worked on real-world projects and APIs using MERN stack.',
    dateRange: '2023 – 2024',
    step: 2,
  },
  {
    title: 'Freelance Developer',
    subtitle: 'Self Employed',
    description:
      'Delivered websites and solutions for startups and businesses.',
    dateRange: '2022 – 2023',
    step: 3,
  },
];

const processSteps = [
  { title: 'Discover', desc: 'Understand the problem deeply.', icon: 'search' },
  { title: 'Design', desc: 'Plan and craft simple solutions.', icon: 'bulb' },
  {
    title: 'Develop',
    desc: 'Write clean code and build features.',
    icon: 'code',
  },
  {
    title: 'Deploy',
    desc: 'Test thoroughly and launch.',
    icon: 'arrow-up-right',
  },
  { title: 'Improve', desc: 'Monitor, iterate and improve.', icon: 'star' },
];
</script>

<template>
  <div class="portfolio">
    <!-- ========== HERO BANNER ========== -->
    <Banner
      variant="hero"
      subtitle="Hi, I'm"
      heading="Aulia"
      heading-accent="Dika"
      description="Frontend Developer. I build digital products that solve real problems and create meaningful impact. From idea to deployment, I turn complex challenges into simple, beautiful solutions."
      primary-action="View My Work"
      primary-icon="arrow-right"
      secondary-action="Download CV"
      secondary-icon="download"
    >
      <template #visual>
        <img
          src="https://picsum.photos/seed/dev-hero/380/320"
          alt="Developer illustration"
          class="hero-image"
        />
      </template>
    </Banner>

    <!-- ========== ABOUT BANNER ========== -->
    <Banner
      id="about-me"
      variant="info"
      heading="About Me"
      description="Passionate about creating clean, efficient and scalable solutions with great user experiences. I love working with technologies that push the web forward."
      :tags="[
        { label: 'Problem Solver', icon: 'puzzle' },
        { label: 'Detail Oriented', icon: 'search' },
        { label: 'Clean Code Advocate', icon: 'code' },
        { label: 'Always Learning', icon: 'bulb' },
        { label: 'Team Player', icon: 'user' },
        { label: 'Curious Mind', icon: 'star' },
      ]"
    />

    <!-- ========== SKILLS ========== -->
    <section class="section">
      <h2 class="section__title">Skills & Technologies</h2>
      <div class="skills-grid">
        <div v-for="skill in skills" :key="skill.name" class="skill-item">
          <div class="skill-item__icon">
            <Icon :name="skill.icon" :size="28" color="#1a1a1a" />
          </div>
          <span class="skill-item__label">{{ skill.name }}</span>
        </div>
        <div class="skill-item">
          <div class="skill-item__icon">
            <Icon name="more-horizontal" :size="28" color="#1a1a1a" />
          </div>
          <span class="skill-item__label">More</span>
        </div>
      </div>
    </section>

    <!-- ========== SELECTED WORK ========== -->
    <section class="section">
      <div class="section__header">
        <h2 class="section__title">Selected Work</h2>
        <Button
          label="View All Projects"
          variant="link"
          size="md"
          icon-right="arrow-up-right"
        />
      </div>
      <div class="projects-grid">
        <Card
          v-for="project in projects"
          :key="project.title"
          variant="project"
          :title="project.title"
          :description="project.description"
          :image="project.image"
          :tags="project.tags"
          :href="project.href"
          :external="true"
        />
      </div>
    </section>

    <!-- ========== EXPERIENCE ========== -->
    <section class="section">
      <h2 class="section__title">Experience</h2>
      <div class="experience-grid">
        <Card
          v-for="exp in experiences"
          :key="exp.title"
          variant="experience"
          :title="exp.title"
          :subtitle="exp.subtitle"
          :description="exp.description"
          :date-range="exp.dateRange"
          icon="briefcase"
          :step="exp.step"
        />
      </div>
    </section>

    <!-- ========== MY PROCESS ========== -->
    <section class="section">
      <h2 class="section__title">My Process</h2>
      <div class="process-grid">
        <Card
          v-for="(step, i) in processSteps"
          :key="step.title"
          variant="process"
          :title="step.title"
          :description="step.desc"
          :step="i + 1"
          :icon="step.icon"
        />
      </div>
    </section>

    <!-- ========== CTA FOOTER BANNER ========== -->
    <Banner
      variant="cta"
      heading="Let's build something meaningful together."
      heading-accent="together."
      primary-action="Get in Touch"
      primary-icon="mail"
      :tags="[
        { label: 'alihamza.dev@gmail.com', icon: 'mail' },
        { label: '+92 312 3456789', icon: 'phone' },
        { label: 'Lahore, Pakistan', icon: 'location' },
      ]"
    />

    <!-- ========== FOOTER ========== -->
    <footer class="footer">
      <p>
        © 2024 Aulia Mahardika. All rights reserved.
        <span class="footer__heart">♥</span>
      </p>
    </footer>
  </div>
</template>

<style scoped>
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');

.portfolio {
  font-family:
    'Inter',
    'Segoe UI',
    system-ui,
    -apple-system,
    sans-serif;
  max-width: 1100px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 0;
  color: #1a1a1a;
}

.hero-image {
  border-radius: 24px;
  box-shadow: 0 12px 40px rgba(0, 0, 0, 0.1);
}

/* Sections */
.section {
  padding: 56px 48px;
  border-bottom: 1px solid #f1f3f5;
}

.section__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 32px;
}

.section__title {
  font-size: 28px;
  font-weight: 800;
  color: #1a1a1a;
  margin: 0 0 32px;
  letter-spacing: -0.5px;
}

.section__header .section__title {
  margin-bottom: 0;
}

/* Skills */
.skills-grid {
  display: flex;
  gap: 32px;
  flex-wrap: wrap;
  justify-content: center;
}

.skill-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  min-width: 80px;
}

.skill-item__icon {
  width: 56px;
  height: 56px;
  border-radius: 14px;
  border: 1.5px solid #e9ecef;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #fff;
  transition: all 0.2s ease;
}

.skill-item:hover .skill-item__icon {
  border-color: #e8590c;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(232, 89, 12, 0.15);
}

.skill-item__label {
  font-size: 12px;
  color: #6c757d;
  font-weight: 500;
}

/* Projects */
.projects-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24px;
}

/* Experience */
.experience-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 24px;
}

/* Process */
.process-grid {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 16px;
}

/* Footer */
.footer {
  text-align: center;
  padding: 24px;
  color: #868e96;
  font-size: 13px;
}

.footer__heart {
  color: #e8590c;
}

/* Responsive */
@media (max-width: 768px) {
  .section {
    padding: 40px 24px;
  }

  .projects-grid,
  .experience-grid {
    grid-template-columns: 1fr;
  }

  .process-grid {
    grid-template-columns: repeat(2, 1fr);
  }

  .section__header {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
}
</style>
