import { ReactNode } from 'react';
import clsx from 'clsx';
import { LucideIcon } from 'lucide-react';
import style from './IconLabel.module.scss';

interface IconLabelProps {
  icon: LucideIcon;
  /** sm for a caption over a card, md for a lane or pane heading. */
  size?: 'sm' | 'md';
  /** Muted text, for a label that names rather than says something. */
  muted?: boolean;
  /** Bold text, for a heading. */
  strong?: boolean;
  className?: string;
  children: ReactNode;
}

/** An icon and a few words beside it: a lane's name, a pane's title, a card's caption. */
export const IconLabel = ({
  icon: Icon,
  size = 'md',
  muted,
  strong,
  className,
  children,
}: IconLabelProps) => (
  <span
    className={clsx(
      style.label,
      style[size],
      muted && style.muted,
      strong && style.strong,
      className,
    )}
  >
    <Icon size={size === 'sm' ? 13 : 14} aria-hidden="true" />
    {children}
  </span>
);
