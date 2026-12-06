import clsx from 'clsx';
import { ArrowRight, ShieldCheck } from 'lucide-react';
import { GateDiagramData } from '../types';
import simulator from '../ChatSimulator.module.scss';
import style from './GateDiagram.module.scss';

interface GateDiagramProps {
  data: GateDiagramData;
}

/**
 * Who decides on each kind of action in auto mode, one row per kind: the action, whether a judging
 * step looks at it, and what happens to it. Only the last kind is judged, and it is the only one
 * that can be blocked.
 */
export const GateDiagram = ({ data }: GateDiagramProps) => (
  <div className={clsx(simulator.simulator, style.diagram)}>
    {data.rows.map((row) => (
      <div key={row.action} className={style.row}>
        <div className={style.action}>
          <strong>{row.action}</strong>
          <span>{row.example}</span>
        </div>
        <ArrowRight size={16} className={style.arrow} aria-hidden />
        <div className={clsx(style.gate, row.judged && style.judged)}>
          {row.judged && <ShieldCheck size={14} aria-hidden />}
          {row.judged ? data.judge : data.pass}
        </div>
        <ArrowRight size={16} className={style.arrow} aria-hidden />
        <div className={style.outcomes}>
          {row.outcomes.map((outcome) => (
            <span key={outcome.text} className={clsx(style.outcome, style[outcome.tone])}>
              {outcome.text}
            </span>
          ))}
        </div>
      </div>
    ))}
  </div>
);
