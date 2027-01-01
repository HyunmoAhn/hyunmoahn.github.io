import { CSSProperties, useEffect, useRef, useState } from 'react';
import clsx from 'clsx';
import { Bot, CornerDownRight, CornerUpLeft, LoaderCircle } from 'lucide-react';
import { translate } from '@docusaurus/Translate';
import { prefersReducedMotion, subagentSchedule } from '../../playback/steps';
import { formatTokens } from '../../shared/format';
import motion from '../../shared/motion.module.scss';
import { SubagentStep, SubagentTask } from '../../types';
import { Card, CardList } from '../../ui';
import style from './SubagentCard.module.scss';

const tokens = (count: number) =>
  translate(
    { id: 'aiChatSimulator.header.gauge.value', message: '{tokens} 토큰' },
    { tokens: formatTokens(count) },
  );

interface TaskProps {
  task: SubagentTask;
  /** How many of its reads the subagent has got through. */
  read: number;
  /** The result is back in the chat. */
  done: boolean;
}

const Task = ({ task, read, done }: TaskProps) => {
  const total = task.reads.reduce((sum, item) => sum + item.tokens, 0);
  return (
    <Card icon={Bot} title={task.name} tone="tool" className={style.task}>
      <div className={style.brief}>
        <span className={style.from}>
          <CornerDownRight size={12} aria-hidden="true" />
          {translate({
            id: 'aiChatSimulator.subagent.brief',
            message: '메인 채팅이 맡긴 일',
          })}
        </span>
        {task.brief}
      </div>
      {done ? (
        // Closed on first render, so the screenshot is the same every time.
        <details className={style.reads}>
          <summary>
            {translate(
              {
                id: 'aiChatSimulator.subagent.reads',
                message: '따로 읽은 것 {count}개 · {tokens}',
              },
              { count: task.reads.length, tokens: tokens(total) },
            )}
          </summary>
          <CardList>
            {task.reads.map((item) => (
              <li key={item.action}>
                {item.tool} · {item.action}
              </li>
            ))}
          </CardList>
        </details>
      ) : (
        <div className={style.working} role="status">
          <span className={style.workingTitle}>
            <LoaderCircle size={13} className={style.spinner} aria-hidden="true" />
            {translate(
              {
                id: 'aiChatSimulator.subagent.working',
                message: '조사 중 · {read}/{count}',
              },
              { read, count: task.reads.length },
            )}
          </span>
          <CardList>
            {task.reads.slice(0, read).map((item) => (
              <li key={item.action} className={motion.enter}>
                {item.tool} · {item.action}
              </li>
            ))}
          </CardList>
        </div>
      )}
      {done && (
        <div className={clsx(style.result, motion.enter)}>
          <span className={clsx(style.from, style.back)}>
            <CornerUpLeft size={12} aria-hidden="true" />
            {translate(
              {
                id: 'aiChatSimulator.subagent.result',
                message: '메인 채팅에 돌려준 결과 · {tokens}',
              },
              { tokens: tokens(task.resultTokens) },
            )}
          </span>
          <CardList>
            {task.result.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </CardList>
        </div>
      )}
    </Card>
  );
};

/** Reads a subagent has got through at this point: spread evenly over the time it works. */
const readsAt = (elapsed: number, started: number, done: number, count: number) => {
  if (elapsed < started) return 0;
  return Math.min(count, Math.floor(((elapsed - started) / (done - started)) * count) + 1);
};

/**
 * Work the AI handed to subagents, one card each. The AI briefs them one after another, they work
 * at the same time, and each result comes back when that subagent is done, so the reader sees the
 * chat wait on work that happens somewhere else. What a subagent read stays folded once it is done.
 */
export const SubagentCard = ({ step }: { step: SubagentStep }) => {
  const schedule = subagentSchedule(step);
  const end = Math.max(...schedule.map(({ done }) => done));
  // The step only shows up after the reader sent a message, so this never runs on the server.
  const [elapsed, setElapsed] = useState(() => (prefersReducedMotion() ? end : 0));
  const groupRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (elapsed >= end) return undefined;
    // Every moment something changes on a card: a brief lands, a read finishes, a result is back.
    const moments = schedule.flatMap(({ briefed, started, done }, index) => {
      const count = step.tasks[index].reads.length;
      const reads = Array.from(
        { length: count },
        (_, read) => started + ((done - started) / count) * read,
      );
      return [briefed, ...reads, done];
    });
    const timers = [...new Set(moments)]
      .filter((moment) => moment > 0)
      .map((moment) => setTimeout(() => setElapsed(moment), moment));
    return () => timers.forEach(clearTimeout);
    // The schedule comes from the step, which does not change while it is on screen.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // The cards grow as the subagents work; keep the newest line of the chat in view.
  useEffect(() => {
    const list = groupRef.current?.parentElement;
    if (list) list.scrollTop = list.scrollHeight;
  }, [elapsed]);

  const briefed = schedule.filter((times) => elapsed >= times.briefed).length;
  const finished = schedule.filter((times) => elapsed >= times.done).length;

  return (
    <div className={clsx(style.group, motion.enter)} ref={groupRef}>
      <p className={style.caption}>
        {finished === step.tasks.length
          ? translate(
              {
                id: 'aiChatSimulator.subagent.together',
                message: 'subagent {count}개가 결과를 돌려주었습니다',
              },
              { count: step.tasks.length },
            )
          : translate(
              {
                id: 'aiChatSimulator.subagent.waiting',
                message: 'subagent {count}개에 일을 맡기고 결과를 기다리는 중 · {done}/{count}',
              },
              { count: step.tasks.length, done: finished },
            )}
      </p>
      <div className={style.tasks} style={{ '--subagents': step.tasks.length } as CSSProperties}>
        {step.tasks.slice(0, briefed).map((task, index) => (
          <Task
            key={task.name}
            task={task}
            read={readsAt(
              elapsed,
              schedule[index].started,
              schedule[index].done,
              task.reads.length,
            )}
            done={elapsed >= schedule[index].done}
          />
        ))}
      </div>
    </div>
  );
};
