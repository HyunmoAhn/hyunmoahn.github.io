import clsx from 'clsx';
import { ActionLogData } from '../types';
import { Chip, FigurePanel, StepNumber, Surface } from '../ui';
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
  <FigurePanel className={style.log} note={data.note}>
    <div className={clsx(style.row, style.head)}>
      <span>{data.headers.said}</span>
      <span>{data.headers.did}</span>
      <span>{data.headers.results}</span>
    </div>
    {data.rows.map((row, index) => (
      <Surface key={row.said} className={style.row}>
        <span className={style.said}>
          <StepNumber number={index + 1} />
          {row.said}
        </span>
        <span className={style.did}>{row.did}</span>
        <span className={style.results}>
          {row.results.map((result) => (
            <Chip key={result.text} tone={result.tone === 'ok' ? 'good' : 'bad'} icon>
              {result.text}
            </Chip>
          ))}
        </span>
      </Surface>
    ))}
  </FigurePanel>
);
