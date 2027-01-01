import React, { useState } from 'react';
import Link from '@docusaurus/Link';
import Translate, { translate } from '@docusaurus/Translate';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import { usePluginData } from '@docusaurus/useGlobalData';
import Layout from '@theme/Layout';
import Heading from '@theme/Heading';
import {
  aiSeriesPosts,
  type SeriesPost,
} from '@site/src/code-snippet/aiChatSimulator/series/series';
import style from './index.module.scss';

/** Label colors, ordered so neighbors differ in hue. */
const toneClasses = [style.blue, style.amber, style.green, style.purple, style.teal, style.pink];

/**
 * Gives each keyword one color, the same in the filter and on every post that has it. Keywords
 * take the colors in turn, in the order the list first shows them. A keyword skips a color that
 * another keyword of the same post already has, so the labels of one post never share a color
 * while it has no more keywords than there are colors. Two posts may share one.
 */
const assignTones = (posts: SeriesPost[]): Map<string, string> => {
  const tones = new Map<string, number>();

  posts
    .flatMap((post) => post.keywords)
    .forEach((keyword) => {
      if (tones.has(keyword)) {
        return;
      }
      const taken = new Set(
        posts
          .filter((post) => post.keywords.includes(keyword))
          .flatMap((post) => post.keywords.map((other) => tones.get(other))),
      );
      const candidates = toneClasses.map((_, step) => (tones.size + step) % toneClasses.length);
      tones.set(keyword, candidates.find((tone) => !taken.has(tone)) ?? candidates[0]);
    });

  return new Map([...tones].map(([keyword, tone]) => [keyword, toneClasses[tone]]));
};

interface AiSeriesPostsData {
  /** Each post's frontmatter `description`, keyed by its `slug`. See `src/plugins/aiSeriesPosts.js`. */
  descriptions: Record<string, string>;
}

/**
 * The "AI Guide" menu: the AI series posts in reading order, with each post's description.
 * A post shows up once it is both in `series.ts` and built, so a draft stays off the production
 * page the same way it stays off the site.
 *
 * The keyword filter is a side column on wide screens and sits between the header and the list
 * on narrow ones. It picks one keyword at a time. The posts that have it stay as
 * they are with that label filled in, and the rest are dimmed but still open when clicked.
 */
export default function AiGuide(): React.ReactElement {
  const { currentLocale } = useDocusaurusContext().i18n;
  const { descriptions } = usePluginData('ai-series-posts') as AiSeriesPostsData;
  const [selected, setSelected] = useState<string | null>(null);
  const lang = currentLocale === 'en' ? 'en' : 'ko';
  const posts = aiSeriesPosts.filter((post) => post.slug in descriptions);
  const tones = assignTones(posts);
  const keywords = [...tones.keys()];

  return (
    <Layout
      title={translate({ id: 'aiGuide.title', message: 'AI에게 일 잘 시키기' })}
      description={translate({
        id: 'aiGuide.description',
        message:
          'AI를 처음 사용하는 사람을 위해 AI Agent와 일할 때 알아두면 좋은 개념과 습관을 시나리오 예시로 하나씩 살펴보는 시리즈입니다.',
      })}
    >
      <main className={`container ${style.page} ${keywords.length > 0 ? style.withSide : ''}`}>
        <header className={style.header}>
          <Heading as="h1">
            <Translate id="aiGuide.title">AI에게 일 잘 시키기</Translate>
          </Heading>
          <p className={style.lead}>
            <Translate id="aiGuide.description">
              AI를 처음 사용하는 사람을 위해 AI Agent와 일할 때 알아두면 좋은 개념과 습관을 시나리오
              예시로 하나씩 살펴보는 시리즈입니다.
            </Translate>
          </p>
        </header>

        {keywords.length > 0 && (
          <div className={style.side}>
            <div
              className={style.filter}
              role="group"
              aria-label={translate({
                id: 'aiGuide.keywords.label',
                message: '키워드로 글 찾기',
                description: 'Accessible name of the keyword filter next to the series post list',
              })}
            >
              <div className={style.filterTitle} aria-hidden="true">
                <Translate
                  id="aiGuide.keywords.title"
                  description="Heading of the keyword filter next to the series post list"
                >
                  키워드
                </Translate>
              </div>
              <div className={style.filterList}>
                <button
                  type="button"
                  className={`${style.keyword} ${style.filterButton} ${style.neutral} ${
                    selected === null ? style.active : ''
                  }`}
                  aria-pressed={selected === null}
                  onClick={() => setSelected(null)}
                >
                  <Translate
                    id="aiGuide.keywords.all"
                    description="Filter button that shows every post again"
                  >
                    전체
                  </Translate>
                </button>
                {keywords.map((keyword) => (
                  <button
                    key={keyword}
                    type="button"
                    className={`${style.keyword} ${style.filterButton} ${tones.get(keyword)} ${
                      selected === keyword ? style.active : ''
                    }`}
                    aria-pressed={selected === keyword}
                    onClick={() => setSelected(selected === keyword ? null : keyword)}
                  >
                    {keyword}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        <ol className={style.list}>
          {posts.map((post, index) => (
            <li key={post.slug} className={style.item}>
              <Link
                to={`/${post.slug}`}
                className={`${style.card} ${
                  selected !== null && !post.keywords.includes(selected) ? style.dimmed : ''
                }`}
              >
                <span className={style.number} aria-hidden="true">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span className={style.body}>
                  <span className={style.title}>{post.title[lang]}</span>
                  <span className={style.description}>{descriptions[post.slug]}</span>
                  {post.keywords.length > 0 && (
                    <span className={style.keywords}>
                      {post.keywords.map((keyword) => (
                        <span
                          key={keyword}
                          className={`${style.keyword} ${tones.get(keyword)} ${
                            selected === keyword ? style.active : ''
                          }`}
                        >
                          {keyword}
                        </span>
                      ))}
                    </span>
                  )}
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </main>
    </Layout>
  );
}
