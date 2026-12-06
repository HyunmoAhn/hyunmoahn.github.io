import { ReactNode } from 'react';
import clsx from 'clsx';
import motion from '../shared/motion.module.scss';
import style from './CueButton.module.scss';

interface CueButtonProps {
  /** The scenario waits for this button now. Only then does it glow and respond. */
  cued: boolean;
  onPress?: () => void;
  className?: string;
  children: ReactNode;
}

/**
 * A button that is part of the scene, such as copy, paste or approve. Every one is drawn so the
 * scene looks real, but only the one the scenario waits for glows and can be pressed; the others
 * stay inert, so the reader can only take the scripted path.
 */
export const CueButton = ({ cued, onPress, className, children }: CueButtonProps) => (
  <button
    type="button"
    className={clsx(style.button, cued && [style.cued, motion.attention], className)}
    onClick={cued ? onPress : undefined}
    aria-disabled={!cued}
  >
    {children}
  </button>
);
