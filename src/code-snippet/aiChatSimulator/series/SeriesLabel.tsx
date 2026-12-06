import Link from '@docusaurus/Link';
import Translate from '@docusaurus/Translate';
import { useBlogPost } from '@docusaurus/plugin-content-blog/client';
import { aiSeriesIntro, isAiSeriesPost } from './series';
import style from './SeriesLabel.module.scss';

/**
 * A small line above a series post's title, so the title itself can leave the series name out.
 * Posts in `aiSeriesPosts` get it on their page and in post lists. On the intro, whose title is
 * the series name, it says "series intro" instead; elsewhere it links to the intro.
 * Renders nothing for any other post.
 */
export const SeriesLabel = () => {
  const { slug } = useBlogPost().metadata.frontMatter;

  if (!isAiSeriesPost(slug)) {
    return null;
  }

  if (slug === aiSeriesIntro.slug) {
    return (
      <p className={style.label}>
        <Translate
          id="aiChatSimulator.series.label.intro"
          description="Label above the series intro's title"
        >
          시리즈 소개
        </Translate>
      </p>
    );
  }

  return (
    <p className={style.label}>
      <Link to={`/${aiSeriesIntro.slug}`}>
        <Translate
          id="aiChatSimulator.series.label"
          description="Series name above a series post's title"
        >
          AI에게 일 잘 시키기
        </Translate>
      </Link>
    </p>
  );
};
