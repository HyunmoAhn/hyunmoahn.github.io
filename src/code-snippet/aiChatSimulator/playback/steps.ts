import { ReaderStep, SendStep, Step, ToolStep } from '../types';

const MAX_TYPING_MS = 2400;
const REDUCED_MOTION_MS = 200;
const AUTO_DELAY_MS = { tool: 900, skip: 700, instructions: 600 } as const;

export type ApprovalToolStep = ToolStep & { approval: NonNullable<ToolStep['approval']> };

/** Steps the reader triggers by pressing send. */
export const isSendStep = (step: Step): step is SendStep =>
  step.kind === 'user' || step.kind === 'compact';

/** Steps the reader triggers: send, copy, paste and check. */
export const isReaderStep = (step: Step): step is ReaderStep =>
  isSendStep(step) ||
  step.kind === 'copy' ||
  step.kind === 'paste' ||
  step.kind === 'check' ||
  step.kind === 'mode' ||
  step.kind === 'look';

/**
 * Steps that happen outside the message list: in the file pane, on the clipboard, on the mode chip, in the chat list.
 */
export const isFileStep = (step: Step) =>
  step.kind === 'copy' ||
  step.kind === 'paste' ||
  step.kind === 'check' ||
  step.kind === 'mode' ||
  step.kind === 'look';

/** A tool call that waits for the reader's 허락 or 거절 before the AI can go on. */
export const needsApproval = (step: Step): step is ApprovalToolStep =>
  step.kind === 'tool' && step.approval !== undefined;

/** True when the last step on screen is an approval request the reader has not answered. */
export const isAwaitingApproval = (steps: Step[], revealed: number, answered: number[]) => {
  const last = steps[revealed - 1];
  return (
    last !== undefined &&
    needsApproval(last) &&
    !last.approval.background &&
    !answered.includes(revealed - 1)
  );
};

/**
 * The approval request a chat is stuck on: one asked in the background that the reader has not
 * answered. Undefined when the chat is free to go on.
 */
export const pendingApprovalIn = (
  steps: Step[],
  revealed: number,
  answered: number[],
  isInChat: (step: Step) => boolean,
) => {
  const index = steps.findIndex(
    (step, i) => i < revealed && needsApproval(step) && !answered.includes(i) && isInChat(step),
  );
  return index === -1 ? undefined : index;
};

/** The permission mode after the mode switches on screen, if the reader switched it. */
export const currentMode = (shown: Step[]) =>
  shown.reduce<string | undefined>(
    (mode, step) => (step.kind === 'mode' ? step.label : mode),
    undefined,
  );

/** What the message box holds before the reader sends a reader step. */
export const commandText = (step: SendStep) => (step.kind === 'user' ? step.text : '/compact');

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/** How long an AI-side step takes to show up. A reply waits longer the slower it was. */
export const autoDelay = (step: Exclude<Step, ReaderStep>) => {
  if (prefersReducedMotion()) return REDUCED_MOTION_MS;
  if (step.kind === 'assistant') return Math.min(step.latency * 250, MAX_TYPING_MS);
  return AUTO_DELAY_MS[step.kind];
};

/**
 * Steps before the first reader action are already on screen, like a chat that has just started.
 * An approval request stays on screen too, since the reader answers it in place.
 */
export const initialRevealedCount = (steps: Step[]) => {
  const firstStop = steps.findIndex((step) => isReaderStep(step) || needsApproval(step));
  if (firstStop === -1) return steps.length;
  return needsApproval(steps[firstStop]) ? firstStop + 1 : firstStop;
};

/** Tokens the AI rereads in one chat. A compact replaces everything before it. */
export const contextTokens = (chatSteps: Step[]) => {
  const lastCompact = chatSteps.map((step) => step.kind).lastIndexOf('compact');
  return chatSteps.slice(Math.max(lastCompact, 0)).reduce((sum, step) => sum + step.tokens, 0);
};
