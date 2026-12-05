import clsx from 'clsx';
import { ShownStep } from '../playback/usePlayback';
import { Step } from '../types';
import motion from '../shared/motion.module.scss';
import { AssistantMessage } from './AssistantMessage';
import bubble from './Bubble.module.scss';
import { CompactCard } from './cards/CompactCard';
import { InstructionsCard } from './cards/InstructionsCard';
import { ToolCard } from './cards/ToolCard';
import style from './Message.module.scss';

interface MessageProps {
  step: Step;
  approval?: ShownStep['approval'];
}

/** Renders one scenario step the way the chat shows it. */
export const Message = ({ step, approval }: MessageProps) => {
  switch (step.kind) {
    case 'user':
      return <div className={clsx(bubble.bubble, bubble.user, motion.enter)}>{step.text}</div>;
    case 'assistant':
      return <AssistantMessage step={step} />;
    case 'skip':
      return <div className={clsx(style.skip, motion.enter)}>… {step.text} …</div>;
    case 'tool':
      return <ToolCard step={step} approval={approval} />;
    case 'compact':
      return <CompactCard step={step} />;
    case 'instructions':
      return <InstructionsCard step={step} />;
  }
};
