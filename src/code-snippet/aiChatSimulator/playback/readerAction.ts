import { CheckStep, CopyStep, PasteStep, SendStep, Step } from '../types';
import { isAwaitingApproval, isReaderStep } from './steps';

/** What the reader has to do before the scenario can go on. */
export type ReaderAction =
  | { type: 'send'; step: SendStep }
  | { type: 'copy'; step: CopyStep }
  | { type: 'paste'; step: PasteStep }
  | { type: 'check'; step: CheckStep }
  | { type: 'approve'; index: number }
  | { type: 'newChat' }
  | { type: 'switch'; tabId: string }
  | { type: 'done' };

interface PlaybackSnapshot {
  steps: Step[];
  revealed: number;
  playing: boolean;
  answered: number[];
  activeTabId: string;
  tabOf: (step: Step) => string;
  isOpen: (tabId: string) => boolean;
}

/** Undefined while the AI's side is playing. */
export const getReaderAction = ({
  steps,
  revealed,
  playing,
  answered,
  activeTabId,
  tabOf,
  isOpen,
}: PlaybackSnapshot): ReaderAction | undefined => {
  if (playing) return undefined;

  if (isAwaitingApproval(steps, revealed, answered)) {
    const lastIndex = revealed - 1;
    const target = tabOf(steps[lastIndex]);
    return target === activeTabId
      ? { type: 'approve', index: lastIndex }
      : { type: 'switch', tabId: target };
  }

  const next = steps[revealed];
  if (!next) return { type: 'done' };
  const target = tabOf(next);
  if (!isOpen(target)) return { type: 'newChat' };
  if (!isReaderStep(next)) return undefined;
  if (target !== activeTabId) return { type: 'switch', tabId: target };
  switch (next.kind) {
    case 'copy':
      return { type: 'copy', step: next };
    case 'paste':
      return { type: 'paste', step: next };
    case 'check':
      return { type: 'check', step: next };
    default:
      return { type: 'send', step: next };
  }
};
