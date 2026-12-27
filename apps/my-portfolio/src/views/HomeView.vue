<script setup lang="ts">
/**
 * HomeView demonstrates importing and using UI components from the
 * @org/ui-vue Storybook library inside a real Vue application.
 *
 * Components used: Banner, Card, Icon, Button
 */
import { Banner, Card, Icon } from '@org/ui-vue';

const skills = [
  { name: 'JavaScript', icon: 'code' },
  { name: 'AngularJS', icon: 'code' },
  { name: 'React', icon: 'react' },
  { name: 'Pug & SCSS', icon: 'code' },
  { name: 'Kubernetes', icon: 'code' },
  { name: 'Docker & AWS', icon: 'code' },
  { name: 'CI/CD', icon: 'arrow-up-right' },
];

const projects = [
  {
    title: 'Reusable Frontend Components',
    description:
      'Built reusable vanilla JavaScript, Pug, and SCSS components to reduce code redundancy across web applications.',
    tags: ['JavaScript', 'Pug', 'SCSS'],
  },
  {
    title: 'XLSMART CI/CD Automation',
    description:
      'Automated CI/CD pipelines and provided site reliability support, backed by clear maintenance procedures.',
    tags: ['CI/CD', 'Site Reliability', 'Documentation'],
  },
  {
    title: 'Ruangguru Learning Platform',
    description:
      'Developed responsive education experiences and design features that improved accessibility and reduced bounce rate.',
    tags: ['Frontend', 'Responsive Design', 'Education'],
  },
  {
    title: 'Informasia & Wonderful Indonesia',
    description:
      'Created an AngularJS widget-based design and collaborated on a user-friendly destination campaign microsite.',
    tags: ['AngularJS', 'Web Design', 'Media'],
  },
];

const experiences = [
  {
    title: 'Frontend Developer / IT Ops',
    subtitle: 'Aleph-Labs Indonesia',
    description:
      'Built reusable frontend components, improved page performance, supported site reliability, and automated CI/CD pipelines.',
    dateRange: 'Sep 2019 – Jun 2026',
    step: 1,
  },
  {
    title: 'Digital Developer',
    subtitle: 'PT. Aimia Loyalty Proprietary Indonesia',
    description:
      'Delivered email marketing campaigns that increased loyalty-program online sales and retail brand engagement.',
    dateRange: 'Mar 2018 – Mar 2019',
    step: 2,
  },
  {
    title: 'Frontend Product Engineer',
    subtitle: 'PT. Ruang Raya Indonesia (Ruangguru.com)',
    description:
      'Developed responsive learning-platform applications and design features, improving accessibility and reducing bounce rate.',
    dateRange: 'Sep 2016 – Dec 2017',
    step: 3,
  },
  {
    title: 'Web Designer',
    subtitle: 'SindoNews',
    description:
      'Evolved the core platform, launched a responsive website, and contributed to Informasia and Wonderful Indonesia projects.',
    dateRange: 'Feb 2016 – Aug 2016',
    step: 4,
  },
];

const impactHighlights = [
  {
    title: '40% faster page loads',
    desc: 'Cut page load times across web applications.',
    icon: 'arrow-up-right',
  },
  {
    title: 'Up to 30% better performance',
    desc: 'Improved user performance across media, edtech, and fintech.',
    icon: 'star',
  },
  // {
  //   title: '15% more online sales',
  //   desc: 'Supported loyalty programs with direct marketing campaigns.',
  //   icon: 'arrow-up-right',
  // },
  {
    title: '20% more brand engagement',
    desc: 'Grew retail engagement through product loyalty campaigns.',
    icon: 'user',
  },
  {
    title: '15% lower bounce rate',
    desc: 'Reduced bounce rate with new learning-platform design features.',
    icon: 'arrow-up-right',
  },
  {
    title: '30% more website traffic',
    desc: 'Improved traffic after launching a responsive website.',
    icon: 'arrow-up-right',
  },
];

const currentYear = new Date().getFullYear();

function openResume() {
  window.location.assign('http://aulia-dika-resume.netlify.app/');
}
</script>

<template>
  <div class="portfolio">
    <!-- ========== HERO BANNER ========== -->
    <Banner
      variant="hero"
      subtitle="Software Developer"
      heading="Aulia Mahardika"
      heading-accent="Mahardika"
      description="Software Developer with 7+ years of experience building scalable web applications and design systems. I combine UI engineering with DevOps automation to deliver faster, more reliable digital experiences."
      primary-action="View My Work"
      primary-icon="arrow-right"
      secondary-action="Download CV"
      secondary-icon="download"
      @secondary-click="openResume"
    >
      <template #visual>
        <img
          src="../assets/images/developer-ilustration.jpeg"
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
      description="Based in Bekasi, Indonesia, I work across frontend development and IT operations. My experience spans media, education, loyalty, and fintech, with a focus on reusable interfaces, performance, and dependable delivery."
      :tags="[
        { label: '7+ Years Experience', icon: 'briefcase' },
        { label: 'Frontend Engineering', icon: 'code' },
        { label: 'DevOps & CI/CD', icon: 'arrow-up-right' },
        { label: 'Bekasi, Indonesia', icon: 'location' },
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
        <h2 class="section__title">Selected Contributions</h2>
      </div>
      <div class="projects-grid">
        <Card
          v-for="project in projects"
          :key="project.title"
          variant="project"
          :title="project.title"
          :description="project.description"
          :tags="project.tags"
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
      <h2 class="section__title">Measurable Impact</h2>
      <div class="process-grid">
        <Card
          v-for="(highlight, i) in impactHighlights"
          :key="highlight.title"
          variant="process"
          :title="highlight.title"
          :description="highlight.desc"
          :step="i + 1"
          :icon="highlight.icon"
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
        { label: 'aulia.mahardika@live.com', icon: 'mail' },
        { label: '+62 812 9600 6017', icon: 'phone' },
        { label: 'Jakarta, Indonesia', icon: 'location' },
      ]"
    />

    <!-- ========== FOOTER ========== -->
    <footer class="footer">
      <p>
        © {{ currentYear }} Aulia Mahardika. All rights reserved.
        <span class="footer__heart">♥</span>
      </p>
    </footer>
  </div>
</template>

<style lang="scss" scoped>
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
  width: min(100%, 380px);
  aspect-ratio: 380 / 320;
  object-fit: cover;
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
