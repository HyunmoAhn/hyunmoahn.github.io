import { useEffect, useRef } from 'react';
import clsx from 'clsx';
import { translate } from '@docusaurus/Translate';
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
}

/** The conversation of one chat. It keeps the newest message in view. */
export const MessageList = ({ chatId, steps, typing, copy }: MessageListProps) => {
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = listRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [chatId, steps.length, typing]);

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
        />
      ))}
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
