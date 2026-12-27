<script setup lang="ts">
const substackUrl = 'https://auliadika.substack.com/';

const articles = [
  {
    category: 'Frontend',
    title: 'Building UI systems that stay flexible',
    excerpt:
      'A practical look at reusable components, clear boundaries, and the small decisions that make a design system easier to evolve.',
    readTime: '6 min read',
  },
  {
    category: 'Engineering',
    title: 'What frontend engineering can learn from operations',
    excerpt:
      'Reliable interfaces depend on more than polished pixels. Documentation, observability, and thoughtful delivery matter too.',
    readTime: '5 min read',
  },
  {
    category: 'Performance',
    title: 'Making performance part of the design process',
    excerpt:
      'Why fast experiences begin with product choices and how teams can keep speed in view from the first sketch.',
    readTime: '4 min read',
  },
];
</script>

<template>
  <main class="blog">
    <header class="blog__header">
      <div>
        <p class="blog__eyebrow">WRITING & NOTES</p>
        <h1>Ideas worth sharing.</h1>
        <p class="blog__intro">
          Thoughts on frontend engineering, design systems, and building
          dependable digital experiences.
        </p>
      </div>
      <a
        class="blog__subscribe"
        :href="substackUrl"
        target="_blank"
        rel="noopener noreferrer"
      >
        Follow on Substack <span aria-hidden="true">↗</span>
      </a>
    </header>

    <div class="blog__layout">
      <section class="blog__feed" aria-labelledby="latest-heading">
        <div class="blog__section-heading">
          <h2 id="latest-heading">Latest stories</h2>
          <span> A growing collection </span>
        </div>

        <p class="blog__notice">
          This is a starter reading list. Articles will be loaded from the
          portfolio API when that integration is ready.
        </p>

        <article
          v-for="(article, index) in articles"
          :key="article.title"
          class="blog__article"
        >
          <div class="blog__article-copy">
            <p class="blog__category">{{ article.category }}</p>
            <h3>{{ article.title }}</h3>
            <p class="blog__excerpt">{{ article.excerpt }}</p>
            <p class="blog__meta">
              <span>Aulia Mahardika</span>
              <span aria-hidden="true">·</span>
              <span>{{ article.readTime }}</span>
            </p>
          </div>
          <div
            class="blog__article-mark"
            :class="`blog__article-mark--${index + 1}`"
            aria-hidden="true"
          >
            {{ String(index + 1).padStart(2, '0') }}
          </div>
        </article>
      </section>

      <aside class="blog__sidebar">
        <section class="blog__sidebar-card">
          <p class="blog__eyebrow">THE AUTHOR</p>
          <h2>Hi, I’m Aulia.</h2>
          <p>
            Frontend engineer exploring the craft of building useful,
            thoughtful, and reliable web experiences.
          </p>
          <RouterLink to="/about" class="blog__about-link">
            More about me <span aria-hidden="true">→</span>
          </RouterLink>
        </section>

        <section class="blog__sidebar-card blog__sidebar-card--topics">
          <p class="blog__eyebrow">TOPICS</p>
          <ul>
            <li>Frontend development</li>
            <li>Design systems</li>
            <li>Performance</li>
            <li>DevOps &amp; reliability</li>
          </ul>
        </section>

        <a
          class="blog__substack-card"
          :href="substackUrl"
          target="_blank"
          rel="noopener noreferrer"
        >
          <span class="blog__substack-label">Read beyond the feed</span>
          <strong>Find me on Substack</strong>
          <span class="blog__substack-arrow" aria-hidden="true">↗</span>
        </a>
      </aside>
    </div>
  </main>
</template>

<style lang="scss" scoped>
.blog {
  max-width: 1100px;
  margin: 0 auto;
  padding: 64px 48px 80px;
  color: #242424;
  font-family: 'Inter', 'Segoe UI', system-ui, -apple-system, sans-serif;
}

.blog__header {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 32px;
  padding-bottom: 40px;
  border-bottom: 1px solid #e6e6e6;
}

.blog__eyebrow {
  margin: 0 0 12px;
  color: #e8590c;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.13em;
}

.blog__header h1 {
  margin: 0;
  font-family: Georgia, 'Times New Roman', serif;
  font-size: clamp(40px, 6vw, 64px);
  font-weight: 500;
  letter-spacing: -0.045em;
  line-height: 1.05;
}

.blog__intro {
  max-width: 560px;
  margin: 16px 0 0;
  color: #6b6b6b;
  font-size: 16px;
  line-height: 1.7;
}

.blog__subscribe,
.blog__about-link {
  color: #c94d0a;
  font-size: 14px;
  font-weight: 600;
  text-decoration: none;
  white-space: nowrap;
}

.blog__subscribe {
  padding: 12px 18px;
  border: 1px solid #e8590c;
  border-radius: 999px;
}

.blog__subscribe:hover,
.blog__about-link:hover {
  color: #9e3b08;
}

.blog__layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 270px;
  gap: 64px;
  padding-top: 40px;
}

.blog__section-heading {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 16px;
}

.blog__section-heading h2 {
  margin: 0;
  font-family: Georgia, 'Times New Roman', serif;
  font-size: 24px;
  font-weight: 500;
}

.blog__section-heading span {
  color: #868686;
  font-size: 12px;
}

.blog__notice {
  margin: 0 0 4px;
  padding: 12px 14px;
  border-left: 2px solid #e8590c;
  background: #fff8f1;
  color: #6b625b;
  font-size: 12px;
  line-height: 1.6;
}

.blog__article {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  padding: 26px 0;
  border-bottom: 1px solid #e6e6e6;
}

.blog__article-copy {
  min-width: 0;
}

.blog__category {
  margin: 0 0 8px;
  color: #6b6b6b;
  font-size: 12px;
  font-weight: 600;
}

.blog__article h3 {
  margin: 0;
  font-family: Georgia, 'Times New Roman', serif;
  font-size: 23px;
  font-weight: 600;
  letter-spacing: -0.02em;
  line-height: 1.3;
}

.blog__excerpt {
  max-width: 640px;
  margin: 8px 0 12px;
  color: #6b6b6b;
  font-size: 14px;
  line-height: 1.65;
}

.blog__meta {
  display: flex;
  gap: 8px;
  margin: 0;
  color: #868686;
  font-size: 12px;
}

.blog__article-mark {
  display: grid;
  width: 72px;
  height: 72px;
  flex: 0 0 72px;
  place-items: center;
  border-radius: 50%;
  background: #f4e7dc;
  color: #9b4e29;
  font-family: Georgia, 'Times New Roman', serif;
  font-size: 23px;
}

.blog__article-mark--2 {
  border-radius: 12px;
  background: #e8eee8;
  color: #49624c;
}

.blog__article-mark--3 {
  border-radius: 12px 50% 12px 50%;
  background: #e9edf3;
  color: #53647b;
}

.blog__sidebar {
  display: flex;
  flex-direction: column;
  gap: 24px;
  align-self: start;
}

.blog__sidebar-card {
  padding-bottom: 24px;
  border-bottom: 1px solid #e6e6e6;
}

.blog__sidebar-card h2 {
  margin: 0 0 8px;
  font-family: Georgia, 'Times New Roman', serif;
  font-size: 22px;
  font-weight: 500;
}

.blog__sidebar-card > p:not(.blog__eyebrow) {
  margin: 0 0 14px;
  color: #6b6b6b;
  font-size: 13px;
  line-height: 1.7;
}

.blog__about-link {
  font-size: 13px;
}

.blog__sidebar-card--topics ul {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin: 0;
  padding: 0;
  list-style: none;
}

.blog__sidebar-card--topics li {
  padding: 7px 10px;
  border-radius: 999px;
  background: #f2f2f2;
  color: #555;
  font-size: 11px;
}

.blog__substack-card {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 18px;
  border-radius: 10px;
  background: #fff8f1;
  color: #242424;
  text-decoration: none;
}

.blog__substack-card:hover {
  background: #fff0e2;
}

.blog__substack-label {
  color: #6b6b6b;
  font-size: 11px;
}

.blog__substack-card strong {
  padding-right: 20px;
  font-family: Georgia, 'Times New Roman', serif;
  font-size: 17px;
}

.blog__substack-arrow {
  position: absolute;
  top: 16px;
  right: 16px;
  color: #c94d0a;
}

@media (max-width: 800px) {
  .blog__layout {
    grid-template-columns: minmax(0, 1fr);
    gap: 40px;
  }

  .blog__sidebar {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .blog__substack-card {
    grid-column: 1 / -1;
  }
}

@media (max-width: 600px) {
  .blog {
    padding: 40px 20px 56px;
  }

  .blog__header {
    align-items: flex-start;
    flex-direction: column;
    gap: 24px;
    padding-bottom: 28px;
  }

  .blog__layout {
    padding-top: 28px;
  }

  .blog__section-heading {
    align-items: flex-start;
    flex-direction: column;
    gap: 4px;
  }

  .blog__article {
    gap: 12px;
  }

  .blog__article h3 {
    font-size: 20px;
  }

  .blog__article-mark {
    width: 52px;
    height: 52px;
    flex-basis: 52px;
    font-size: 18px;
  }

  .blog__sidebar {
    grid-template-columns: minmax(0, 1fr);
  }

  .blog__substack-card {
    grid-column: auto;
  }
}
</style>