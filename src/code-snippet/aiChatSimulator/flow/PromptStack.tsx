import { ReactNode } from 'react';
import clsx from 'clsx';
import { LucideIcon } from 'lucide-react';
import { IconLabel, Surface, SurfaceTone } from '../ui';
import style from './PromptStack.module.scss';

interface PromptStackProps {
  /** What the boxes under it are, e.g. "AI가 받는 것". */
  label: ReactNode;
  className?: string;
  children: ReactNode;
}

/** A labeled column of boxes: the pieces of one message, or of everything the AI gets. */
export const PromptStack = ({ label, className, children }: PromptStackProps) => (
  <div className={clsx(style.stack, className)}>
    <span className={style.label}>{label}</span>
    {children}
  </div>
);

interface PromptPartProps {
  tone?: SurfaceTone;
  border?: 'none' | 'solid' | 'dashed';
  icon?: LucideIcon;
  /** What the piece is, e.g. a file name. Leave out for a piece that is only its text. */
  title?: ReactNode;
  /** Where the piece comes from or when it gets there, as a chip on the right. */
  tag?: ReactNode;
  /** A place where nothing is: centered text, grown to the height of what the other side has. */
  empty?: boolean;
  children?: ReactNode;
}

/** One piece in a PromptStack: an optional heading with a tag, and its text or lines. */
export const PromptPart = ({
  tone,
  border,
  icon,
  title,
  tag,
  empty,
  children,
}: PromptPartProps) => (
  <Surface tone={tone} border={border} className={clsx(style.part, empty && style.empty)}>
    {title && (
      <span className={style.head}>
        {icon ? (
          <IconLabel icon={icon} size="sm" muted>
            {title}
          </IconLabel>
        ) : (
          title
        )}
        {tag}
      </span>
    )}
    {children}
  </Surface>
);

/** The lines of a piece, one under another. */
export const PromptLines = ({ lines }: { lines: string[] }) => (
  <ul className={style.lines}>
    {lines.map((line) => (
      <li key={line}>{line}</li>
    ))}
  </ul>
);
