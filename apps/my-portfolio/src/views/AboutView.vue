<script setup lang="ts">
const experience = [
  {
    role: 'Frontend Developer / IT Ops',
    company: 'Aleph-Labs Indonesia',
    period: 'Sep 2019 – Jun 2026',
    highlights: [
      'Built reusable frontend components with vanilla JavaScript, Pug, and SCSS.',
      'Integrated and tested features to improve load times and end-user performance.',
      'Provided L1 site reliability support, wrote maintenance SOPs, and automated CI/CD for XLSMART.',
      'Maintained frontend documentation and improved team knowledge transfer.',
    ],
  },
  {
    role: 'Digital Developer',
    company: 'PT. Aimia Loyalty Proprietary Indonesia',
    period: 'Mar 2018 – Mar 2019',
    highlights: [
      'Developed email direct marketing campaigns that drove a 15% increase in online sales for loyalty programs.',
      'Ran product loyalty campaigns that increased retail brand engagement by 20%.',
    ],
  },
  {
    role: 'Frontend Product Engineer',
    company: 'PT. Ruang Raya Indonesia (Ruangguru.com)',
    period: 'Sep 2016 – Dec 2017',
    highlights: [
      'Built responsive web applications for an online learning platform.',
      'Implemented design features and animations that reduced bounce rate by 15%.',
    ],
  },
  {
    role: 'Web Designer',
    company: 'SindoNews',
    period: 'Feb 2016 – Aug 2016',
    highlights: [
      'Maintained and evolved layouts for the SindoNews core platform.',
      'Launched a responsive website that increased traffic by at least 30%.',
      'Implemented an AngularJS widget-based design for Informasia and helped build a Wonderful Indonesia microsite.',
    ],
  },
];

const education = [
  {
    degree: 'Master of Science in Management Information System',
    school: 'Binus University',
    period: 'Sep 2022 – Jun 2025',
    details: [
      'GPA: 3.63 / 4.0',
      'Thesis: Effectiveness of Agile Project Management Tools for Managing Software Development Using F-AHP Method at XYZ Digital.',
    ],
  },
  {
    degree: 'Bachelor of Information Technology & Mathematics',
    school: 'Binus University',
    period: 'Sep 2009 – Aug 2015',
    details: [
      'Specialization in Artificial Intelligence.',
      'GPA: 2.31 / 4.0',
      'Thesis: Design of a vehicle license plate application using multi-frame super-resolution.',
    ],
  },
];

const skillGroups = [
  {
    title: 'Frontend Development',
    items: 'JavaScript, AngularJS, React, Pug, SCSS, responsive web design, SEO',
  },
  {
    title: 'DevOps & Cloud',
    items: 'Kubernetes, Docker, AWS, CI/CD automation, site reliability',
  },
  {
    title: 'IT Operations',
    items: 'L1 & L2 support, SOP documentation, infrastructure maintenance',
  },
];

const certifications = [
  'DataCamp — Data Science Certification (2021)',
  'AWS — Immersive Program (2022)',
  'Udemy — Kubernetes Mastery by Docker Captain (2023)',
  'Udemy — React Native by Stephen Grider',
];
</script>

<template>
  <main class="about">
    <header class="about__intro">
      <p class="about__eyebrow">ABOUT</p>
      <h1>Aulia Mahardika</h1>
      <p class="about__summary">
        Frontend Engineer with 7+ years of experience shipping scalable web
        applications and design systems. I combine UI development with DevOps
        automation, with measurable impact across media, education, and fintech.
      </p>
      <address class="about__contact">
        <a href="mailto:aulia.mahardika@live.com">aulia.mahardika@live.com</a>
        <a href="tel:+6281296006017">+62 812 9600 6017</a>
        <span>Jakarta, Indonesia</span>
      </address>
    </header>

    <section class="about__section">
      <h2>Work Experience</h2>
      <article
        v-for="job in experience"
        :key="job.company"
        class="about__entry"
      >
        <header class="about__entry-header">
          <div>
            <h3>{{ job.role }}</h3>
            <p class="about__muted">{{ job.company }}</p>
          </div>
          <p class="about__period">{{ job.period }}</p>
        </header>
        <ul>
          <li v-for="highlight in job.highlights" :key="highlight">
            {{ highlight }}
          </li>
        </ul>
      </article>
    </section>

    <section class="about__section">
      <h2>Education</h2>
      <article
        v-for="item in education"
        :key="item.degree"
        class="about__entry"
      >
        <header class="about__entry-header">
          <div>
            <h3>{{ item.degree }}</h3>
            <p class="about__muted">{{ item.school }}</p>
          </div>
          <p class="about__period">{{ item.period }}</p>
        </header>
        <ul>
          <li v-for="detail in item.details" :key="detail">{{ detail }}</li>
        </ul>
      </article>
    </section>

    <section class="about__section">
      <h2>Technical Skills</h2>
      <dl class="about__skills">
        <div v-for="group in skillGroups" :key="group.title">
          <dt>{{ group.title }}</dt>
          <dd>{{ group.items }}</dd>
        </div>
      </dl>
    </section>

    <section class="about__section about__section--last">
      <h2>More</h2>
      <h3>Certifications</h3>
      <ul>
        <li v-for="certification in certifications" :key="certification">
          {{ certification }}
        </li>
      </ul>
      <p><strong>Languages:</strong> English, Indonesian</p>
      <p>
        <strong>Interests:</strong> Competitive strategy gaming (MOBA/TCG),
        fiction, and culinary exploration.
      </p>
    </section>
  </main>
</template>

<style lang="scss" scoped>
.about {
  max-width: 900px;
  margin: 0 auto;
  padding: 64px 32px;
  color: #1a1a1a;
  line-height: 1.7;
}

.about__intro {
  padding-bottom: 36px;
  border-bottom: 1px solid #e9ecef;
}

.about__eyebrow {
  color: #e8590c;
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 0.12em;
}

.about__intro h1 {
  margin: 0;
  font-size: clamp(32px, 6vw, 48px);
  line-height: 1.15;
}

.about__summary {
  max-width: 720px;
  color: #495057;
  font-size: 17px;
}

.about__contact {
  display: flex;
  flex-wrap: wrap;
  gap: 12px 24px;
  font-size: 14px;
  font-style: normal;
  &__contact a {
    color: #c94d0a;
  }
}

.about__section {
  padding: 32px 0;
  border-bottom: 1px solid #e9ecef;

  &__section--last {
    border-bottom: 0;
  }
}

.about__section h2 {
  margin: 0 0 24px;
  font-size: 24px;
}

.about__section h3 {
  margin: 0;
  font-size: 17px;
}

.about__entry + .about__entry {
  margin-top: 28px;
}

.about__entry-header {
  display: flex;
  justify-content: space-between;
  gap: 16px;
}

.about__muted,
.about__period {
  margin: 4px 0;
  color: #6c757d;
}

.about__period {
  flex-shrink: 0;
  font-size: 14px;
}

.about ul {
  padding-left: 22px;
}

.about__skills {
  display: grid;
  gap: 16px;
  margin: 0;
}

.about__skills dt {
  font-weight: 700;
}

.about__skills dd {
  margin: 2px 0 0;
  color: #495057;
}

@media (max-width: 600px) {
  .about {
    padding: 40px 20px;
  }

  .about__entry-header {
    flex-direction: column;
    gap: 0;
  }
}
</style>
