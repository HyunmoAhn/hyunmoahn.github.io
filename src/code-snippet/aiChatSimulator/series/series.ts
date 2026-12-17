export interface SeriesPost {
  /** The post's `slug` in frontmatter. The ko and en posts share it. */
  slug: string;
  /**
   * The post's `title` in frontmatter, so a post has one name in its heading, the blog sidebar
   * and this list. The series name is left out: `SeriesLabel` shows it above the heading. The
   * intro is the exception: its title is the series name, so the list calls it "series intro".
   */
  title: { ko: string; en: string };
  /**
   * The terms a reader who already knows AI tools would call this post's subject, e.g. `mcp`.
   * The `/ai-guide` page shows them as labels under the description, so that reader can find a
   * post by the term. Lowercase, and the same in both locales.
   */
  keywords: string[];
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
    title: { ko: '시리즈 소개', en: 'Series intro' },
    keywords: [],
  },
  {
    slug: 'new-chat-per-topic',
    title: {
      ko: '주제가 바뀌면 왜 새 채팅을 열까',
      en: 'Why Start a New Chat When the Topic Changes',
    },
    keywords: ['context window'],
  },
  {
    slug: 'web-chat-vs-desktop-app',
    title: {
      ko: '웹 채팅 대신 왜 데스크톱 앱을 쓸까',
      en: 'Why Use a Desktop App Instead of Web Chat',
    },
    keywords: ['desktop app', 'cli'],
  },
  {
    slug: 'auto-mode',
    title: { ko: '승인을 왜 자동 모드에 맡길까', en: 'Why Leave Approvals to Auto Mode' },
    keywords: ['auto mode'],
  },
  {
    slug: 'connect-tools',
    title: {
      ko: 'AI는 왜 도구를 연결해야 할 수 있는 게 많아질까',
      en: 'Why AI Can Do More Once Tools Are Connected',
    },
    keywords: ['tools', 'mcp'],
  },
  {
    slug: 'harness',
    title: {
      ko: 'AI에게 왜 결과를 직접 확인하게 할까',
      en: 'Why Let AI Check Its Own Work',
    },
    keywords: ['harness'],
  },
  {
    slug: 'compact',
    title: {
      ko: '앱이 알아서 요약하는데 왜 compact를 내가 직접 할까',
      en: 'Why Compact the Chat Yourself When the App Does It for You',
    },
    keywords: ['compact', 'context window'],
  },
  {
    slug: 'agents-md',
    title: {
      ko: '매번 하는 말을 왜 AGENTS.md에 적어 둘까',
      en: 'Why Write What You Keep Repeating into AGENTS.md',
    },
    keywords: ['agents.md', 'claude.md', 'instructions'],
  },
  {
    slug: 'skills',
    title: {
      ko: '매번 하는 일을 왜 스킬로 만들어 둘까',
      en: 'Why Turn Work You Keep Repeating into a Skill',
    },
    keywords: ['skills', 'skill.md'],
  },
  {
    slug: 'subagents',
    title: {
      ko: '자료 조사를 왜 subagent에게 맡길까',
      en: 'Why Hand Research to a Subagent',
    },
    keywords: ['subagent', 'context window'],
    draft: true,
  },
];

/** The first post introduces the series. The series label on every other post links to it. */
export const aiSeriesIntro = aiSeriesPosts[0];

export const isAiSeriesPost = (slug: string | undefined): boolean =>
  aiSeriesPosts.some((post) => post.slug === slug);
