import { useEffect, useRef, useState } from 'react';
import { ReceiptText } from 'lucide-react';
import { StaticChat } from '../aiChatSimulator/messages/StaticChat';
import { SideWindow } from '../aiChatSimulator/titlebar/SideWindow';
import { Step } from '../aiChatSimulator/types';
import { Chip, FigurePanel, IconLabel, Legend, LegendItem, Surface } from '../aiChatSimulator/ui';
import { BarSegment, CostBars } from './CostBars';
import { costParts, formatUsd, sum, uncachedCost, usageCost } from './cost';
import { SendBar } from './SendBar';
import { OUTPUT_TONE, outputSwatch, STATE_TONE, stateLegend } from './states';
import { LedgerRequest, LedgerSession, LedgerTurn, Price, SessionLedgerData } from './types';
import style from './SessionLedger.module.scss';

/** How long the AI takes over each tool call and answer after the reader sends a message. */
const STEP_MS = 850;

/** How far the reader has played: messages sent, and steps of the newest one that have arrived. */
interface Progress {
  sent: number;
  shown: number;
}

/** Whether the newest message of a session is still being worked on. */
const working = (session: LedgerSession, { sent, shown }: Progress) =>
  sent > 0 && shown < session.turns[sent - 1].steps.length;

/**
 * A session's turns as far as they have been played. The newest one may be part-way through: it
 * has the steps that have arrived and the requests that brought them.
 */
const played = (session: LedgerSession, progress: Progress): LedgerTurn[] =>
  session.turns.slice(0, progress.sent).map((turn, index) => {
    if (index < progress.sent - 1 || !working(session, progress)) return turn;
    const share = progress.shown / turn.steps.length;
    return {
      steps: turn.steps.slice(0, progress.shown),
      requests: turn.requests.slice(0, Math.ceil(share * turn.requests.length)),
    };
  });

/** Every message sent and every step arrived. */
const finished = (session: LedgerSession): Progress => ({
  sent: session.turns.length,
  shown: session.turns[session.turns.length - 1].steps.length,
});

interface SessionProps {
  data: SessionLedgerData;
  progress: Progress;
}

const Chat = ({ data, progress }: SessionProps) => {
  const { session } = data;
  const chat = useRef<HTMLDivElement>(null);
  const typing = working(session, progress);
  const steps: Step[] = played(session, progress).flatMap((turn, index): Step[] => [
    { kind: 'user', tokens: 0, text: data.prompts[index] },
    ...turn.steps,
  ]);

  // Keeps the newest message in view. Nothing moves before the reader sends the first one.
  useEffect(() => {
    if (progress.sent > 0 && chat.current) chat.current.scrollTop = chat.current.scrollHeight;
  }, [progress.sent, steps.length, typing]);

  return (
    <SideWindow title={session.title} ariaLabel={session.title}>
      <div ref={chat} className={style.chat}>
        <StaticChat steps={steps} arriveFrom={0} typing={typing} />
      </div>
    </SideWindow>
  );
};

const legend = (labels: SessionLedgerData['labels']): LegendItem[] => [
  ...stateLegend(labels, ['read', 'write', 'plain']),
  { label: labels.output, swatch: outputSwatch },
];

/** What some requests cost together, cut into what the money went to. */
const spent = (price: Price, requests: LedgerRequest[]): BarSegment[] => {
  const parts = requests.map((request) => costParts(price, request));
  return [
    { value: sum(parts.map((part) => part.read)), tone: STATE_TONE.read },
    { value: sum(parts.map((part) => part.write)), tone: STATE_TONE.write },
    { value: sum(parts.map((part) => part.output)), tone: OUTPUT_TONE },
  ];
};

const times = (request: LedgerRequest) => request.times ?? 1;

/** Input tokens some requests carried together. */
const input = (list: LedgerRequest[]) =>
  sum(list.map((request) => (request.read + request.write) * times(request)));

/**
 * The session's requests as bars: how much input each one carried and how much of it was a cache
 * hit, then what they cost together, with and without the cache. A request joins the list when
 * the tool call or answer it brought arrives in the chat. The bars are drawn against the finished
 * session, so they keep their length as the list grows.
 */
const Requests = ({ data, progress }: SessionProps) => {
  const { labels, prompts, session } = data;
  const { price } = session.model;
  const all = session.turns.flatMap((turn) => turn.requests);
  const groups = played(session, progress).map((turn, index) => ({
    heading: prompts[index],
    requests: turn.requests,
  }));
  const requests = groups.flatMap((group) => group.requests);

  const read = sum(requests.map((request) => request.read * times(request)));
  const share = Math.round((read / input(requests)) * 100);

  const cached = spent(price, requests);
  const uncached: BarSegment[] = [
    { value: (input(requests) * price.input) / 1_000_000, tone: STATE_TONE.plain },
    cached[2],
  ];
  const cost = (segments: BarSegment[]) =>
    formatUsd(sum(segments.map((segment) => segment.value)), 2);

  return (
    <div className={style.ledger}>
      <header className={style.head}>
        <IconLabel icon={ReceiptText} strong>
          {labels.ledger}
        </IconLabel>
        <span className={style.model}>{session.model.name}</span>
      </header>
      {groups.length === 0 && <p className={style.empty}>{labels.empty}</p>}
      {groups.map((group, index) => (
        <section key={index} className={style.group}>
          <p className={style.heading}>{group.heading}</p>
          <CostBars
            layout="inline"
            max={Math.max(...all.map((request) => request.read + request.write))}
            head={index === 0 ? { bar: labels.input, total: labels.cost } : undefined}
            rows={group.requests.map((request) => ({
              label: times(request) > 1 ? `${request.label} ×${times(request)}` : request.label,
              total: formatUsd(usageCost(price, request), 2),
              segments: [
                { value: request.read, tone: STATE_TONE.read },
                { value: request.write, tone: STATE_TONE.write },
              ],
            }))}
          />
        </section>
      ))}
      <Surface tone="plain" border="solid" className={style.total}>
        {requests.length > 0 && (
          <Chip tone="good" className={style.share}>
            {labels.share} {share}%
          </Chip>
        )}
        <CostBars
          max={sum(all.map((request) => uncachedCost(price, request)))}
          rows={[
            { label: labels.cached, total: cost(cached), segments: cached },
            { label: labels.uncached, total: cost(uncached), segments: uncached },
          ]}
        />
      </Surface>
    </div>
  );
};

/**
 * A chat and what the API requests behind it cost, drawn as bars. Each press of send plays the
 * next message: its tool calls and its answer arrive one at a time, and the bars grow with them.
 * Nothing plays until the reader presses.
 */
export const SessionLedger = ({ data }: { data: SessionLedgerData }) => {
  const [progress, setProgress] = useState<Progress>({ sent: 0, shown: 0 });
  const playing = working(data.session, progress);

  useEffect(() => {
    if (!playing) return undefined;
    const timer = setTimeout(
      () => setProgress(({ sent, shown }) => ({ sent, shown: shown + 1 })),
      STEP_MS,
    );
    return () => clearTimeout(timer);
  }, [playing, progress]);

  return (
    <FigurePanel className={style.figure} note={data.note}>
      <section className={style.session} aria-label={data.session.title}>
        <Chat data={data} progress={progress} />
        <div className={style.stack}>
          <Requests data={data} progress={progress} />
          {/* The finished list, unseen, keeps the figure as tall as it will get. */}
          <div className={style.reserve} aria-hidden>
            <Requests data={data} progress={finished(data.session)} />
          </div>
        </div>
      </section>
      <Legend items={legend(data.labels)} className={style.legend} />
      <SendBar
        next={data.prompts[progress.sent]}
        labels={data.labels}
        ready={!playing}
        onSend={() => setProgress({ sent: progress.sent + 1, shown: 0 })}
        onRestart={() => setProgress({ sent: 0, shown: 0 })}
      />
    </FigurePanel>
  );
};
