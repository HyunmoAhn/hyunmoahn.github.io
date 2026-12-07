import { ArrowDown } from 'lucide-react';
import { Chip, FigurePanel, Surface } from '../aiChatSimulator/ui';
import { LayerCompareData } from './types';
import style from './LayerCompare.module.scss';

/**
 * What two coding agents put into one request, front to back. Both stacks use the same three group
 * names, which the later figures use as their columns.
 */
export const LayerCompare = ({ data }: { data: LayerCompareData }) => (
  <FigurePanel className={style.compare} note={data.note}>
    <div className={style.stacks}>
      {data.stacks.map((stack) => (
        <section key={stack.title} className={style.stack} aria-label={stack.title}>
          <header className={style.header}>
            <strong>{stack.title}</strong>
            <span className={style.sub}>{stack.note}</span>
          </header>
          <span className={style.end}>{data.front}</span>
          {stack.layers.map((layer) => (
            <Surface key={layer.group} className={style.layer}>
              <Chip tone="neutral" size="sm">
                {layer.group}
              </Chip>
              <span className={style.items}>{layer.items.join(' · ')}</span>
            </Surface>
          ))}
          <span className={style.end}>
            <ArrowDown size={12} aria-hidden="true" /> {data.back}
          </span>
        </section>
      ))}
    </div>
  </FigurePanel>
);
