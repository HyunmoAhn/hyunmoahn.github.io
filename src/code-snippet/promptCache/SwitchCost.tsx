import { StaticChat } from '../aiChatSimulator/messages/StaticChat';
import { SideWindow } from '../aiChatSimulator/titlebar/SideWindow';
import { Chip, FigurePanel, Legend } from '../aiChatSimulator/ui';
import { CostBars } from './CostBars';
import { formatUsd, usageCost } from './cost';
import { STATE_TONE, stateLegend } from './states';
import { Model, SwitchCostData } from './types';
import style from './SwitchCost.module.scss';

const fill = (template: string, values: Record<string, string>) =>
  Object.entries(values).reduce((text, [key, value]) => text.replace(`{${key}}`, value), template);

/**
 * A chat where the reader switches to a cheaper model and sends one more request, and what that
 * request costs on each side: staying on the model whose cache is warm, against moving to one that
 * first has to store the whole conversation in its own cache. The bars are the tokens sent, the
 * same on both sides, so only their color and the cost beside them differ; the chip under each
 * pair says how much more the cheaper model costs.
 */
export const SwitchCost = ({ data }: { data: SwitchCostData }) => {
  const { context, output, labels } = data;
  const hit = (model: Model) => usageCost(model.price, { read: context, write: 0, output });
  const store = (model: Model) => usageCost(model.price, { read: 0, write: context, output });

  const pairs = data.pairs.map(({ stay, move }) => ({
    stay,
    move,
    stayed: hit(stay),
    moved: store(move),
  }));

  const label = (model: Model, tag: string) => (
    <>
      {model.name}{' '}
      <span className={style.tag}>
        {tag} · {fill(labels.price, { price: formatUsd(model.price.input, 0) })}
      </span>
    </>
  );

  return (
    <FigurePanel className={style.figure} note={data.note}>
      <div className={style.layout}>
        <SideWindow title={data.chatTitle} ariaLabel={data.chatTitle}>
          <StaticChat steps={data.chat} />
        </SideWindow>
        <div className={style.pairs}>
          {pairs.map((pair) => (
            <section key={pair.stay.name} className={style.pair}>
              <CostBars
                max={context}
                rows={[
                  {
                    label: label(pair.stay, labels.stay),
                    total: formatUsd(pair.stayed, 2),
                    segments: [
                      {
                        value: context,
                        tone: STATE_TONE.read,
                        label: `${labels.context} ${labels.hit}`,
                      },
                    ],
                  },
                  {
                    label: label(pair.move, labels.move),
                    total: formatUsd(pair.moved, 2),
                    segments: [
                      {
                        value: context,
                        tone: STATE_TONE.write,
                        label: `${labels.context} ${labels.store}`,
                      },
                    ],
                  },
                ]}
              />
              <Chip tone="warn" className={style.verdict}>
                {fill(labels.verdict, {
                  cheaper: `${Math.round(pair.stay.price.input / pair.move.price.input)}`,
                  times: (pair.moved / pair.stayed + 1e-9).toFixed(1),
                })}
              </Chip>
            </section>
          ))}
          <Legend
            items={stateLegend({ read: labels.hit, write: labels.resave, plain: '' }, [
              'read',
              'write',
            ])}
          />
        </div>
      </div>
    </FigurePanel>
  );
};
