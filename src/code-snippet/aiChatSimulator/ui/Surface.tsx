import { CSSProperties, ElementType, ReactNode } from 'react';
import clsx from 'clsx';
import style from './Surface.module.scss';

/**
 * muted: a row or card on the figure's background. plain: the page surface. good, bad, warn and tool
 * tint the box in that color, to single one step out from the others. primary tints it as the
 * reader's own step.
 */
export type SurfaceTone = 'muted' | 'plain' | 'good' | 'bad' | 'warn' | 'tool' | 'primary';

interface SurfaceProps {
  tone?: SurfaceTone;
  /** none, the default for muted; solid in the tone's color; dashed for something done for the reader. */
  border?: 'none' | 'solid' | 'dashed';
  /** The element to render, e.g. 'li' in a list. */
  as?: ElementType;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}

/**
 * A box inside a figure: a row of a table-like figure, one step of a flow, a highlighted note. The
 * figure gives it its layout and padding; Surface gives it its background and border.
 */
export const Surface = ({
  tone = 'muted',
  border = 'none',
  as: Tag = 'div',
  className,
  style: inline,
  children,
}: SurfaceProps) => (
  <Tag
    className={clsx(style.surface, style[tone], border !== 'none' && style[border], className)}
    style={inline}
  >
    {children}
  </Tag>
);
