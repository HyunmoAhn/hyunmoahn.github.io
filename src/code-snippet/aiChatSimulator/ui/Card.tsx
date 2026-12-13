import { ReactNode } from 'react';
import clsx from 'clsx';
import { LucideIcon } from 'lucide-react';
import motion from '../shared/motion.module.scss';
import style from './Card.module.scss';

/**
 * plain: something the app did, with a dashed border. primary: waits on the reader or comes from
 * the reader's own setup. warn: the chat itself changed, such as a compaction. tool: a figure about
 * the tool itself.
 */
export type CardTone = 'plain' | 'primary' | 'warn' | 'tool';

interface CardProps {
  icon: LucideIcon;
  title: ReactNode;
  tone?: CardTone;
  /** Spans the chat's width, for a card about the whole chat. */
  wide?: boolean;
  className?: string;
  children?: ReactNode;
}

/**
 * Something in the chat that is not a plain message: a tool call, a connection, a compaction, an
 * instruction file. An icon and a title on top, details under it.
 */
export const Card = ({
  icon: Icon,
  title,
  tone = 'plain',
  wide,
  className,
  children,
}: CardProps) => (
  <div className={clsx(style.card, style[tone], wide && style.wide, motion.enter, className)}>
    <div className={style.title}>
      <Icon size={14} aria-hidden="true" />
      <span>{title}</span>
    </div>
    {children}
  </div>
);

/** A muted line of detail under the title. */
export const CardBody = ({ children }: { children: ReactNode }) => (
  <div className={style.body}>{children}</div>
);

/** What happened to the card's request, as a chip on its own line: an answer or a verdict. */
export const CardStatus = ({ children }: { children: ReactNode }) => (
  <div className={style.status}>{children}</div>
);

/** Details as a list under the title. ordered numbers them, for steps done in that order. */
export const CardList = ({ children, ordered }: { children: ReactNode; ordered?: boolean }) => {
  const Tag = ordered ? 'ol' : 'ul';
  return <Tag className={style.list}>{children}</Tag>;
};
