import { ReactNode } from 'react';
import clsx from 'clsx';
import style from './Window.module.scss';

interface WindowProps {
  /** Names the window for screen readers when it is not the chat itself, e.g. "내 메일함". */
  ariaLabel?: string;
  className?: string;
  children: ReactNode;
}

/**
 * An app window: a bordered, rounded frame that clips what is inside. The chat, a side pane and a
 * still chat in a figure all sit in one; the window's bar goes in as its first child.
 */
export const Window = ({ ariaLabel, className, children }: WindowProps) => (
  <section className={clsx(style.window, className)} aria-label={ariaLabel}>
    {children}
  </section>
);
