import { ReactNode } from 'react';
import clsx from 'clsx';
import { Surface, SurfaceTone } from '../aiChatSimulator/ui';
import { sum } from './cost';
import style from './CostBars.module.scss';

export interface BarSegment {
  value: number;
  tone: SurfaceTone;
  /** Written inside the segment when it is wide enough to hold it. */
  label?: string;
}

export interface BarRow {
  label: ReactNode;
  /** What the whole bar adds up to, written at its right end. */
  total: ReactNode;
  segments: BarSegment[];
}

interface CostBarsProps {
  rows: BarRow[];
  /** The value a full-width bar stands for. Every row is drawn against it. */
  max: number;
  /** inline puts the label, the bar and the total on one line, for many short rows. */
  layout?: 'stacked' | 'inline';
  /** inline only: captions over the bars and over the totals. */
  head?: { bar: ReactNode; total: ReactNode };
  className?: string;
}

/** Keeps flex-grow above 1 in total: smaller sums would leave part of the bar unfilled. */
const GROW = 1000;

/** The smallest share of the full width at which a segment still shows its label. */
const LABEL_SHARE = 0.12;

/**
 * Horizontal bars on one scale, each cut into segments: requests by cost, a cost by what it was
 * spent on, a request by cached and new tokens. The reader compares lengths; the only numbers are
 * each row's total and the labels of the widest segments.
 */
export const CostBars = ({ rows, max, layout = 'stacked', head, className }: CostBarsProps) => (
  <div className={clsx(style.bars, style[layout], className)}>
    {head && layout === 'inline' && (
      <div className={clsx(style.row, style.head)}>
        <span />
        <span className={style.total}>{head.total}</span>
        <span>{head.bar}</span>
      </div>
    )}
    {rows.map((row, index) => (
      <div key={index} className={style.row}>
        <span className={style.label}>{row.label}</span>
        <strong className={style.total}>{row.total}</strong>
        <div className={style.track}>
          <div
            className={style.bar}
            style={{ width: `${(sum(row.segments.map((s) => s.value)) / max) * 100}%` }}
          >
            {row.segments
              .filter((segment) => segment.value > 0)
              .map((segment, position) => (
                <Surface
                  key={position}
                  tone={segment.tone}
                  border="solid"
                  className={style.segment}
                  style={{ flexGrow: (segment.value / max) * GROW }}
                >
                  {segment.label && segment.value / max >= LABEL_SHARE && segment.label}
                </Surface>
              ))}
          </div>
        </div>
      </div>
    ))}
  </div>
);
