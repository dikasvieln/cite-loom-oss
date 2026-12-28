export interface BlogArticle {
  slug: string;
  category: string;
  title: string;
  excerpt: string;
  readTime: string;
  publishedAt: string;
  paragraphs: string[];
}

export const articles: BlogArticle[] = [
  {
    slug: 'building-flexible-ui-systems',
    category: 'Frontend',
    title: 'Building UI systems that stay flexible',
    excerpt:
      'A practical look at reusable components, clear boundaries, and the small decisions that make a design system easier to evolve.',
    readTime: '6 min read',
    publishedAt: 'May 14, 2025',
    paragraphs: [
      'A useful UI system is not a collection of components frozen in time. It is a set of deliberate boundaries that lets a product grow without making every new page feel like a one-off.',
      'Start with the patterns people use repeatedly, give those patterns clear responsibilities, and keep their inputs small. When a component needs to know too much about its surroundings, the boundary is usually in the wrong place.',
      'The goal is not abstraction for its own sake. A system stays flexible when it makes common work easy while leaving room for the product-specific details that make an experience feel considered.',
    ],
  },
  {
    slug: 'frontend-engineering-and-operations',
    category: 'Engineering',
    title: 'What frontend engineering can learn from operations',
    excerpt:
      'Reliable interfaces depend on more than polished pixels. Documentation, observability, and thoughtful delivery matter too.',
    readTime: '5 min read',
    publishedAt: 'April 28, 2025',
    paragraphs: [
      'A dependable interface is the result of more than a successful build. It also depends on how teams observe, release, and recover the software they ship.',
      'Operational habits help frontend teams make user-facing failures visible and keep releases reversible. Useful logs, clear ownership, and a small set of health signals reduce the time between a problem appearing and someone understanding it.',
      'Treating delivery as part of the product helps teams move quickly without making reliability an afterthought.',
    ],
  },
  {
    slug: 'performance-as-a-design-practice',
    category: 'Performance',
    title: 'Making performance part of the design process',
    excerpt:
      'Why fast experiences begin with product choices and how teams can keep speed in view from the first sketch.',
    readTime: '4 min read',
    publishedAt: 'April 10, 2025',
    paragraphs: [
      'Performance is shaped by product decisions long before a bundle is measured. The amount of content on a page, the behavior of an interaction, and the assets a design depends on all affect how quickly the experience feels ready.',
      'Bring performance into design reviews with concrete questions: what must be available first, what can wait, and what feedback should a person see while work is happening?',
      'These early choices make later optimization more focused and help the whole team protect a responsive experience.',
    ],
  },
];
