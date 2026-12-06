import clsx from 'clsx';
import { translate } from '@docusaurus/Translate';
import { formatTokens } from '../shared/format';
import { RereadDiagramData } from '../types';
import { FigurePanel, Legend } from '../ui';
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
    <FigurePanel>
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
      <Legend
        className={style.legend}
        items={[
          { label: data.legend.main, swatch: clsx(style.swatch, style.main) },
          { label: data.legend.other, swatch: clsx(style.swatch, style.other) },
        ]}
      />
    </FigurePanel>
  );
};
