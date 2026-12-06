import { ReactNode } from 'react';
import clsx from 'clsx';
import simulator from '../ChatSimulator.module.scss';
import style from './FigurePanel.module.scss';

interface FigurePanelProps {
  /** The diagram's own layout, such as its gap between rows. */
  className?: string;
  /** One muted line under the diagram, e.g. what the reader should notice. */
  note?: ReactNode;
  children: ReactNode;
}

/**
 * The frame every still diagram sits in: the simulator's colors, a bordered surface and an optional
 * note under it. A diagram only lays out what goes inside.
 */
export const FigurePanel = ({ className, note, children }: FigurePanelProps) => (
  <div className={clsx(simulator.simulator, style.panel, className)}>
    {children}
    {note && <p className={style.note}>{note}</p>}
  </div>
);
