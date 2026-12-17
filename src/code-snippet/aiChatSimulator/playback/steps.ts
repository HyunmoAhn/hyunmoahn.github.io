import {
  ConnectStep,
  Inbox,
  PageState,
  ReaderStep,
  SendStep,
  Step,
  SubagentStep,
  ToolStep,
} from '../types';

const MAX_TYPING_MS = 2400;
const REDUCED_MOTION_MS = 200;
/** How long the AI takes over each inbox mail it reads. */
export const MAIL_READ_MS = 220;
/** The pause after the last mail is read, before the next step shows up. */
const AFTER_READING_MS = 900;
/** How long the AI cursor takes to reach a button on the web page, click it and show the result. */
const AI_PRESS_MS = 1300;
/**
 * A summary waits this long, with the app showing that it summarizes, before it shows up. It is
 * longer than a reply on purpose: the reader should notice that the chat is being rewritten.
 */
export const SUMMARY_DELAY_MS = 3200;
/** The AI writes one file of a skill. Longer than reading one, so the files arrive one by one. */
const SKILL_WRITE_MS = 1100;
/** The AI decides to hand the work over, before the first subagent shows up. */
const SUBAGENT_MS = 900;
/** The AI briefs one subagent after another, this far apart. */
const SUBAGENT_BRIEF_MS = 800;
/** A subagent reads its brief this long before it starts working. */
const SUBAGENT_START_MS = 700;
/** The pause after the last result comes back, before the AI goes on. */
const AFTER_SUBAGENTS_MS = 700;
const AUTO_DELAY_MS = {
  tool: 900,
  skip: 700,
  instructions: 600,
  skill: 600,
  subagent: SUBAGENT_MS,
  summary: SUMMARY_DELAY_MS,
} as const;

export type ApprovalToolStep = ToolStep & { approval: NonNullable<ToolStep['approval']> };

/** Steps the reader triggers by pressing send. */
export const isSendStep = (step: Step): step is SendStep =>
  step.kind === 'user' || step.kind === 'compact';

/** Steps the reader triggers: send, copy, paste, check and press. */
export const isReaderStep = (step: Step): step is ReaderStep =>
  isSendStep(step) ||
  step.kind === 'copy' ||
  step.kind === 'paste' ||
  step.kind === 'check' ||
  step.kind === 'press' ||
  step.kind === 'mode' ||
  step.kind === 'look' ||
  step.kind === 'connect';

/**
 * Steps that happen outside the message list: in the file pane, on the clipboard, on the web page, on the mode chip, in the chat list.
 */
export const isFileStep = (step: Step) =>
  step.kind === 'copy' ||
  step.kind === 'paste' ||
  step.kind === 'check' ||
  step.kind === 'press' ||
  step.kind === 'mode' ||
  step.kind === 'look';

/**
 * A step that waits for the reader's answer in the chat before the scenario can go on: a tool call
 * that asks for 승인 or 거절, or a connection that asks to be allowed.
 */
export const needsApproval = (step: Step): step is ApprovalToolStep | ConnectStep =>
  (step.kind === 'tool' && step.approval !== undefined) || step.kind === 'connect';

/** Asked in a chat the reader is not looking at, so the other chats play on. */
const isBackgroundApproval = (step: ApprovalToolStep | ConnectStep) =>
  step.kind === 'tool' && step.approval.background === true;

/** True when the last step on screen is an approval request the reader has not answered. */
export const isAwaitingApproval = (steps: Step[], revealed: number, answered: number[]) => {
  const last = steps[revealed - 1];
  return (
    last !== undefined &&
    needsApproval(last) &&
    !isBackgroundApproval(last) &&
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

/** Services the reader has connected and allowed so far. */
export const connectedServices = (shown: { step: Step; approval?: { waiting: boolean } }[]) =>
  shown.flatMap(({ step, approval }) =>
    step.kind === 'connect' && approval?.waiting === false ? [step.service] : [],
  );

/** What the reader pasted into a message, one entry per thing copied over. */
export const pastedItems = (step: Step) => {
  if (step.kind !== 'user' || step.pasted === undefined) return [];
  return typeof step.pasted === 'string' ? [step.pasted] : step.pasted;
};

/** What the message box holds before the reader sends a reader step. */
export const commandText = (step: SendStep) => {
  if (step.kind === 'user') return step.rules ? `${step.text} ${step.rules}` : step.text;
  return step.instruction ? `/compact ${step.instruction}` : '/compact';
};

/**
 * How much of the rule-keeping the reader did by hand in the steps on screen: messages that spelled
 * out the rules, and messages that asked the AI to redo a reply that broke one.
 */
export const ruleProgress = (shown: { step: Step }[]) => {
  const sent = shown.flatMap(({ step }) => (step.kind === 'user' ? [step] : []));
  return {
    typed: sent.filter((step) => step.rules !== undefined).length,
    corrected: sent.filter((step) => step.corrects).length,
  };
};

/**
 * How much of a repeated piece of work went through the reader and the AI in the steps on screen:
 * messages that spelled out its steps, and rows of the scenario's big file the AI read itself.
 */
export const procedureProgress = (shown: { step: Step }[]) => ({
  typed: ruleProgress(shown).typed,
  rows: shown.reduce(
    (sum, { step }) => sum + (step.kind === 'tool' ? (step.load?.rows ?? 0) : 0),
    0,
  ),
});

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * How long the inbox takes to check off the mails a step reads through a tool. Mails the reader
 * pasted take no time: the AI did not read the inbox for them.
 */
const readingTime = (step: Step | undefined, inbox: Inbox | undefined) => {
  if (!step?.reads || !inbox || step.kind === 'user') return 0;
  const count = step.reads === 'all' ? inbox.mails.length : step.reads.length;
  return count * MAIL_READ_MS + AFTER_READING_MS;
};

/** Time for the reader to watch the AI press a button on the web page, before the next step. */
const pressingTime = (step: Step | undefined) =>
  step?.page?.pressed?.by === 'ai' ? AI_PRESS_MS : 0;

/**
 * When each subagent of a step is briefed, starts working and reports back, in ms after the step
 * shows up. The card plays these, and the next step waits until the last one has reported.
 */
export const subagentSchedule = (step: SubagentStep) =>
  step.tasks.map((task, index) => {
    const briefed = index * SUBAGENT_BRIEF_MS;
    const started = briefed + SUBAGENT_START_MS;
    return { briefed, started, done: started + task.seconds * 1000 };
  });

/** Time for the subagents of the step before to report back, before the next step. */
const subagentTime = (step: Step | undefined) =>
  step?.kind === 'subagent'
    ? Math.max(...subagentSchedule(step).map(({ done }) => done)) + AFTER_SUBAGENTS_MS
    : 0;

/**
 * How long an AI-side step takes to show up. A reply waits longer the slower it was, and a step
 * after one that reads mail waits until the inbox has checked off every mail. A step after the AI
 * presses a button on the web page waits until its cursor has got there.
 */
export const autoDelay = (step: Exclude<Step, ReaderStep>, previous?: Step, inbox?: Inbox) => {
  if (prefersReducedMotion()) return REDUCED_MOTION_MS + readingTime(previous, inbox);
  const reading = readingTime(previous, inbox) + pressingTime(previous) + subagentTime(previous);
  if (step.kind === 'assistant')
    return Math.min((step.latency ?? 0) * 250, MAX_TYPING_MS) + reading;
  if (step.kind === 'skill' && step.how === 'wrote') return SKILL_WRITE_MS + reading;
  return AUTO_DELAY_MS[step.kind] + reading;
};

/**
 * Steps before the first reader action are already on screen, like a chat that has just started.
 * An approval request stays on screen too, since the reader answers it in place.
 */
export const initialRevealedCount = (steps: Step[]) => {
  const firstStop = steps.findIndex((step) => isReaderStep(step) || needsApproval(step));
  if (firstStop === -1) return steps.length;
  // A connection is a reader step first: its request shows up only after the reader starts it.
  const first = steps[firstStop];
  return needsApproval(first) && !isReaderStep(first) ? firstStop + 1 : firstStop;
};

/** Tokens the AI rereads in one chat. A summary replaces everything before it. */
export const contextTokens = (chatSteps: Step[]) => {
  const lastSummary = chatSteps.map((step) => step.kind).lastIndexOf('summary');
  return chatSteps.slice(Math.max(lastSummary, 0)).reduce((sum, step) => sum + step.tokens, 0);
};

/**
 * Ids of the inbox mails the AI read by itself in the steps shown so far, and of those the reader
 * pasted into a message instead, and of those a reply went out to.
 */
export const readMailIds = (inbox: Inbox, shown: { step: Step }[]) => {
  const read = new Set<string>();
  const pasted = new Set<string>();
  const replied = new Set<string>();
  shown.forEach(({ step }) => {
    const ids = step.reads === 'all' ? inbox.mails.map(({ id }) => id) : (step.reads ?? []);
    ids.forEach((id) => (step.kind === 'user' ? pasted : read).add(id));
    step.replies?.forEach((id) => replied.add(id));
  });
  return { read, pasted, replied };
};

/**
 * What the scenario's web page shows after the steps on screen, and how much of the checking the
 * reader did by hand: presses on the page, and messages telling the AI it does not work.
 */
export const pageProgress = (shown: { step: Step }[]) => {
  const steps = shown.map(({ step }) => step);
  return {
    state: steps.reduce<PageState | undefined>((state, step) => step.page ?? state, undefined),
    presses: steps.filter((step) => step.kind === 'press').length,
    reports: steps.filter((step) => step.kind === 'user' && step.reports).length,
  };
};

/** Tokens the subagents on screen read in their own contexts, which the chat never rereads. */
export const subagentTokens = (shown: { step: Step }[]) =>
  shown.reduce(
    (sum, { step }) =>
      sum +
      (step.kind === 'subagent'
        ? step.tasks.reduce(
            (taskSum, task) => taskSum + task.reads.reduce((s, read) => s + read.tokens, 0),
            0,
          )
        : 0),
    0,
  );
