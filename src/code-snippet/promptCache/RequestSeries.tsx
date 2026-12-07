import { Chip, FigurePanel, Legend, Surface } from '../aiChatSimulator/ui';
import { formatCount, formatUsd, sum, uncachedCost, usageCost } from './cost';
import { STATE_TONE, stateLegend } from './states';
import { CacheState, RequestSeriesData } from './types';
import style from './RequestSeries.module.scss';

/**
 * A few requests of one conversation side by side. Each sends everything the one before it sent
 * plus something new, so the blocks the previous request already had are read from the cache and
 * only the new ones are computed and written.
 */
export const RequestSeries = ({ data }: { data: RequestSeriesData }) => (
  <FigurePanel className={style.series} note={data.note}>
    <Legend items={stateLegend(data.states, ['read', 'write'])} />
    <div className={style.requests}>
      {data.requests.map((request, index) => {
        const cached = index === 0 ? 0 : data.requests[index - 1].blocks;
        const blocks = data.blocks.slice(0, request.blocks);
        const tokens = (from: number, to: number) =>
          sum(blocks.slice(from, to).map((block) => block.tokens));
        const usage = { read: tokens(0, cached), write: tokens(cached, blocks.length) };

        return (
          <section key={request.title} className={style.request} aria-label={request.title}>
            <strong className={style.title}>{request.title}</strong>
            {blocks.map((block, position) => {
              const state: CacheState = position < cached ? 'read' : 'write';
              return (
                <Surface
                  key={position}
                  tone={STATE_TONE[state]}
                  border="solid"
                  className={style.block}
                >
                  <span className={style.label}>{block.label}</span>
                  <span className={style.meta}>
                    {formatCount(block.tokens)} {data.labels.tokens} · {data.states[state]}
                  </span>
                </Surface>
              );
            })}
            <dl className={style.costs}>
              <div>
                <dt>{data.labels.cost}</dt>
                <dd>
                  <Chip tone="neutral">{formatUsd(usageCost(data.model.price, usage))}</Chip>
                </dd>
              </div>
              <div className={style.uncached}>
                <dt>{data.labels.uncached}</dt>
                <dd>{formatUsd(uncachedCost(data.model.price, usage))}</dd>
              </div>
            </dl>
          </section>
        );
      })}
    </div>
  </FigurePanel>
);
