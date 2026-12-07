import {
  CheckStep,
  ConnectStep,
  CopyStep,
  ModeStep,
  PasteStep,
  PressStep,
  SendStep,
  Step,
} from '../types';
import { isAwaitingApproval, isReaderStep, pendingApprovalIn } from './steps';

/** What the reader has to do before the scenario can go on. */
export type ReaderAction =
  | { type: 'send'; step: SendStep }
  | { type: 'copy'; step: CopyStep }
  /**
   * Before a send: the reader carries mails out of the inbox one at a time, copying each there and
   * pasting it into the message. `pasted` are the ones already in the message. Set by ChatSimulator.
   */
  | { type: 'copyMail'; pasted: string[]; total: number }
  | { type: 'pasteMail'; pasted: string[]; total: number }
  | { type: 'paste'; step: PasteStep }
  | { type: 'check'; step: CheckStep }
  | { type: 'press'; step: PressStep }
  | { type: 'mode'; step: ModeStep }
  | { type: 'connect'; step: ConnectStep }
  /** consent: the request is a connection asking to be allowed, not a tool call. */
  | { type: 'approve'; index: number; consent?: boolean }
  | { type: 'newChat' }
  /** look: the reader goes there to see the result, not to answer anything. */
  | { type: 'switch'; tabId: string; look?: boolean }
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
      ? { type: 'approve', index: lastIndex, consent: steps[lastIndex].kind === 'connect' }
      : { type: 'switch', tabId: target };
  }

  const next = steps[revealed];
  if (!next) return { type: 'done' };
  const target = tabOf(next);
  if (!isOpen(target)) return { type: 'newChat' };
  // The chat the scenario goes on in still waits for an approval asked in the background.
  const pending = pendingApprovalIn(steps, revealed, answered, (step) => tabOf(step) === target);
  if (pending !== undefined) {
    return target === activeTabId
      ? { type: 'approve', index: pending }
      : { type: 'switch', tabId: target };
  }
  if (!isReaderStep(next)) return undefined;
  if (next.kind === 'look') {
    // Once the chat is on screen, the look is done and playback moves on by itself.
    return target === activeTabId ? undefined : { type: 'switch', tabId: target, look: true };
  }
  if (target !== activeTabId) return { type: 'switch', tabId: target };
  switch (next.kind) {
    case 'copy':
      return { type: 'copy', step: next };
    case 'paste':
      return { type: 'paste', step: next };
    case 'check':
      return { type: 'check', step: next };
    case 'press':
      return { type: 'press', step: next };
    case 'mode':
      return { type: 'mode', step: next };
    case 'connect':
      return { type: 'connect', step: next };
    default:
      return { type: 'send', step: next };
  }
};
