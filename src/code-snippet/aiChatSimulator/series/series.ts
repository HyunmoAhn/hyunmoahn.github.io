export interface SeriesPost {
  /** The post's `slug` in frontmatter. The ko and en posts share it. */
  slug: string;
  title: { ko: string; en: string };
}

/**
 * Posts in the "AI에게 일 잘 시키기" series, in reading order. Add a post here only when it is
 * published: every post in the series shows this list, so a title here is visible to readers.
 */
export const aiSeriesPosts: SeriesPost[] = [
  {
    slug: 'working-with-ai-agent',
    title: { ko: '소개: 왜 그렇게 써야 할까', en: 'Intro: Why we use it this way' },
  },
];
