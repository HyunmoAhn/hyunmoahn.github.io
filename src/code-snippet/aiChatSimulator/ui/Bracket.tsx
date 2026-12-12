import { CSSProperties, ReactNode } from 'react';
import clsx from 'clsx';
import style from './Bracket.module.scss';

interface BracketProps {
  /** Where it sits in the figure's layout, e.g. its grid columns. */
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}

/** A bracket under a stretch of bars or spans, with the name of the work they make up. */
export const Bracket = ({ className, style: inline, children }: BracketProps) => (
  <span className={clsx(style.bracket, className)} style={inline}>
    {children}
  </span>
);
