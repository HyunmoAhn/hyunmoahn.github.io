import clsx from 'clsx';
import { Check } from 'lucide-react';
import { TimelineGroup, TimelineSpan, WaitTimelineData } from '../types';
import simulator from '../ChatSimulator.module.scss';
import style from './WaitTimeline.module.scss';

interface WaitTimelineProps {
  data: WaitTimelineData;
}

const ASK_WIDTH = 8;
const GAP = 2;

const isGroup = (item: TimelineSpan | TimelineGroup): item is TimelineGroup => 'spans' in item;

const Span = ({ span }: { span: TimelineSpan }) => (
  <span className={clsx(style.span, style[span.kind])} style={{ flexGrow: span.size }}>
    {span.kind === 'done' && <Check size={13} aria-hidden />}
    {span.text}
  </span>
);

/**
 * One piece of work with its label underneath. The group takes the same share of the row as its spans would on their
 * own: their sizes, plus the fixed width of the request marks and the gaps between the spans.
 */
const Group = ({ group }: { group: TimelineGroup }) => {
  const size = group.spans.reduce((sum, span) => sum + span.size, 0);
  const asks = group.spans.filter((span) => span.kind === 'ask').length;
  const basis = asks * ASK_WIDTH + (group.spans.length - 1) * GAP;
  return (
    <div className={style.group} style={{ flex: `${size} 1 ${basis}px` }}>
      <div className={style.groupSpans}>
        {group.spans.map((span, index) => (
          <Span key={index} span={span} />
        ))}
      </div>
      <span className={style.groupLabel}>{group.label}</span>
    </div>
  );
};

/**
 * What each chat did over the same stretch of time, one bar per chat. The chat-bubble color marks a message the reader
 * sent, green is the AI working, amber is the AI waiting for an approval. Each piece of work is named under the bar. It
 * shows how long a chat the reader is not looking at sits on one approval request.
 */
export const WaitTimeline = ({ data }: WaitTimelineProps) => (
  <div className={clsx(simulator.simulator, style.timeline)}>
    {data.rows.map((row) => (
      <div key={row.label} className={style.row}>
        <span className={style.label}>{row.label}</span>
        <div className={style.bar}>
          {row.spans.map((item, index) =>
            isGroup(item) ? <Group key={index} group={item} /> : <Span key={index} span={item} />,
          )}
        </div>
      </div>
    ))}
    <div className={style.legend}>
      {(['ask', 'work', 'wait'] as const).map((kind) => (
        <span key={kind} className={style.legendItem}>
          <span className={clsx(style.key, style[kind])} />
          {data.legend[kind]}
        </span>
      ))}
    </div>
    {data.note && <p className={style.note}>{data.note}</p>}
  </div>
);
