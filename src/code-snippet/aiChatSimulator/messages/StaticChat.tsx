import clsx from 'clsx';
import { Step } from '../types';
import { Message } from './Message';
import style from './StaticChat.module.scss';

interface StaticChatProps {
  steps: Step[];
  className?: string;
}

/**
 * Chat messages that are all on screen from the start: nothing plays, nothing animates and nothing
 * can be pressed. A still figure draws its chat with this, so it looks exactly like the simulator.
 */
export const StaticChat = ({ steps, className }: StaticChatProps) => (
  <div className={clsx(style.chat, className)}>
    {steps.map((step, index) => (
      <Message key={index} step={step} />
    ))}
  </div>
);
