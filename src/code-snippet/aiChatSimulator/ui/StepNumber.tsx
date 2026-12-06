import clsx from 'clsx';
import style from './StepNumber.module.scss';

/**
 * neutral: a plain step. strong: a step in the text color. primary: the reader's own step.
 * purple, green and red follow the colors the flow gives a step.
 */
export type StepNumberTone = 'neutral' | 'strong' | 'primary' | 'purple' | 'green' | 'red';

interface StepNumberProps {
  number: number;
  tone?: StepNumberTone;
  /** Smaller, for a number inside a compact label. */
  small?: boolean;
}

/**
 * The numbered circle in front of a step, shared by every flow diagram. Each tone pairs its
 * background with a text color that reads on it in both themes, so a diagram only picks a tone.
 */
export const StepNumber = ({ number, tone = 'neutral', small }: StepNumberProps) => (
  <span className={clsx(style.number, style[tone], small && style.small)}>{number}</span>
);
