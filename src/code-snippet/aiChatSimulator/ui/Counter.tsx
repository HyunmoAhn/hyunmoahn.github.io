import { ReactNode } from 'react';
import clsx from 'clsx';
import style from './Counter.module.scss';

interface CounterProps {
  label: ReactNode;
  value: ReactNode;
  /**
   * The color the number takes once it counts something. bad, the default, is for work the reader
   * did by hand; good is for work the AI did itself.
   */
  tone?: 'bad' | 'good';
  /** Colors the number. Leave out to color it only when it is a number above zero. */
  counted?: boolean;
}

/** A label and a number the scenario keeps counting, such as how many times the reader pasted. */
export const Counter = ({ label, value, tone = 'bad', counted }: CounterProps) => {
  const colored = counted ?? (typeof value === 'number' && value > 0);
  return (
    <span className={style.counter}>
      {label} <strong className={clsx(style.value, colored && style[tone])}>{value}</strong>
    </span>
  );
};

/** Several counters on one line that wraps. */
export const Counters = ({ children, className }: { children: ReactNode; className?: string }) => (
  <span className={clsx(style.counters, className)}>{children}</span>
);
