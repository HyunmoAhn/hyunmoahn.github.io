import clsx from 'clsx';
import {
  CornerDownLeft,
  FileText,
  Inbox,
  Laptop,
  Mail,
  MessageSquare,
  Repeat,
  Send,
  Sparkles,
  User,
} from 'lucide-react';
import { AgentLoopData, LoopLane, LoopStep } from '../types';
import simulator from '../ChatSimulator.module.scss';
import style from './AgentLoop.module.scss';

interface AgentLoopProps {
  data: AgentLoopData;
}

const BASE_LANES: LoopLane[] = ['me', 'app', 'model'];
const LANE_ICON = { me: User, app: Laptop, model: Sparkles, service: Mail };
const KIND_ICON = {
  ask: MessageSquare,
  send: Send,
  request: CornerDownLeft,
  file: FileText,
  answer: CornerDownLeft,
  show: MessageSquare,
  call: Send,
  result: Inbox,
};

/**
 * What goes on inside a desktop app for one request, as a sequence diagram: the reader, the app
 * and the model each get a lane. The reader only talks to the app; the app passes things to the
 * model, and when the model asks for a file, the app reads or changes it and reports back. Those
 * rounds sit in a loop frame, since they repeat until the model answers.
 */
export const AgentLoop = ({ data }: AgentLoopProps) => {
  const { first, last, label } = data.loop;
  // One extra row above the loop holds the frame's label.
  const rowOf = (index: number) => index + 2 + (index >= first ? 1 : 0);
  // An outside service is the last lane, so the app stays next to the reader.
  const laneOrder: LoopLane[] = data.lanes.service ? [...BASE_LANES, 'service'] : BASE_LANES;
  // The frame covers every lane but the reader's.
  const frameColumns = `2 / ${laneOrder.length + 1}`;

  return (
    <div className={clsx(simulator.simulator, style.loop)}>
      <ol
        className={style.grid}
        style={{
          gridTemplateRows: `repeat(${data.steps.length + 2}, auto)`,
          gridTemplateColumns: `repeat(${laneOrder.length}, minmax(0, 1fr))`,
        }}
      >
        {laneOrder.map((lane, index) => {
          const Icon = LANE_ICON[lane];
          const label = data.lanes[lane];
          if (!label) return null;
          return [
            <span
              key={`band-${lane}`}
              className={style.band}
              style={{ gridColumn: index + 1 }}
              aria-hidden
            />,
            <span key={lane} className={style.lane} style={{ gridColumn: index + 1 }}>
              <span className={style.laneName}>
                <Icon size={14} aria-hidden />
                {label.name}
              </span>
              {label.note && <span className={style.laneNote}>{label.note}</span>}
            </span>,
          ];
        })}
        <span
          className={style.frame}
          style={{ gridRow: `${rowOf(first) - 1} / ${rowOf(last) + 1}`, gridColumn: frameColumns }}
          aria-hidden
        />
        <span
          className={style.frameLabel}
          style={{ gridRow: rowOf(first) - 1, gridColumn: frameColumns }}
        >
          <Repeat size={12} aria-hidden />
          {label}
        </span>
        {data.steps.map((step, index) => (
          <Step
            key={index}
            step={step}
            number={index + 1}
            row={rowOf(index)}
            lanes={data.lanes}
            laneOrder={laneOrder}
          />
        ))}
      </ol>
    </div>
  );
};

interface StepProps {
  step: LoopStep;
  number: number;
  row: number;
  lanes: AgentLoopData['lanes'];
  laneOrder: LoopLane[];
}

/** An arrow between two lanes, or a card on one lane when the step has no `to`. */
const Step = ({ step, number, row, lanes, laneOrder }: StepProps) => {
  const from = laneOrder.indexOf(step.from);
  const to = step.to ? laneOrder.indexOf(step.to) : from;
  const nameOf = (lane: LoopLane) => lanes[lane]?.name ?? '';
  const start = Math.min(from, to);
  const span = Math.abs(to - from) + 1;
  const Icon = KIND_ICON[step.kind];

  return (
    <li
      className={clsx(style.step, style[step.kind], to < from && style.leftward)}
      style={{
        gridRow: row,
        gridColumn: `${start + 1} / span ${span}`,
        ['--span' as string]: span,
      }}
    >
      <span className={style.visuallyHidden}>
        {step.to ? `${nameOf(step.from)} → ${nameOf(step.to)}: ` : `${nameOf(step.from)}: `}
      </span>
      <span className={style.label}>
        <span className={style.number}>{number}</span>
        <Icon size={13} aria-hidden className={style.kindIcon} />
        <span className={style.text}>{step.text}</span>
      </span>
      {span > 1 && <span className={style.line} aria-hidden />}
    </li>
  );
};
