import clsx from 'clsx';
import { Check, X } from 'lucide-react';
import { ActionLogData } from '../types';
import simulator from '../ChatSimulator.module.scss';
import style from './ActionLog.module.scss';

interface ActionLogProps {
  data: ActionLogData;
}

/**
 * What the AI actually did in a scenario, one row per request: what the reader said, what the AI
 * did, and what changed. Changes the reader did not ask for are red, so the gap between the
 * request and the result shows at a glance.
 */
export const ActionLog = ({ data }: ActionLogProps) => (
  <div className={clsx(simulator.simulator, style.log)}>
    <div className={clsx(style.row, style.head)}>
      <span>{data.headers.said}</span>
      <span>{data.headers.did}</span>
      <span>{data.headers.results}</span>
    </div>
    {data.rows.map((row, index) => (
      <div key={row.said} className={style.row}>
        <span className={style.said}>
          <span className={style.number}>{index + 1}</span>
          {row.said}
        </span>
        <span className={style.did}>{row.did}</span>
        <span className={style.results}>
          {row.results.map((result) => (
            <span key={result.text} className={clsx(style.result, style[result.tone])}>
              {result.tone === 'ok' ? <Check size={13} aria-hidden /> : <X size={13} aria-hidden />}
              {result.text}
            </span>
          ))}
        </span>
      </div>
    ))}
    {data.note && <p className={style.note}>{data.note}</p>}
  </div>
);
