import { Chip, FigurePanel, Legend, Surface } from '../aiChatSimulator/ui';
import { CostBars } from './CostBars';
import { formatUsd, usageCost } from './cost';
import { STATE_TONE, stateLegend } from './states';
import { RequestCompareData } from './types';
import style from './RequestCompare.module.scss';

/**
 * The same request sent two ways, for a few requests in a row: one bar per side, as long as the
 * input it carries and colored by what was a cache hit, with its cost beside it. The chip under
 * each request says how the last side's cost compares with the first's. Nothing plays.
 */
export const RequestCompare = ({ data }: { data: RequestCompareData }) => {
  const { price } = data.model;
  const max = Math.max(
    ...data.requests.flatMap((request) => request.usages.map((usage) => usage.read + usage.write)),
  );

  return (
    <FigurePanel className={style.figure} note={data.note}>
      <div className={style.requests}>
        {data.requests.map((request) => {
          const costs = request.usages.map((usage) => usageCost(price, usage));
          const [first, last] = [costs[0], costs[costs.length - 1]];
          return (
            <Surface
              key={request.title}
              as="section"
              tone="plain"
              border="solid"
              className={style.request}
            >
              <h4 className={style.title}>{request.title}</h4>
              <CostBars
                max={max}
                rows={request.usages.map((usage, index) => ({
                  label: (
                    <>
                      {data.sides[index]} <span className={style.tag}>{usage.tag}</span>
                    </>
                  ),
                  total: formatUsd(costs[index]),
                  segments: [
                    { value: usage.read, tone: STATE_TONE.read, label: usage.label },
                    { value: usage.write, tone: STATE_TONE.write },
                  ],
                }))}
              />
              <Chip tone={last > first ? 'warn' : 'good'} className={style.verdict}>
                {request.verdict
                  .replace('{times}', (last / first).toFixed(1))
                  .replace('{fraction}', `${Math.round(first / last)}`)}
              </Chip>
            </Surface>
          );
        })}
      </div>
      <Legend items={stateLegend(data.states, ['read', 'write'])} />
    </FigurePanel>
  );
};
