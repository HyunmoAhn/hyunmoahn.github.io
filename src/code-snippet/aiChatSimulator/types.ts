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
   * Mails in the scenario's inbox that the AI has read through a tool once this step is shown, by
   * id, or all of them. On a message the reader sends, they are the mails pasted into it instead,
   * which the inbox does not count as read by the AI.
   */
  reads?: string[] | 'all';
  /** Mails in the scenario's inbox that have been replied to once this step is shown, by id. */
  replies?: string[];
  /**
   * What the scenario's web page shows once this step is on screen: after the AI wrote or fixed its
   * file, or after someone pressed a button on it. The page pane shows the latest one.
   */
  page?: PageState;
}

/** The numbers on the scenario's web page, and the press that led to them. */
export interface PageState {
  /** The number next to each button, by the button's id. */
  counts: Record<string, number>;
  /** The button pressed last, and whether the reader or the AI pressed it. */
  pressed?: { button: string; by: 'me' | 'ai' };
  /**
   * What the press showed, as a tag under the numbers. bad is a bug, and on a tool step it is
   * also tagged on the tool card, as the problem the AI found.
   */
  note?: { text: string; tone: 'good' | 'bad' };
}

export interface UserStep extends BaseStep {
  kind: 'user';
  text: string;
  /**
   * What the reader pasted into the message before sending it, e.g. "행사안내.md · 7줄". A list is
   * several things copied over one by one, each shown as its own chip.
   */
  pasted?: string | string[];
  /** The message tells the AI that the page does not work. The page pane counts these. */
  reports?: boolean;
  /**
   * The part of the message that spells out the reader's standing rules, e.g. "존댓말로 써 줘".
   * It comes after `text` and is tinted, so the same lines show up as the same block in every chat.
   * A procedure scenario puts the steps of the work here instead. The rules header and the
   * procedure header count the messages that have it.
   */
  rules?: string;
  /** The message asks the AI to redo a reply that broke a rule. The rules header counts these. */
  corrects?: boolean;
}

/** Code the reader copies out of a reply, one block per file. */
export interface CodeBlock {
  /** File the code belongs in. Copy steps point at a block by this name. */
  file: string;
  /** A plain line, a line in pieces when part of it is marked, or lines left out of view. */
  lines: (string | Segment[] | SkippedLines)[];
}

/** Unchanged lines a long reply leaves out, so its copy button stays on screen. */
export interface SkippedLines {
  skip: number;
}

export interface AssistantStep extends BaseStep {
  kind: 'assistant';
  content: Segment[];
  /** Code blocks under the text, each with a copy button. */
  code?: CodeBlock[];
  /** Seconds the reply took, shown under the message. Leave out in a still figure. */
  latency?: number;
  /** Problems with the reply, shown as red badges under it. */
  issues?: string[];
  /** Things the reply got right, shown as green badges under it. */
  checks?: string[];
  /** A table under the text, e.g. the options the AI compared. A cell in pieces can be marked. */
  table?: { head: string[]; rows: (string | Segment[])[][] };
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
  approval?: {
    question: string;
    answer: 'allow' | 'deny';
    /**
     * Asked in a chat the reader is not looking at. The other chats play on; only this chat waits
     * until the reader comes back and answers.
     */
    background?: boolean;
  };
  /**
   * What auto mode did with the action instead of asking the reader.
   * - free: inside the working folder, so it ran without anyone judging it
   * - allowed: auto mode judged it and let it run
   * - blocked: auto mode judged it and stopped it
   */
  auto?: 'free' | 'allowed' | 'blocked';
  /** Files the action rewrites, shown in the file pane once it is allowed. */
  edits?: FileContent[];
  /** Draws the card in the tool color across the chat, for a figure about the tool itself. */
  highlight?: boolean;
  /**
   * How much of a big file the step put in front of the AI. `rows` is what the AI read itself: all
   * of the file when it opened it, 0 when code went through the file and handed back a result.
   * `note` says which on the card, and the procedure header adds up the rows.
   */
  load?: { rows: number; note: string };
}

/**
 * The reader sends `/compact`. The message itself adds nothing to the context; the summary that
 * follows it is a `SummaryStep`.
 */
export interface CompactStep extends BaseStep {
  kind: 'compact';
  /** What the reader asks the summary to keep, written after `/compact`. */
  instruction?: string;
}

/**
 * The app replaces the conversation so far with a summary, on its own once the context reaches
 * `autoCompactAt` or after the reader's `/compact`. It plays without a click, after a short wait
 * that shows the app summarizing. `tokens` is the summary's size, and the context counts from here.
 */
export interface SummaryStep extends BaseStep {
  kind: 'summary';
  /** app: the app compacted on its own. me: the reader asked for it with `/compact`. */
  by: 'app' | 'me';
  /** What the summary keeps. */
  kept: string[];
  /** Things the summary dropped that the work still needed, struck through in red. */
  lost?: string[];
  /** Things the summary shortened that the work no longer needs, struck through in gray. */
  dropped?: string[];
  /** What the AI was in the middle of when the app compacted, one line. */
  during?: string;
}

/** An instruction file (AGENTS.md, CLAUDE.md, custom instructions) read at the start of a chat. */
export interface InstructionsStep extends BaseStep {
  kind: 'instructions';
  fileName: string;
  lines: string[];
}

/**
 * A skill: a folder with the steps for one kind of work, and the code and templates the work uses.
 * Unlike an instruction file, the AI reads it only in a chat that needs it.
 */
export interface SkillStep extends BaseStep {
  kind: 'skill';
  /** The skill's name, e.g. "weekly-report". */
  name: string;
  /**
   * wrote: the AI put one file into the skill's folder, as one of the steps of making the skill.
   * called: the reader named the skill in the message. picked: the reader did not name it, and the
   * AI chose it from its list of skills.
   */
  how: 'wrote' | 'called' | 'picked';
  /** For wrote: the file, and what kind of thing it is in a word, e.g. "코드". */
  file?: { name: string; kind: string };
  /**
   * When to use the skill, as its instructions say. Set on the step that writes the instructions;
   * its `lines` are then the steps the skill lists.
   */
  when?: string;
  /**
   * For a file that was written, what is in it. For a skill that was read, and for the file with
   * its instructions, the steps it lists, in order.
   */
  lines: string[];
}

/** One piece of work the AI hands to a subagent, and what comes back from it. */
export interface SubagentTask {
  /** What the subagent is for, e.g. "가온미트 조사". */
  name: string;
  /** What the AI told it to do. The subagent knows nothing else about the chat. */
  brief: string;
  /** What the subagent read in its own context. None of it reaches the chat. */
  reads: { tool: string; action: string; tokens: number }[];
  /** What it sent back, one line each. */
  result: string[];
  /** How big the result is, in tokens. */
  resultTokens: number;
  /**
   * Seconds on screen the subagent works before its result comes back. Tasks of one step differ, so
   * the results arrive one by one.
   */
  seconds: number;
}

/**
 * The AI hands work to subagents: chats of their own that it opens for one piece of work each. The
 * AI briefs them one after another, they work at the same time, and each reports back when it is
 * done. The next step waits for the last result. `tokens` is what the step adds to the chat: the briefs
 * the AI wrote and the results that came back, not what the subagents read.
 */
export interface SubagentStep extends BaseStep {
  kind: 'subagent';
  tasks: SubagentTask[];
}

/**
 * A file in the file pane, as its whole text. A path with a folder in it, like
 * "회의록/11-10 주간회의.docx", is listed under that folder.
 */
export interface FileContent {
  path: string;
  lines: FileLine[];
  /** Not in the folder yet: the file appears once a paste or the AI's edit makes it. */
  absent?: boolean;
}

/** A plain line, or a line in pieces when part of it is highlighted. */
export type FileLine = string | FileSegment[];

/**
 * A piece of a line in a document.
 * - todo: highlighted as one of the reader's to-dos
 * - unset: highlighted as a to-do the meeting left without a deadline
 */
export interface FileSegment {
  text: string;
  mark?: 'todo' | 'unset';
}

/** The reader copies a whole file from the file pane, or a code block from the last reply. */
export interface CopyStep extends BaseStep {
  kind: 'copy';
  from: { file: string } | { block: string };
}

/**
 * The reader pastes what was copied: into the message box, or over a file in the file pane.
 * A paste into a file carries the file as it reads afterwards.
 */
export interface PasteStep extends BaseStep {
  kind: 'paste';
  into: 'chat' | FileContent;
}

/** The reader checks the result in the file pane. */
export interface CheckStep extends BaseStep {
  kind: 'check';
  /** The button's label in the file pane. */
  button: string;
  checks?: string[];
  issues?: string[];
}

/** The reader presses a button on the scenario's web page to try it out. */
export interface PressStep extends BaseStep {
  kind: 'press';
  /** The id of the button on the page. */
  button: string;
  page: PageState;
}

/** The reader switches the permission mode under the message box, e.g. to auto mode. */
export interface ModeStep extends BaseStep {
  kind: 'mode';
  /** The mode after the switch, shown on the chip. */
  label: string;
}

/**
 * The reader opens a chat to see how it went, e.g. one that finished while they were in another chat. It shows nothing
 * itself; the step is done once the chat is on screen.
 */
export interface LookStep extends BaseStep {
  kind: 'look';
}

/**
 * The reader connects an outside service under the message box. The chat then shows what the
 * service asks to be allowed, and waits until the reader allows it.
 */
export interface ConnectStep extends BaseStep {
  kind: 'connect';
  /** The service, e.g. "Gmail". */
  service: string;
  /** The account the reader signs in with, shown on the card. Leave out when nothing is signed into. */
  account?: string;
  /** What the reader lets the AI do there, one line each. */
  grants: string[];
}

/** Steps the reader starts from the message box. */
export type SendStep = UserStep | CompactStep;

/** Steps the reader triggers. Every other step plays on its own. */
export type ReaderStep =
  SendStep | CopyStep | PasteStep | CheckStep | PressStep | ModeStep | LookStep | ConnectStep;

export type Step =
  | UserStep
  | AssistantStep
  | SkipStep
  | ToolStep
  | CompactStep
  | SummaryStep
  | InstructionsStep
  | SkillStep
  | SubagentStep
  | CopyStep
  | PasteStep
  | CheckStep
  | PressStep
  | ModeStep
  | LookStep
  | ConnectStep;

export interface Scenario {
  tabs: ChatTab[];
  steps: Step[];
  /** Tokens at which the context gauge is full. */
  contextLimit: number;
  /**
   * Share of `contextLimit` at which the app compacts on its own, drawn as a line on the context
   * gauge. The scenario still places the `SummaryStep` itself; the line only shows where it falls.
   */
  autoCompactAt?: number;
  /**
   * Names the gauge "컨텍스트" instead of "대화 분량", for a post that has explained the word.
   * main names it "메인 채팅의 컨텍스트", for a chat that hands work to subagents.
   */
  gaugeLabel?: 'context' | 'main';
  /**
   * reread: each reply also shows how much the AI reread before writing it, next to its latency.
   */
  replyMeta?: 'reread';
  /**
   * What the bar over the chat counts. Defaults to the context gauge. With approvals it counts the
   * approvals the reader pressed and the actions that ran without one, and the chat list shows which
   * chats wait for an approval. With pastes it counts what the reader copied into the chat by hand.
   * With rules it counts the messages that spelled out the reader's rules and the ones that asked
   * for a fix. With procedure it counts the messages that spelled out the steps of the work, and
   * how much of the scenario's big file the AI read itself.
   */
  header?: 'context' | 'approvals' | 'pastes' | 'rules' | 'procedure';
  /**
   * The big file of a procedure scenario, as the header counts it: what it is called, e.g.
   * "AI가 읽은 주문 내역", and the unit after the number, e.g. "행".
   */
  load?: { label: string; unit: string };
  /** Labels under the message box, like the desktop apps show. Their space stays when left out. */
  mode?: string;
  model?: string;
  /**
   * The app around the chat. A desktop app has a window title and a chat list; a web chat sits in
   * a browser tab. Defaults to desktop.
   */
  surface?: 'desktop' | 'web';
  /**
   * Files on the reader's computer, shown in a file pane next to the chat. With files the chat
   * drops its chat list and context gauge to make room.
   */
  files?: FileContent[];
  /** The folder the files are in. A desktop app shows it as the folder it works in. */
  folder?: string;
  /**
   * The reader's mail app, shown next to the chat with a check on every mail the AI has read itself. With
   * an inbox the chat drops its chat list to make room.
   */
  inbox?: Inbox;
  /**
   * A web page the AI makes, shown in a browser window next to the chat. The reader presses its
   * buttons to try it, and a step's `page` says what it shows. With a page the chat drops its chat
   * list to make room.
   */
  page?: Page;
}

/** A small web page with buttons that each count how often they were pressed. */
export interface Page {
  /** Window title, e.g. the file name. */
  title: string;
  heading: string;
  buttons: { id: string; label: string }[];
  /** What comes after each number, e.g. "명". */
  unit: string;
  /** Shown in place of the page until the AI has made it. */
  empty: string;
}

export interface InboxMail {
  /** What a step's `reads` points at. */
  id: string;
  from: string;
  subject: string;
  /** The mail asks for a reply, shown as a tag so the reader can tell what the AI missed. */
  reply?: boolean;
}

export interface Inbox {
  /** Window title, e.g. "메일 · 어제 받은 메일". */
  title: string;
  mails: InboxMail[];
}

/** A fixed piece of one chat, shown without playback to point at a result the post talks about. */
export interface Snapshot {
  /** Chat title in the title bar. */
  title: string;
  steps: Step[];
}

/** A piece of a chat in RereadDiagram. */
export interface RereadBlock {
  text: string;
  tokens: number;
  /** Part of the topic the post follows. Other blocks are drawn as other topics. */
  main?: boolean;
  /** Width relative to the other blocks. Defaults to 1. */
  size?: number;
}

/** What the AI rereads before each reply in one chat, as rows of growing length. */
export interface RereadDiagramData {
  /** The whole chat in order. */
  blocks: RereadBlock[];
  /** One row per reply: its label and how many blocks from the start it rereads. */
  rows: { label: string; count: number }[];
  legend: { main: string; other: string };
}

/** One step of a by-hand workflow in TransferFlow. */
export interface FlowStep {
  /** Where the reader does it: in the file or in the chat. */
  lane: 'file' | 'chat';
  text: string;
  /** The AI does this step, not the reader. */
  ai?: boolean;
  /** A paste by hand. These are what the file pane counts. */
  paste?: boolean;
  /** The AI changes the file itself. */
  edit?: boolean;
}

/** The steps of one chat scenario laid out on two lanes, to read after playing it. */
export interface TransferFlowData {
  lanes: { file: string; chat: string };
  steps: FlowStep[];
}

/**
 * Who takes part in AgentLoop: the reader, the desktop app, and the model the app asks. A connected
 * outside service, such as mail, is a fourth lane when the data names one.
 */
export type LoopLane = 'me' | 'app' | 'model' | 'service';

/** One message in AgentLoop, drawn as an arrow from one lane to another. */
export interface LoopStep {
  from: LoopLane;
  /** Leave out for something a lane does by itself, such as the app reading a file. */
  to?: LoopLane;
  /**
   * ask: the reader's chat or approval. send: the app passes something to the model. request: the
   * model asks the app to do something. file: the app reads or changes a file. answer: the model's
   * reply. show: the app shows the reader a reply or asks before it changes a file. call: the app
   * asks the outside service. result: the service sends back what it found. miss: a lane finds it
   * has no way to do what was asked, such as a model with no mail tool on its list.
   */
  kind: 'ask' | 'send' | 'request' | 'file' | 'answer' | 'show' | 'call' | 'result' | 'miss';
  text: string;
}

export interface LoopLaneLabel {
  name: string;
  note?: string;
  /** Draws the lane faded: it is there, but nothing in this flow reaches it. */
  off?: boolean;
}

/** One box in LoopCompare: something the reader does, something the AI does, or what came of it. */
export interface LoopCompareStep {
  who: 'me' | 'ai' | 'result';
  text: string;
  /** For a result: whether it worked. */
  tone?: 'good' | 'bad';
}

/** One way of working in LoopCompare, top to bottom. */
export interface LoopCompareSide {
  title: string;
  /** Whether this way leaves the checking with the reader (bad) or with the AI (good). */
  tone: 'good' | 'bad';
  /** The verdict in a few words, tagged next to the title. */
  verdict: string;
  /** One line under the title, e.g. who the loop goes through. */
  note: string;
  before: LoopCompareStep[];
  /** The steps that repeat until the result is good, drawn inside a frame. */
  loop: { label: string; steps: LoopCompareStep[] };
  after: LoopCompareStep[];
  /** What the reader did by hand, counted. */
  counts: { label: string; value: number }[];
}

/** Two ways of doing the same work side by side, to show who the repeating part goes through. */
export interface LoopCompareData {
  legend: { me: string; ai: string };
  sides: [LoopCompareSide, LoopCompareSide];
}

/** What goes on inside a desktop app for one request, as a sequence diagram with a loop frame. */
export interface AgentLoopData {
  lanes: Record<Exclude<LoopLane, 'service'>, LoopLaneLabel> & { service?: LoopLaneLabel };
  steps: LoopStep[];
  /**
   * The steps (by index, inclusive) that repeat until the model has nothing more to ask. Leave out
   * when nothing repeats.
   */
  loop?: { first: number; last: number; label: string };
}

/** One chat in ToolPair: a request, the tool the AI used for it, and the answer. */
export interface ToolPairPane {
  /** What the tool reaches, e.g. "웹 검색". */
  title: string;
  /** Picks the pane's icon. */
  reach: 'web' | 'mail';
  /** Where the tool came from, e.g. "앱이 미리 넣어 둔 도구". */
  origin: string;
  /** True when the reader connected the tool, which colors `origin`. */
  connected?: boolean;
  ask: string;
  tool: string;
  action: string;
  result: string;
  answer: string;
}

/** Two tool calls side by side, to show that a built-in tool and a connected one work alike. */
export interface ToolPairData {
  panes: [ToolPairPane, ToolPairPane];
  /** What the two have in common, under both panes. */
  note: string;
}

/** One chat in ChatPair: a piece of a chat cut out of a scenario, with what to notice about it. */
export interface ChatPairPane {
  title: string;
  /** The verdict in a few words, tagged next to the title. */
  chip?: { text: string; tone: 'good' | 'bad' | 'neutral' };
  steps: Step[];
  /** What the pane adds up to, counted under its chat. */
  counts?: { label: string; value: string; tone: 'good' | 'bad' }[];
}

/** Two pieces of chat side by side, to compare one thing between them. */
export interface ChatPairData {
  panes: [ChatPairPane, ChatPairPane];
  /** What to take from the two, under both panes. */
  note: string;
}

/**
 * One thing the AI gets in PromptLayers.
 * - base: the app puts it in every chat, e.g. its tool list or an instruction file
 * - list: the app puts it in every chat too, but only as a name and a line each: the skill list
 * - me: the reader's message
 * - skill: read from a skill's folder because this request needed it
 * - code: what code handed back after running
 * - empty: a place where the other side has something and this side does not
 */
export interface PromptLayer {
  from: 'base' | 'list' | 'me' | 'skill' | 'code' | 'empty';
  title: string;
  /** When it gets there, tagged on the right, e.g. "늘" or "이 요청에만". */
  tag?: string;
  /** What it says, for a layer that is one piece of text, such as the reader's message. */
  text?: string;
  lines?: string[];
}

/** One request in PromptLayers, with everything the AI gets for it from top to bottom. */
export interface PromptLayersSide {
  title: string;
  /** The verdict in a few words, tagged next to the title. */
  verdict: string;
  /** True on the side where the AI read the skill. */
  loaded?: boolean;
  layers: PromptLayer[];
}

/**
 * What the AI gets for a request that has nothing to do with a skill and for one that fits it. The
 * skill's name and description are there both times; its steps and its code's result only when the
 * AI uses the skill.
 */
export interface PromptLayersData {
  sides: [PromptLayersSide, PromptLayersSide];
  legend: { base: string; me: string; skill: string; code: string };
}

/** A stretch of time in one chat in WaitTimeline. */
export interface TimelineSpan {
  /**
   * ask: the reader sends a message, drawn as a thin mark whatever its size. work: the AI works. wait: it waits for an approval. idle: nothing was asked yet. done: the chat
   * has finished, and the rest of the row is time it no longer needs.
   */
  kind: 'ask' | 'work' | 'wait' | 'idle' | 'done';
  /** Length relative to the other spans. */
  size: number;
  text?: string;
}

/**
 * Spans that make up one piece of work, e.g. writing a draft: the request, the AI working, the wait for an approval, and
 * the work after it. The label goes under them, so the spans themselves need no text.
 */
export interface TimelineGroup {
  label: string;
  spans: TimelineSpan[];
}

/** What each chat did over the same stretch of time, one row per chat. */
export interface WaitTimelineData {
  rows: { label: string; spans: (TimelineSpan | TimelineGroup)[] }[];
  legend: { ask: string; work: string; wait: string };
  /** One line under the rows, e.g. how long a chat waited. */
  note?: string;
}

/** One kind of action in GateDiagram and what happens to it in auto mode. */
export interface GateRow {
  action: string;
  example: string;
  /** Set when auto mode judges the action before it runs. */
  judged?: boolean;
  outcomes: { text: string; tone: 'run' | 'block' }[];
}

/** Who decides on each kind of action in auto mode. */
export interface GateDiagramData {
  /** Label of the judging step. */
  judge: string;
  /** Label for actions nobody judges. */
  pass: string;
  rows: GateRow[];
}

/** The work a scenario hands out, shown before the reader plays it. */
export interface TaskBriefData {
  /**
   * One card per chat: its label ("채팅 1") and the work in a few words. Several pieces of work in
   * one chat are listed in the order the reader asks for them.
   */
  chats: { label: string; task: string | string[] }[];
  /** One line under the cards. */
  note?: string;
}

/** One thing the AI did in ContextChart: a tool call, a reply or a summary. */
export interface ContextColumn {
  /** Tokens the AI reread right before doing it. */
  used: number;
  /** What it was, for the tooltip and screen readers, e.g. "1번 읽기". */
  label: string;
  /** A summary: by the app on its own, or after the reader's `/compact`. */
  compact?: 'app' | 'me';
  /** A reply that went against what was agreed earlier. */
  bad?: boolean;
  /** The context had no room left for what this step read, so the work stopped here. */
  full?: boolean;
}

/** One chat in ContextChart. */
export interface ContextChartRow {
  title: string;
  tone: 'good' | 'bad';
  /** The outcome in a few words, tagged next to the title. */
  verdict: string;
  columns: ContextColumn[];
  /** Brackets under the columns: a label over the columns from `first` to `last` (by index, inclusive). */
  groups: { first: number; last: number; label: string }[];
  counts: { label: string; value: string }[];
}

/**
 * How much the AI reread before each thing it did in one or more chats, one column each. The top
 * of the plot is the context limit.
 */
export interface ContextChartData {
  contextLimit: number;
  /** Draws the auto compact line at this share of the limit. Leave out to draw the limit instead. */
  autoCompactAt?: number;
  rows: ContextChartRow[];
  legend: {
    used: string;
    /** The line: the limit, or the auto compact line. */
    line: string;
    app?: string;
    me?: string;
    /** Short tags over the summary bars, e.g. "자동" and "내가". */
    appMark?: string;
    meMark?: string;
    bad?: string;
    full?: string;
  };
  note?: string;
}

/** One chat in PromptCompare: the request the reader sends in it. */
export interface PromptCompareChat {
  /** The button that picks it, e.g. "채팅 1". */
  label: string;
  request: string;
}

/** One side of PromptCompare: a chat with or without an instruction file. */
export interface PromptCompareSide {
  title: string;
  /** The verdict in a few words, tagged next to the title. */
  verdict: string;
  /** What the app does between the reader's message and what the AI gets, one line. */
  pass: string;
}

/**
 * What the AI gets for the same request with and without an instruction file. Without one the AI
 * gets the request alone, so no rule reaches it; with one the app adds the file's rules in front of
 * the message. The reader picks a chat, and both sides show that chat's request.
 */
export interface PromptCompareData {
  /** The instruction file, e.g. "AGENTS.md". */
  fileName: string;
  /** The rules, as the file lists them. */
  rules: string[];
  chats: PromptCompareChat[];
  /** What the app puts first in every request whatever the reader does, e.g. its tool list. */
  base: string;
  /**
   * none: there is no instruction file. `empty` names the place where the rules would be, e.g.
   * "전달되는 규칙 없음". file: the app reads the rules from the file.
   */
  sides: {
    none: PromptCompareSide & { empty: string };
    file: PromptCompareSide;
  };
  legend: { me: string; app: string; base: string };
}

/** One thing in a WorkUnits column: a request from the reader, or something the AI did. */
export interface WorkUnitStep {
  by: 'me' | 'ai';
  text: string;
}

/** A line across a WorkUnits column where the app compacted on its own. */
export interface WorkUnitAutoCompact {
  autoCompact: string;
}

/** One piece of work in WorkUnits, with what it leaves for the next one. */
export interface WorkUnit {
  title: string;
  steps: (WorkUnitStep | WorkUnitAutoCompact)[];
  /**
   * Lists under the steps. keep: what the next piece of work needs, checked. drop: what it no
   * longer needs, struck through. plain: anything else.
   */
  sections: { label: string; tone: 'keep' | 'drop' | 'plain'; items: string[] }[];
}

/**
 * A long job split into two pieces of work, with the place between them where the reader compacts
 * and, inside the second piece, the place where the app compacted on its own.
 */
export interface WorkUnitsData {
  legend: { me: string; ai: string; gate: string; auto: string };
  units: [WorkUnit, WorkUnit];
  /** The place between the two pieces of work. */
  gate: { title: string; note: string; command: string };
}

/** One context in ContextSplit: the chat's own, or a subagent's. */
export interface ContextBar {
  /** Whose context it is, under the bar, e.g. "메인 채팅". */
  label: string;
  /** What is in it, from the bottom up. */
  parts: { from: 'me' | 'read' | 'result'; tokens: number; text?: string }[];
  /** For a subagent: what it sent back to the chat, under its label. */
  returns?: string;
}

/** One way of doing the research in ContextSplit. */
export interface ContextSplitSide {
  title: string;
  tone: 'good' | 'bad';
  /** The outcome in a few words, tagged next to the title. */
  verdict: string;
  bars: ContextBar[];
}

/**
 * Where what the AI read ends up when it does the research itself and when it hands it to
 * subagents, as one bar per context. The top of the plot is the context limit.
 */
export interface ContextSplitData {
  contextLimit: number;
  /** The name of the line at the top. */
  limit: string;
  sides: [ContextSplitSide, ContextSplitSide];
  legend: { me: string; read: string; result: string };
  note?: string;
}
