import clsx from 'clsx';
import { Copy } from 'lucide-react';
import { translate } from '@docusaurus/Translate';
import { AssistantStep, Segment } from '../types';
import { Chip, CueButton } from '../ui';
import { formatTokens } from '../shared/format';
import motion from '../shared/motion.module.scss';
import bubble from './Bubble.module.scss';
import style from './AssistantMessage.module.scss';

const markTitle = (mark: NonNullable<Segment['mark']>) => {
  switch (mark) {
    case 'mixed':
      return translate({
        id: 'aiChatSimulator.message.mark.mixed',
        message: '다른 주제에서 섞여 들어온 내용',
      });
    case 'guess':
      return translate({
        id: 'aiChatSimulator.message.mark.guess',
        message: '자료를 보지 못해 짐작으로 채운 내용',
      });
    case 'drift':
      return translate({
        id: 'aiChatSimulator.message.mark.drift',
        message: '앞에서 정한 것과 달라진 내용',
      });
  }
};

const SegmentText = ({ segment }: { segment: Segment }) =>
  segment.mark ? (
    <mark className={style[segment.mark]} title={markTitle(segment.mark)}>
      {segment.text}
    </mark>
  ) : (
    <span>{segment.text}</span>
  );

interface AssistantMessageProps {
  step: AssistantStep;
  /** The code block the reader should copy next, by file name, and what copying does. */
  copy?: { block: string; onCopy: () => void };
  /** Tokens the AI reread before writing the reply, shown next to its latency. */
  reread?: number;
}

/** An AI reply, with what went wrong marked in the text and summed up in badges under it. */
export const AssistantMessage = ({ step, copy, reread }: AssistantMessageProps) => (
  <div className={clsx(style.group, motion.enter)}>
    <div className={clsx(bubble.bubble, bubble.assistant)}>
      {step.content.map((segment, i) => (
        <SegmentText key={i} segment={segment} />
      ))}
      {step.table && (
        <table className={style.table}>
          <thead>
            <tr>
              {step.table.head.map((cell) => (
                <th key={cell} scope="col">
                  {cell}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {step.table.rows.map((row, i) => (
              <tr key={i}>
                {row.map((cell, j) => (
                  <td key={j}>
                    {typeof cell === 'string'
                      ? cell
                      : cell.map((segment, k) => <SegmentText key={k} segment={segment} />)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {step.code?.map((block) => {
        const called = copy?.block === block.file;
        return (
          <div key={block.file} className={style.code}>
            <div className={style.codeHeader}>
              <span>{block.file}</span>
              <CueButton cued={called} onPress={copy?.onCopy}>
                <Copy size={12} />
                {translate({ id: 'aiChatSimulator.message.copy', message: '복사' })}
              </CueButton>
            </div>
            <pre className={style.codeBody}>
              {block.lines.map((line, i) =>
                typeof line === 'object' && 'skip' in line ? (
                  <div key={i} className={style.skipped}>
                    {translate(
                      { id: 'aiChatSimulator.message.skipped', message: '⋯ {count}줄 생략' },
                      { count: line.skip },
                    )}
                  </div>
                ) : (
                  <div key={i}>
                    {typeof line === 'string'
                      ? line || ' '
                      : line.map((segment, j) => <SegmentText key={j} segment={segment} />)}
                  </div>
                ),
              )}
            </pre>
          </div>
        );
      })}
    </div>
    {(step.latency !== undefined || reread !== undefined || step.checks || step.issues) && (
      <div className={style.meta}>
        {step.latency !== undefined && (
          <span className={clsx(style.latency, step.latency >= 5 && style.slow)}>
            {translate(
              { id: 'aiChatSimulator.message.latency', message: '응답 {seconds}초' },
              { seconds: step.latency.toFixed(1) },
            )}
          </span>
        )}
        {reread !== undefined && (
          <span className={style.latency}>
            {step.latency !== undefined && <span aria-hidden="true">· </span>}
            {translate(
              { id: 'aiChatSimulator.message.reread', message: '다시 읽은 양 {tokens} 토큰' },
              { tokens: formatTokens(reread) },
            )}
          </span>
        )}
        {step.checks?.map((check) => (
          <Chip key={check} tone="good" icon>
            {check}
          </Chip>
        ))}
        {step.issues?.map((issue) => (
          <Chip key={issue} tone="bad" icon>
            {issue}
          </Chip>
        ))}
      </div>
    )}
  </div>
);
