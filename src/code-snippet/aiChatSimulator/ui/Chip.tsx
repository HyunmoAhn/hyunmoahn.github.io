import { ReactNode } from 'react';
import clsx from 'clsx';
import { Check, X } from 'lucide-react';
import style from './Chip.module.scss';

/**
 * good: went as asked. bad: went wrong or was not asked for. warn: waits on the reader. tool: a
 * tool or the AI acting. neutral: a plain fact.
 */
export type ChipTone = 'good' | 'bad' | 'warn' | 'tool' | 'neutral';

interface ChipProps {
  tone: ChipTone;
  /**
   * soft, the default: tinted background. solid: filled, for a finished state such as a sent reply.
   * text: colored text only, for a tag beside other text.
   */
  variant?: 'soft' | 'solid' | 'text';
  /** sm fits a tag into a list row or a card corner. */
  size?: 'md' | 'sm';
  /** true puts a check in front of a good chip and a cross in front of a bad one; or pass an icon. */
  icon?: boolean | ReactNode;
  className?: string;
  children: ReactNode;
}

/**
 * A short status or result: a check that passed, a change nobody asked for, a reply waiting, what
 * auto mode did. Every figure and message colors these the same way, so a result reads the same
 * wherever it appears.
 */
export const Chip = ({
  tone,
  variant = 'soft',
  size = 'md',
  icon,
  className,
  children,
}: ChipProps) => (
  <span className={clsx(style.chip, style[tone], style[variant], style[size], className)}>
    {icon === true && tone === 'good' && <Check size={12} aria-hidden="true" />}
    {icon === true && tone === 'bad' && <X size={12} aria-hidden="true" />}
    {icon !== true && icon}
    {children}
  </span>
);
