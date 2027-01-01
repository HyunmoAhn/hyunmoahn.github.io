import clsx from 'clsx';
import { translate } from '@docusaurus/Translate';
import { formatTokens } from '../shared/format';
import { ContextChartData, ContextChartRow, ContextColumn } from '../types';
import { a11y, Bracket, Chip, Counter, Counters, FigurePanel, Legend, LegendItem } from '../ui';
import style from './ContextChart.module.scss';

interface ContextChartProps {
  data: ContextChartData;
}

const barClass = (column: ContextColumn) => {
  if (column.full) return style.full;
  if (column.compact) return style[column.compact];
  if (column.bad) return style.bad;
  return undefined;
};

/** The tag over a bar that stands out: a summary, or the step that found no room left. */
const Mark = ({
  column,
  legend,
}: {
  column: ContextColumn;
  legend: ContextChartData['legend'];
}) => {
  if (column.full)
    return (
      <Chip tone="bad" size="sm" className={clsx(style.mark, style.markEnd)}>
        {legend.full}
      </Chip>
    );
  if (column.compact)
    return (
      <Chip tone={column.compact === 'app' ? 'warn' : 'good'} size="sm" className={style.mark}>
        {column.compact === 'app' ? legend.appMark : legend.meMark}
      </Chip>
    );
  return null;
};

const Row = ({ row, data }: { row: ContextChartRow; data: ContextChartData }) => {
  const grid = { gridTemplateColumns: `repeat(${row.columns.length}, minmax(0, 1fr))` };
  const line = data.autoCompactAt;
  return (
    <section className={style.row} aria-label={row.title}>
      <header className={style.title}>
        <strong>{row.title}</strong>
        <Chip tone={row.tone} size="sm" icon>
          {row.verdict}
        </Chip>
      </header>
      <div className={style.plot}>
        {line === undefined ? (
          <span className={clsx(style.line, style.limit)} style={{ bottom: '100%' }}>
            <span className={style.lineLabel}>{data.legend.line}</span>
          </span>
        ) : (
          <span className={clsx(style.line, style.auto)} style={{ bottom: `${line * 100}%` }}>
            <span className={style.lineLabel}>{data.legend.line}</span>
          </span>
        )}
        <ol className={style.bars} style={grid}>
          {row.columns.map((column, index) => (
            <li
              key={index}
              className={clsx(style.bar, barClass(column))}
              style={{
                height: column.full
                  ? '100%'
                  : `${Math.max((column.used / data.contextLimit) * 100, 1.5)}%`,
              }}
              title={`${column.label} · ${formatTokens(column.used)}`}
            >
              <Mark column={column} legend={data.legend} />
              <span className={a11y.visuallyHidden}>
                {translate(
                  {
                    id: 'aiChatSimulator.contextChart.column',
                    message: '{label}: AI가 읽은 양 {tokens} 토큰',
                  },
                  { label: column.label, tokens: formatTokens(column.used) },
                )}
              </span>
            </li>
          ))}
        </ol>
      </div>
      <div className={style.groups} style={grid} aria-hidden="true">
        {row.groups.map((group) => (
          <Bracket
            key={group.label}
            style={{ gridColumn: `${group.first + 1} / ${group.last + 2}` }}
          >
            {group.label}
          </Bracket>
        ))}
      </div>
      <Counters className={style.counts}>
        {row.counts.map(({ label, value }) => (
          <Counter key={label} label={label} value={value} />
        ))}
      </Counters>
    </section>
  );
};

/**
 * How much the AI reread before each thing it did, one bar per tool call, reply or summary, in one
 * chat or more. The top of the plot is the context limit; a dashed line marks where the app compacts
 * on its own. A summary shows as a drop, colored by who asked for it, so it reads at a glance whether
 * it came between two pieces of work or in the middle of one.
 */
export const ContextChart = ({ data }: ContextChartProps) => {
  const kinds = data.rows.flatMap((row) => row.columns);
  const items: LegendItem[] = [{ label: data.legend.used, swatch: style.usedSwatch }];
  items.push({
    label: data.legend.line,
    swatch: data.autoCompactAt === undefined ? style.limitSwatch : style.autoSwatch,
  });
  if (data.legend.app && kinds.some((c) => c.compact === 'app'))
    items.push({ label: data.legend.app, swatch: style.app });
  if (data.legend.me && kinds.some((c) => c.compact === 'me'))
    items.push({ label: data.legend.me, swatch: style.me });
  if (data.legend.bad && kinds.some((c) => c.bad))
    items.push({ label: data.legend.bad, swatch: style.bad });
  if (data.legend.full && kinds.some((c) => c.full))
    items.push({ label: data.legend.full, swatch: style.full });

  return (
    <FigurePanel className={style.chart} note={data.note}>
      <Legend items={items} />
      {data.rows.map((row) => (
        <Row key={row.title} row={row} data={data} />
      ))}
    </FigurePanel>
  );
};
