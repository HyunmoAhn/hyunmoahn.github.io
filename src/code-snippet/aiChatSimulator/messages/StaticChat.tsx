import clsx from 'clsx';
import { translate } from '@docusaurus/Translate';
import motion from '../shared/motion.module.scss';
import { Step } from '../types';
import bubble from './Bubble.module.scss';
import { Message } from './Message';
import style from './StaticChat.module.scss';

interface StaticChatProps {
  steps: Step[];
  /**
   * For a figure that adds messages as the reader presses: steps from this index on arrive the way
   * they do in the simulator. Steps before it, and every step when this is left out, are on screen
   * from the start.
   */
  arriveFrom?: number;
  /** Shows the AI at work under the last message, while the figure waits to add the next one. */
  typing?: boolean;
  className?: string;
}

/**
 * Chat messages outside the simulator: nothing can be pressed, and by default nothing plays or
 * animates. A still figure draws its chat with this, so it looks exactly like the simulator. A
 * figure that plays its own scene passes the steps it has reached, with `arriveFrom` and `typing`.
 */
export const StaticChat = ({ steps, arriveFrom, typing, className }: StaticChatProps) => (
  <div className={clsx(style.chat, arriveFrom === undefined && style.still, className)}>
    {steps.map((step, index) =>
      arriveFrom === undefined ? (
        <Message key={index} step={step} />
      ) : (
        <div key={index} className={clsx(style.item, index < arriveFrom && style.still)}>
          <Message step={step} />
        </div>
      ),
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
