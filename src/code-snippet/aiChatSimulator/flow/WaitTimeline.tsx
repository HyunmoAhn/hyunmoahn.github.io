import clsx from 'clsx';
import { Check } from 'lucide-react';
import { WaitTimelineData } from '../types';
import simulator from '../ChatSimulator.module.scss';
import style from './WaitTimeline.module.scss';

interface WaitTimelineProps {
  data: WaitTimelineData;
}

/**
 * What each chat did over the same stretch of time, one bar per chat. The chat-bubble color marks
 * a message the reader sent, green is the AI working, amber is the AI waiting for an approval. It shows how long a chat the reader is not looking at
 * sits on one approval request.
 */
export const WaitTimeline = ({ data }: WaitTimelineProps) => (
  <div className={clsx(simulator.simulator, style.timeline)}>
    {data.rows.map((row) => (
      <div key={row.label} className={style.row}>
        <span className={style.label}>{row.label}</span>
        <div className={style.bar}>
          {row.spans.map((span, index) => (
            <span
              key={index}
              className={clsx(style.span, style[span.kind])}
              style={{ flexGrow: span.size }}
            >
              {span.kind === 'done' && <Check size={13} aria-hidden />}
              {span.text}
            </span>
          ))}
        </div>
      </div>
    ))}
    <div className={style.legend}>
      <span className={clsx(style.key, style.ask)} />
      {data.legend.ask}
      <span className={clsx(style.key, style.work)} />
      {data.legend.work}
      <span className={clsx(style.key, style.wait)} />
      {data.legend.wait}
    </div>
    {data.note && <p className={style.note}>{data.note}</p>}
  </div>
);
