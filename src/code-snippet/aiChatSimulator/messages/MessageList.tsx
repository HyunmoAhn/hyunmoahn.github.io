import { CSSProperties, useEffect, useRef } from 'react';
import clsx from 'clsx';
import { LoaderCircle } from 'lucide-react';
import { translate } from '@docusaurus/Translate';
import { SUMMARY_DELAY_MS } from '../playback/steps';
import { ShownStep } from '../playback/usePlayback';
import motion from '../shared/motion.module.scss';
import bubble from './Bubble.module.scss';
import { Message } from './Message';
import style from './MessageList.module.scss';

interface MessageListProps {
  chatId: string;
  steps: ShownStep[];
  typing: boolean;
  /** The reply whose code block the reader should copy next. */
  copy?: { index: number; block: string; onCopy: () => void };
  /** True while the app summarizes the chat on screen. */
  summarizing?: boolean;
  /** Tokens the AI reread before the reply at this scenario index, when the scenario shows it. */
  rereadOf?: (index: number) => number | undefined;
}

/** The conversation of one chat. It keeps the newest message in view. */
export const MessageList = ({
  chatId,
  steps,
  typing,
  copy,
  summarizing = false,
  rereadOf,
}: MessageListProps) => {
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [chatId, steps.length, typing, summarizing]);

  return (
    <div className={style.list} ref={listRef}>
      {steps.length === 0 && !typing && (
        <p className={style.empty}>
          {translate({ id: 'aiChatSimulator.messageList.empty', message: '무엇을 도와드릴까요?' })}
        </p>
      )}
      {steps.map(({ step, index, approval }) => (
        <Message
          key={index}
          step={step}
          approval={approval}
          copy={copy?.index === index ? copy : undefined}
          reread={step.kind === 'assistant' ? rereadOf?.(index) : undefined}
        />
      ))}
      {summarizing && (
        <div
          className={clsx(style.summarizing, motion.enter)}
          role="status"
          style={{ '--summary-ms': `${SUMMARY_DELAY_MS}ms` } as CSSProperties}
        >
          <div className={style.summarizingTitle}>
            <LoaderCircle size={16} className={style.spinner} aria-hidden="true" />
            {translate({
              id: 'aiChatSimulator.messageList.summarizing',
              message: '대화를 요약하는 중',
            })}
          </div>
          <p className={style.summarizingBody}>
            {translate({
              id: 'aiChatSimulator.messageList.summarizingBody',
              message: '지금까지의 대화를 다시 읽고 요약으로 바꾸고 있습니다.',
            })}
          </p>
          <div className={style.progress} aria-hidden="true">
            <span />
          </div>
        </div>
      )}
      {typing && (
        <div
          className={clsx(bubble.bubble, bubble.assistant, bubble.typing, motion.enter)}
          aria-label={translate({
            id: 'aiChatSimulator.messageList.typing',
            message: '답을 쓰는 중',
          })}
        >
          <span />
          <span />
          <span />
        </div>
      )}
    </div>
  );
};
