import { ReactNode } from 'react';
import { Window } from '../ui';
import { TitleBar } from './TitleBar';

interface SideWindowProps {
  title: ReactNode;
  ariaLabel: string;
  className?: string;
  children: ReactNode;
}

/**
 * Another app next to the chat, such as the reader's files or mail: a window with a title bar and
 * no playback controls. The pane only fills in what the app shows.
 */
export const SideWindow = ({ title, ariaLabel, className, children }: SideWindowProps) => (
  <Window ariaLabel={ariaLabel} className={className}>
    <TitleBar title={title} align="start" />
    {children}
  </Window>
);
