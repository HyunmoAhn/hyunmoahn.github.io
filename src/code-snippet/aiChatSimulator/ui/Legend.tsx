import { ReactNode } from 'react';
import clsx from 'clsx';
import style from './Legend.module.scss';

export interface LegendItem {
  label: ReactNode;
  /** The diagram's class that colors this swatch the way it colors the thing it stands for. */
  swatch: string;
}

interface LegendProps {
  items: LegendItem[];
  className?: string;
}

/** A row of color swatches with what each color means, under a diagram. */
export const Legend = ({ items, className }: LegendProps) => (
  <div className={clsx(style.legend, className)}>
    {items.map((item, index) => (
      <span key={index} className={style.item}>
        <span className={clsx(style.swatch, item.swatch)} aria-hidden="true" />
        {item.label}
      </span>
    ))}
  </div>
);
