import { CSSProperties, useEffect, useRef, useState } from 'react';
import clsx from 'clsx';
import { AppWindow, Sparkles } from 'lucide-react';
import {
  Counter,
  Counters,
  FigurePanel,
  IconLabel,
  Surface,
  SurfaceTone,
} from '../aiChatSimulator/ui';
import { formatCount, sum } from './cost';
import { SendBar } from './SendBar';
import { ResendFlowData } from './types';
import style from './ResendFlow.module.scss';

/** Seconds. One press plays: the blocks cross one by one, the answer comes back, the model forgets. */
const START = 0.25;
const STAGGER = 0.07;
const FLY = 0.5;
const THINK = 0.35;
const BACK = 0.5;
const HOLD = 0.7;
const FADE = 0.4;

interface Block {
  label: string;
  tokens: number;
  tone: SurfaceTone;
  /** 0 for what the app puts in every request; otherwise the turn the message belongs to. */
  turn: number;
  answer: boolean;
}

const delay = (seconds: number, name = '--delay') => ({ [name]: `${seconds}s` }) as CSSProperties;

/**
 * An app and a model side by side. Each press of send adds the reader's message on the app's side,
 * then every block the app holds crosses to the model, the answer comes back, and the model's side
 * empties again. Both sides always lay out the full list, with blocks that are not there yet kept
 * invisible, so a block crossing over starts exactly on top of the one it is a copy of and the
 * figure never changes height. Nothing moves until the reader presses.
 */
export const ResendFlow = ({ data }: { data: ResendFlowData }) => {
  const [sent, setSent] = useState(0);
  const [playing, setPlaying] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  const blocks: Block[] = [
    ...data.fixed.map((block) => ({ ...block, tone: 'muted' as const, turn: 0, answer: false })),
    ...data.turns.flatMap((turn, index): Block[] => [
      {
        label: turn.user,
        tokens: turn.userTokens,
        tone: 'primary',
        turn: index + 1,
        answer: false,
      },
      {
        label: turn.answer,
        tokens: turn.answerTokens,
        tone: 'plain',
        turn: index + 1,
        answer: true,
      },
    ]),
  ];
  /** How many blocks request `count` carries: everything up to that turn's message. */
  const carried = (count: number) => (count === 0 ? 0 : data.fixed.length + count * 2 - 1);
  /** When each part of request `count` starts, in seconds after the press. */
  const timeline = (count: number) => {
    const answerAt = START + Math.max(carried(count) - 1, 0) * STAGGER + FLY + THINK;
    const backAt = answerAt + 0.35;
    const forgetAt = backAt + BACK + HOLD;
    return { answerAt, backAt, forgetAt, end: forgetAt + FADE * 2 };
  };
  const request = carried(sent);
  const { answerAt, backAt, forgetAt } = timeline(sent);

  const play = (count: number) => {
    clearTimeout(timer.current);
    setSent(count);
    setPlaying(count > 0);
    if (count > 0) {
      timer.current = setTimeout(() => setPlaying(false), timeline(count).end * 1000);
    }
  };

  const tokens = (count: number) => sum(blocks.slice(0, carried(count)).map((b) => b.tokens));

  return (
    <FigurePanel className={style.flow} note={data.note}>
      <div className={style.panes}>
        <section className={style.pane} aria-label={data.app.title}>
          <header className={style.head}>
            <IconLabel icon={AppWindow} strong>
              {data.app.title}
            </IconLabel>
            <span className={style.sub}>{data.app.note}</span>
          </header>
          {blocks.map((block, index) => {
            const current = block.turn === sent;
            return (
              <Surface
                key={index}
                tone={block.tone}
                border={block.turn === 0 ? 'none' : 'solid'}
                className={clsx(
                  style.block,
                  block.turn > sent && style.hidden,
                  current && !block.answer && style.enter,
                  current && block.answer && style.back,
                )}
                style={current && block.answer ? delay(backAt) : undefined}
              >
                {block.label}
              </Surface>
            );
          })}
        </section>
        {/* Keyed by the request, so every press starts the crossing again from the first block. */}
        <section key={sent} className={style.pane} aria-label={data.model.title}>
          <header className={style.head}>
            <IconLabel icon={Sparkles} strong>
              {data.model.title}
            </IconLabel>
            <span className={style.sub}>
              {sent === 0 ? data.model.idle : `${data.labels.request} ${sent}`}
            </span>
          </header>
          {blocks.map((block, index) => {
            const crossing = index < request;
            const answering = sent > 0 && index === request;
            return (
              <Surface
                key={index}
                tone={block.tone}
                border={block.turn === 0 ? 'none' : 'solid'}
                className={clsx(
                  style.block,
                  !crossing && !answering && style.hidden,
                  crossing && style.fly,
                  answering && style.answer,
                )}
                style={
                  crossing || answering
                    ? {
                        ...delay(crossing ? START + index * STAGGER : answerAt),
                        ...delay(forgetAt, '--forget'),
                      }
                    : undefined
                }
              >
                {block.label}
              </Surface>
            );
          })}
          {sent > 0 && (
            <p className={style.forgotten} style={delay(forgetAt + FADE, '--forget')}>
              {data.model.forgotten}
            </p>
          )}
        </section>
      </div>
      <Counters>
        <Counter label={data.labels.request} value={sent} counted={false} />
        <Counter label={data.labels.sent} value={formatCount(tokens(sent))} counted={false} />
        <Counter
          label={data.labels.again}
          value={formatCount(tokens(Math.max(sent - 1, 0)))}
          counted={false}
        />
      </Counters>
      <SendBar
        next={data.turns[sent]?.user}
        labels={data.labels}
        ready={!playing}
        onSend={() => play(sent + 1)}
        onRestart={() => play(0)}
      />
    </FigurePanel>
  );
};
