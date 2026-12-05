import clsx from 'clsx';
import {
  CornerDownLeft,
  FileText,
  Laptop,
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

const LANES: LoopLane[] = ['me', 'app', 'model'];
const LANE_ICON = { me: User, app: Laptop, model: Sparkles };
const KIND_ICON = {
  ask: MessageSquare,
  send: Send,
  request: CornerDownLeft,
  file: FileText,
  answer: CornerDownLeft,
  show: MessageSquare,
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

  return (
    <div className={clsx(simulator.simulator, style.loop)}>
      <ol
        className={style.grid}
        style={{ gridTemplateRows: `repeat(${data.steps.length + 2}, auto)` }}
      >
        {LANES.map((lane, index) => {
          const Icon = LANE_ICON[lane];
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
                {data.lanes[lane].name}
              </span>
              {data.lanes[lane].note && (
                <span className={style.laneNote}>{data.lanes[lane].note}</span>
              )}
            </span>,
          ];
        })}
        <span
          className={style.frame}
          style={{ gridRow: `${rowOf(first) - 1} / ${rowOf(last) + 1}` }}
          aria-hidden
        />
        <span className={style.frameLabel} style={{ gridRow: rowOf(first) - 1 }}>
          <Repeat size={12} aria-hidden />
          {label}
        </span>
        {data.steps.map((step, index) => (
          <Step key={index} step={step} number={index + 1} row={rowOf(index)} lanes={data.lanes} />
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
}

/** An arrow between two lanes, or a card on one lane when the step has no `to`. */
const Step = ({ step, number, row, lanes }: StepProps) => {
  const from = LANES.indexOf(step.from);
  const to = step.to ? LANES.indexOf(step.to) : from;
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
        {step.to
          ? `${lanes[step.from].name} → ${lanes[step.to].name}: `
          : `${lanes[step.from].name}: `}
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
