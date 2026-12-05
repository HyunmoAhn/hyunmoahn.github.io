export interface SeriesPost {
  /** The post's `slug` in frontmatter. The ko and en posts share it. */
  slug: string;
  title: { ko: string; en: string };
}

/**
 * Posts in the "AI에게 일 잘 시키기" series, in reading order. Every post in the series shows
 * this list, so a title here is visible to readers. A draft post listed here is left out of the
 * production build, so publishing a post that links to it fails the build on the broken link:
 * publish the posts in this list together, or remove the draft from the list first.
 */
export const aiSeriesPosts: SeriesPost[] = [
  {
    slug: 'working-with-ai-agent',
    title: { ko: '소개: 왜 그렇게 써야 할까', en: 'Intro: Why we use it this way' },
  },
  {
    slug: 'new-chat-per-topic',
    title: { ko: '주제마다 채팅 나누기', en: 'One chat per topic' },
  },
];
