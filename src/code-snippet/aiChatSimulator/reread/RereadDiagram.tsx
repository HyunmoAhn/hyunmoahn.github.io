import clsx from 'clsx';
import { translate } from '@docusaurus/Translate';
import { formatTokens } from '../shared/format';
import { RereadDiagramData } from '../types';
import simulator from '../ChatSimulator.module.scss';
import style from './RereadDiagram.module.scss';

interface RereadDiagramProps {
  data: RereadDiagramData;
}

/**
 * Rows of the chat the AI rereads before each reply. Every row starts from the first message, so
 * the rows grow and line up block by block.
 */
export const RereadDiagram = ({ data }: RereadDiagramProps) => {
  const columns = data.blocks.map((block) => `minmax(0, ${block.size ?? 1}fr)`).join(' ');

  return (
    <div className={clsx(simulator.simulator, style.diagram)}>
      <div className={style.rows}>
        {data.rows.map((row) => {
          const blocks = data.blocks.slice(0, row.count);
          const tokens = blocks.reduce((sum, block) => sum + block.tokens, 0);
          return (
            <div key={row.label} className={style.row}>
              <div className={style.label}>
                <span className={style.name}>{row.label}</span>
                <span className={style.tokens}>
                  {translate(
                    { id: 'aiChatSimulator.header.gauge.value', message: '{tokens} 토큰' },
                    { tokens: formatTokens(tokens) },
                  )}
                </span>
              </div>
              <div className={style.blocks} style={{ gridTemplateColumns: columns }}>
                {blocks.map((block, index) => (
                  <span
                    key={index}
                    className={clsx(style.block, block.main ? style.main : style.other)}
                  >
                    {block.text}
                  </span>
                ))}
              </div>
            </div>
          );
        })}
      </div>
      <div className={style.legend}>
        <span>
          <span className={clsx(style.swatch, style.main)} />
          {data.legend.main}
        </span>
        <span>
          <span className={clsx(style.swatch, style.other)} />
          {data.legend.other}
        </span>
      </div>
    </div>
  );
};
