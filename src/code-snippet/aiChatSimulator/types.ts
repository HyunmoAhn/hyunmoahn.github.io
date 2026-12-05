/**
 * Scenario data for ChatSimulator. One component serves the whole "AI에게 일 시키기" series;
 * each post only adds a scenario file.
 */

/**
 * A piece of an assistant reply.
 * - mixed: pulled in from another topic (split by topic)
 * - guess: made up because the AI could not see the source (tools)
 * - drift: differs from an instruction given earlier (compact, instruction file)
 */
export interface Segment {
  text: string;
  mark?: 'mixed' | 'guess' | 'drift';
}

export interface ChatTab {
  id: string;
  title: string;
}

interface BaseStep {
  /** Tab the step happens in. Single-tab scenarios can omit it. */
  tabId?: string;
  /** How much the step adds to the conversation the AI rereads, in tokens. */
  tokens: number;
  /**
   * Caption under the chat. It shows when playback stops after this step and waits for the
   * reader, so only the last note before each stop is read.
   */
  note?: string;
}

export interface UserStep extends BaseStep {
  kind: 'user';
  text: string;
}

export interface AssistantStep extends BaseStep {
  kind: 'assistant';
  content: Segment[];
  /** Seconds the reply took, shown under the message. */
  latency: number;
  /** Problems with the reply, shown as red badges under it. */
  issues?: string[];
  /** Things the reply got right, shown as green badges under it. */
  checks?: string[];
}

/** Collapses a stretch of conversation that the reader does not need to see. */
export interface SkipStep extends BaseStep {
  kind: 'skip';
  text: string;
}

/** The AI reaches outside the chat through a connected tool (MCP, connector). */
export interface ToolStep extends BaseStep {
  kind: 'tool';
  /** Connected service, e.g. "Google Drive". */
  tool: string;
  /** What it does, e.g. "'3분기 매출.xlsx' 읽기". */
  action: string;
  /** What came back, one line. */
  result: string;
  /** Set when the action changes something outside and needs the user's OK. */
  approval?: { question: string; answer: 'allow' | 'deny' };
}

/**
 * The reader sends `/compact`, and the conversation so far is replaced by a summary.
 * `tokens` is the summary's size.
 */
export interface CompactStep extends BaseStep {
  kind: 'compact';
  kept: string[];
  /** Details the summary dropped, shown struck through. */
  lost: string[];
}

/** An instruction file (AGENTS.md, CLAUDE.md, custom instructions) read at the start of a chat. */
export interface InstructionsStep extends BaseStep {
  kind: 'instructions';
  fileName: string;
  lines: string[];
}

/** Steps the reader triggers. Every other step plays on its own. */
export type ReaderStep = UserStep | CompactStep;

export type Step = UserStep | AssistantStep | SkipStep | ToolStep | CompactStep | InstructionsStep;

export interface Scenario {
  tabs: ChatTab[];
  steps: Step[];
  /** Tokens at which the context gauge is full. */
  contextLimit: number;
  /** Caption shown before any step with a note. */
  intro: string;
}
