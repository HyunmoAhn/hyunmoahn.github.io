import clsx from 'clsx';
import { ClipboardPaste } from 'lucide-react';
import { ShownStep } from '../playback/usePlayback';
import { pastedItems } from '../playback/steps';
import { Step } from '../types';
import motion from '../shared/motion.module.scss';
import { AssistantMessage } from './AssistantMessage';
import bubble from './Bubble.module.scss';
import { CompactCommand, SummaryCard } from './cards/CompactCard';
import { ConnectCard } from './cards/ConnectCard';
import { InstructionsCard } from './cards/InstructionsCard';
import { SkillCard } from './cards/SkillCard';
import { SubagentCard } from './cards/SubagentCard';
import { ToolCard } from './cards/ToolCard';
import style from './Message.module.scss';

interface MessageProps {
  step: Step;
  approval?: ShownStep['approval'];
  copy?: { block: string; onCopy: () => void };
  /** Tokens the AI reread before a reply, shown under it. */
  reread?: number;
}

/** Renders one scenario step the way the chat shows it. */
export const Message = ({ step, approval, copy, reread }: MessageProps) => {
  switch (step.kind) {
    case 'user':
      return (
        <div className={clsx(bubble.bubble, bubble.user, motion.enter)}>
          {pastedItems(step).map((item) => (
            <span key={item} className={bubble.pasted}>
              <ClipboardPaste size={12} />
              {item}
            </span>
          ))}
          {step.text}
          {step.rules && <span className={bubble.rules}>{step.rules}</span>}
        </div>
      );
    case 'assistant':
      return <AssistantMessage step={step} copy={copy} reread={reread} />;
    case 'skip':
      return <div className={clsx(style.skip, motion.enter)}>… {step.text} …</div>;
    case 'tool':
      return <ToolCard step={step} approval={approval} />;
    case 'compact':
      return <CompactCommand step={step} />;
    case 'summary':
      return <SummaryCard step={step} />;
    case 'instructions':
      return <InstructionsCard step={step} />;
    case 'skill':
      return <SkillCard step={step} />;
    case 'subagent':
      return <SubagentCard step={step} />;
    case 'connect':
      return <ConnectCard step={step} approval={approval} />;
    // These happen in the file pane or on the web page, not in the chat.
    case 'copy':
    case 'paste':
    case 'check':
    case 'press':
    case 'mode':
    case 'look':
      return null;
  }
};
