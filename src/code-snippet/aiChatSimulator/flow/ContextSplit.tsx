import clsx from 'clsx';
import { translate } from '@docusaurus/Translate';
import { formatTokens } from '../shared/format';
import { ContextBar, ContextSplitData, ContextSplitSide } from '../types';
import { a11y, Chip, FigurePanel, Legend } from '../ui';
import style from './ContextSplit.module.scss';

interface ContextSplitProps {
  data: ContextSplitData;
}

const total = (bar: ContextBar) => bar.parts.reduce((sum, part) => sum + part.tokens, 0);

const tokens = (count: number) =>
  translate(
    { id: 'aiChatSimulator.header.gauge.value', message: '{tokens} 토큰' },
    { tokens: formatTokens(count) },
  );

const Side = ({ side, data }: { side: ContextSplitSide; data: ContextSplitData }) => (
  <section className={style.side} aria-label={side.title}>
    <header className={style.title}>
      <strong>{side.title}</strong>
      <Chip tone={side.tone} size="sm" icon>
        {side.verdict}
      </Chip>
    </header>
    <div className={style.plot}>
      <span className={style.limit}>
        <span className={style.limitLabel}>{data.limit}</span>
      </span>
      <ul className={style.bars}>
        {side.bars.map((bar) => (
          <li
            key={bar.label}
            className={style.bar}
            style={{ height: `${Math.max((total(bar) / data.contextLimit) * 100, 2)}%` }}
          >
            {bar.parts.map((part, index) => (
              <span
                key={index}
                className={clsx(style.part, style[part.from])}
                style={{ flexGrow: part.tokens }}
              >
                {part.text}
              </span>
            ))}
            <span className={a11y.visuallyHidden}>
              {bar.label}: {tokens(total(bar))}
            </span>
          </li>
        ))}
      </ul>
    </div>
    <ul className={style.labels} aria-hidden="true">
      {side.bars.map((bar) => (
        <li key={bar.label}>
          <strong>{bar.label}</strong>
          <span>{tokens(total(bar))}</span>
          {bar.returns && <span className={style.returns}>{bar.returns}</span>}
        </li>
      ))}
    </ul>
  </section>
);

/**
 * Where what the AI read ends up, one bar per context. When the AI does the research itself, all of
 * it piles up in the chat. When it hands the research to subagents, each one reads in its own
 * context and the chat only gets the results, so the chat's own bar stays short.
 */
export const ContextSplit = ({ data }: ContextSplitProps) => (
  <FigurePanel className={style.split} note={data.note}>
    <Legend
      items={(['me', 'read', 'result'] as const).map((from) => ({
        label: data.legend[from],
        swatch: style[from],
      }))}
    />
    <div className={style.sides}>
      {data.sides.map((side) => (
        <Side key={side.title} side={side} data={data} />
      ))}
    </div>
  </FigurePanel>
);
