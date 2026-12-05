import Link from '@docusaurus/Link';
import Translate, { translate } from '@docusaurus/Translate';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';
import { useBlogPost } from '@docusaurus/plugin-content-blog/client';
import { aiSeriesPosts } from './series';
import style from './SeriesList.module.scss';

/** Drafts are listed only on the dev server; the production build has no page to link to. */
const posts = aiSeriesPosts.filter((post) => !post.draft || process.env.NODE_ENV !== 'production');

export interface SeriesListProps {
  /** Wraps the list in a titled box, for a spot that has no heading of its own. */
  boxed?: boolean;
}

/**
 * The series' post list. The post showing it is read from the blog post context and marked
 * instead of linked, so a post only places `<SeriesList />` and never repeats its own slug.
 * Renders nothing until another post besides the current one is in `aiSeriesPosts`, so a post
 * can hold the spot before the rest of the series is published.
 */
export const SeriesList = ({ boxed }: SeriesListProps) => {
  const { currentLocale } = useDocusaurusContext().i18n;
  const current = useBlogPost().metadata.frontMatter.slug;
  const lang = currentLocale === 'en' ? 'en' : 'ko';

  if (!posts.some((post) => post.slug !== current)) {
    return null;
  }

  const list = (
    <ol className={style.list}>
      {posts.map((post) => (
        <li key={post.slug}>
          {post.slug === current ? (
            <span className={style.current}>
              {post.title[lang]}{' '}
              <Translate
                id="aiChatSimulator.series.current"
                description="Marks the post being read"
              >
                (현재 글)
              </Translate>
            </span>
          ) : (
            <Link to={`/${post.slug}`}>{post.title[lang]}</Link>
          )}
        </li>
      ))}
    </ol>
  );

  if (!boxed) {
    return list;
  }

  return (
    <nav
      className={style.box}
      aria-label={translate({
        id: 'aiChatSimulator.series.title',
        message: 'AI에게 일 잘 시키기 시리즈',
      })}
    >
      <div className={style.title}>
        <Translate id="aiChatSimulator.series.title">AI에게 일 잘 시키기 시리즈</Translate>
      </div>
      {list}
    </nav>
  );
};
