import { ReactNode } from 'react';
import Link from '@docusaurus/Link';
import style from './Cite.module.scss';

export interface Source {
  title: string;
  url: string;
  /** Where it comes from, e.g. "Claude 문서". Shown after the title in the reference list. */
  note?: string;
}

export interface CiteProps {
  to: Source;
  /** Link text to use instead of the source title, when the sentence already names the source. */
  children?: ReactNode;
  /** Filled in at build time by `src/remark/citeNumbers.js`. Do not write these by hand. */
  n?: string;
  first?: boolean;
}

/**
 * A numbered citation. The number follows the order in which sources first appear in the post.
 * The first mention shows the title with the number, later mentions show the number only.
 */
export const Cite = ({ to, children, n, first }: CiteProps) => {
  const number = n ? <span className={style.number}>[{n}]</span> : null;

  if (children) {
    return (
      <Link className={style.cite} href={to.url}>
        {children} {number}
      </Link>
    );
  }

  if (first || !number) {
    return (
      <>
        (
        <Link className={style.cite} href={to.url}>
          {to.title} {number}
        </Link>
        )
      </>
    );
  }

  return (
    <Link className={style.cite} href={to.url} title={to.title}>
      {number}
    </Link>
  );
};

export interface ReferencesProps {
  refs: Record<string, Source>;
  /** Filled in at build time by `src/remark/citeNumbers.js`. Do not write this by hand. */
  order?: string;
}

/** The reference list. Cited sources come first in citation order, the rest follow as declared. */
export const References = ({ refs, order = '' }: ReferencesProps) => {
  const cited = order.split(',').filter((key) => key in refs);
  const keys = [...cited, ...Object.keys(refs).filter((key) => !cited.includes(key))];

  return (
    <ol className={style.references}>
      {keys.map((key, index) => (
        <li key={key}>
          <span className={style.number}>[{index + 1}]</span>
          <span>
            <Link className={style.cite} href={refs[key].url}>
              {refs[key].title}
            </Link>
            {refs[key].note && ` (${refs[key].note})`}
          </span>
        </li>
      ))}
    </ol>
  );
};
