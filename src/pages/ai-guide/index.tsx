import React from 'react';
import Link from '@docusaurus/Link';
import Translate, { translate } from '@docusaurus/Translate';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import { usePluginData } from '@docusaurus/useGlobalData';
import Layout from '@theme/Layout';
import Heading from '@theme/Heading';
import { aiSeriesPosts } from '@site/src/code-snippet/aiChatSimulator/series/series';
import style from './index.module.scss';

interface AiSeriesPostsData {
  /** Each post's frontmatter `description`, keyed by its `slug`. See `src/plugins/aiSeriesPosts.js`. */
  descriptions: Record<string, string>;
}

/**
 * The "AI Guide" menu: the AI series posts in reading order, with each post's description.
 * A post shows up once it is both in `series.ts` and built, so a draft stays off the production
 * page the same way it stays off the site.
 */
export default function AiGuide(): React.ReactElement {
  const { currentLocale } = useDocusaurusContext().i18n;
  const { descriptions } = usePluginData('ai-series-posts') as AiSeriesPostsData;
  const lang = currentLocale === 'en' ? 'en' : 'ko';
  const posts = aiSeriesPosts.filter((post) => post.slug in descriptions);

  return (
    <Layout
      title={translate({ id: 'aiGuide.title', message: 'AI에게 일 잘 시키기' })}
      description={translate({
        id: 'aiGuide.description',
        message:
          '흔히 듣는 AI Agent 사용법과 실제로 일하며 익힌 패턴을, 왜 그렇게 쓰는지와 함께 정리하는 시리즈입니다.',
      })}
    >
      <main className={`container ${style.page}`}>
        <header className={style.header}>
          <Heading as="h1">
            <Translate id="aiGuide.title">AI에게 일 잘 시키기</Translate>
          </Heading>
          <p className={style.lead}>
            <Translate id="aiGuide.description">
              흔히 듣는 AI Agent 사용법과 실제로 일하며 익힌 패턴을, 왜 그렇게 쓰는지와 함께
              정리하는 시리즈입니다.
            </Translate>
          </p>
          <p className={style.order}>
            <Translate id="aiGuide.order" description="Note above the series post list">
              위에서부터 차례로 읽는 순서입니다.
            </Translate>
          </p>
        </header>

        <ol className={style.list}>
          {posts.map((post, index) => (
            <li key={post.slug} className={style.item}>
              <Link to={`/${post.slug}`} className={style.card}>
                <span className={style.number} aria-hidden="true">
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span className={style.body}>
                  <span className={style.title}>{post.title[lang]}</span>
                  <span className={style.description}>{descriptions[post.slug]}</span>
                </span>
              </Link>
            </li>
          ))}
        </ol>
      </main>
    </Layout>
  );
}
