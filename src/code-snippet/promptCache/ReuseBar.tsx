import { FigurePanel, Legend, Surface } from '../aiChatSimulator/ui';
import { STATE_TONE, stateLegend } from './states';
import { ReuseBarData } from './types';
import style from './ReuseBar.module.scss';

/**
 * The same request with and without a cache, as one bar each. The bar is the input from front to
 * back; its parts show which tokens the model computes again and which it takes as stored.
 */
export const ReuseBar = ({ data }: { data: ReuseBarData }) => (
  <FigurePanel className={style.reuse} note={data.note}>
    <Legend items={stateLegend(data.states, ['plain', 'read', 'write'])} />
    {data.rows.map((row) => (
      <section key={row.title} className={style.row} aria-label={row.title}>
        <strong>{row.title}</strong>
        <div className={style.bar}>
          {row.parts.map((part) => (
            <Surface
              key={part.label}
              tone={STATE_TONE[part.state]}
              border={part.state === 'plain' ? 'none' : 'solid'}
              className={style.part}
              style={{ flexGrow: part.size }}
            >
              <span className={style.label}>{part.label}</span>
              <span className={style.note}>{part.note}</span>
            </Surface>
          ))}
        </div>
      </section>
    ))}
  </FigurePanel>
);
