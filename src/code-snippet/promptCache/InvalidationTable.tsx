import { FigurePanel, Legend, Surface } from '../aiChatSimulator/ui';
import { STATE_TONE, stateLegend } from './states';
import { InvalidationData } from './types';
import table from './table.module.scss';
import style from './InvalidationTable.module.scss';

/**
 * What happens to each part of the request after an event: read from the cache again, or computed
 * and written again. The columns run front to back, so a row turns from read to write at one point
 * and stays that way to the end.
 */
export const InvalidationTable = ({ data }: { data: InvalidationData }) => (
  <FigurePanel className={style.figure} note={data.note}>
    <Legend items={stateLegend(data.states, ['read', 'write'])} />
    <div className={style.scroll}>
      <table className={table.table}>
        <thead>
          <tr>
            <th scope="col">{data.event}</th>
            {data.columns.map((column) => (
              <th key={column} scope="col" className={style.column}>
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.rows.map((row) => (
            <tr key={row.event}>
              <th scope="row" className={style.event}>
                {row.event}
              </th>
              {row.cells.map((cell, index) => (
                <td key={index} className={style.cell}>
                  <Surface tone={STATE_TONE[cell.state]} border="solid" className={style.state}>
                    {cell.text}
                  </Surface>
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  </FigurePanel>
);
