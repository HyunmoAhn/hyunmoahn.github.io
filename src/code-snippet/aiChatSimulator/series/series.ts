export interface SeriesPost {
  /** The post's `slug` in frontmatter. The ko and en posts share it. */
  slug: string;
  title: { ko: string; en: string };
  /** Same as `draft: true` in the post. Listed only on the dev server, like the post itself. */
  draft?: boolean;
}

/**
 * Posts in the "AI에게 일 잘 시키기" series, in reading order. Every post in the series shows
 * this list, so a title here is visible to readers. Mark a draft post with `draft: true`: the
 * production build leaves it out of the list, as it leaves the post out of the site. Remove the
 * flag when the post goes out, and its English post has to exist by then.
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
  {
    slug: 'web-chat-vs-desktop-app',
    title: { ko: '웹 채팅 대신 데스크톱 앱 쓰기', en: 'A desktop app instead of web chat' },
    draft: true,
  },
];
