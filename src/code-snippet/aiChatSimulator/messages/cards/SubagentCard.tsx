import clsx from 'clsx';
import { Bot } from 'lucide-react';
import { translate } from '@docusaurus/Translate';
import { formatTokens } from '../../shared/format';
import motion from '../../shared/motion.module.scss';
import { SubagentStep, SubagentTask } from '../../types';
import { Card, CardBody, CardList, CardStatus, Chip } from '../../ui';
import style from './SubagentCard.module.scss';

const tokens = (count: number) =>
  translate(
    { id: 'aiChatSimulator.header.gauge.value', message: '{tokens} 토큰' },
    { tokens: formatTokens(count) },
  );

const Task = ({ task }: { task: SubagentTask }) => {
  const read = task.reads.reduce((sum, item) => sum + item.tokens, 0);
  return (
    <Card
      icon={Bot}
      title={translate(
        { id: 'aiChatSimulator.subagent.title', message: 'subagent · {name}' },
        { name: task.name },
      )}
      tone="tool"
      className={style.task}
    >
      <CardBody>
        {translate({ id: 'aiChatSimulator.subagent.brief', message: '맡긴 일' })} · {task.brief}
      </CardBody>
      {/* Closed on first render, so the screenshot is the same every time. */}
      <details className={style.reads}>
        <summary>
          {translate(
            {
              id: 'aiChatSimulator.subagent.reads',
              message: 'subagent가 따로 읽은 것 {count}개 · {tokens}',
            },
            { count: task.reads.length, tokens: tokens(read) },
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
      <CardStatus>
        <Chip tone="good" size="sm">
          {translate(
            {
              id: 'aiChatSimulator.subagent.result',
              message: '메인 채팅에 돌려준 결과 · {tokens}',
            },
            { tokens: tokens(task.resultTokens) },
          )}
        </Chip>
      </CardStatus>
      <CardList>
        {task.result.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </CardList>
    </Card>
  );
};

/**
 * Work the AI handed to subagents, one card each, side by side because they ran at the same time.
 * A card shows what the subagent was told, how much it read in its own context, and the few lines
 * it sent back. What it read stays folded until the reader opens it.
 */
export const SubagentCard = ({ step }: { step: SubagentStep }) => (
  <div className={clsx(style.group, motion.enter)}>
    <p className={style.caption}>
      {translate(
        {
          id: 'aiChatSimulator.subagent.together',
          message: 'subagent {count}개에게 동시에 맡겼습니다',
        },
        { count: step.tasks.length },
      )}
    </p>
    <div className={style.tasks}>
      {step.tasks.map((task) => (
        <Task key={task.name} task={task} />
      ))}
    </div>
  </div>
);
