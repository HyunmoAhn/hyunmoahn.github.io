import { Step } from '../aiChatSimulator/types';

/** Dollars per million tokens. */
export interface Price {
  input: number;
  /** Writing to the cache with the default lifetime. */
  write: number;
  read: number;
  output: number;
}

export interface Model {
  name: string;
  price: Price;
}

/** read: taken from the cache. write: computed and stored. plain: computed, no cache involved. */
export type CacheState = 'read' | 'write' | 'plain';

export type StateLabels = Record<CacheState, string>;

/** Tokens of one API request, by how they are billed. `times` folds equal requests into one row. */
export interface Usage {
  read: number;
  write: number;
  output?: number;
  times?: number;
}

export interface LayerStack {
  title: string;
  note: string;
  layers: { group: string; items: string[] }[];
}

export interface LayerCompareData {
  /** Marks the top of a stack as the front of the request, and the bottom as its end. */
  front: string;
  back: string;
  stacks: LayerStack[];
  note: string;
}

export interface SendLabels {
  next: string;
  send: string;
  done: string;
  restart: string;
}

export interface ResendFlowData {
  app: { title: string; note: string };
  model: { title: string; idle: string; forgotten: string };
  /** What the app puts at the front of every request. */
  fixed: { label: string; tokens: number }[];
  /** One press of send each: the reader's message and the answer that comes back. */
  turns: { user: string; userTokens: number; answer: string; answerTokens: number }[];
  labels: SendLabels & { request: string; sent: string; again: string };
  note: string;
}

export interface RequestSeriesData {
  model: Model;
  blocks: { label: string; tokens: number }[];
  /** Each request sends this many blocks, counted from the front. */
  requests: { title: string; blocks: number }[];
  states: StateLabels;
  labels: { tokens: string; cost: string; uncached: string };
  note: string;
}

export interface ReuseBarData {
  rows: {
    title: string;
    parts: { label: string; note: string; state: CacheState; size: number }[];
  }[];
  states: StateLabels;
  note: string;
}

export interface LedgerRequest extends Usage {
  label: string;
}

export interface LedgerTurn {
  /** What the chat shows after the reader's message. */
  steps: Step[];
  requests: LedgerRequest[];
}

export interface LedgerSession {
  title: string;
  model: Model;
  turns: LedgerTurn[];
}

export interface SessionLedgerData {
  /** The messages the reader sends, one per press. */
  prompts: string[];
  session: LedgerSession;
  labels: {
    /** The heading over the requests. */
    ledger: string;
    /** Captions over a request's bar and its price. */
    input: string;
    cost: string;
    /** What the colors stand for. */
    read: string;
    write: string;
    plain: string;
    output: string;
    /** The two totals, and the share of the input that was a cache hit. */
    cached: string;
    uncached: string;
    share: string;
    empty: string;
    next: string;
    send: string;
    done: string;
    restart: string;
  };
  /** Written under the figure. Leave out when the figure needs no explaining. */
  note?: string;
}

export interface InvalidationData {
  event: string;
  columns: string[];
  rows: { event: string; cells: { text: string; state: CacheState }[] }[];
  states: StateLabels;
  note: string;
}

export interface SwitchCostData {
  chatTitle: string;
  chat: Step[];
  /** Tokens already in the conversation, and tokens each request writes back. */
  context: number;
  output: number;
  pairs: { stay: Model; move: Model }[];
  /**
   * `price` has `{price}` for a model's input price. `verdict` has `{cheaper}` for how many times
   * cheaper the new model's input is, and `{times}` for how many times more the request costs.
   */
  labels: {
    stay: string;
    move: string;
    price: string;
    verdict: string;
    /** The conversation's size, written in each bar before what happened to it. */
    context: string;
    hit: string;
    store: string;
    resave: string;
  };
  note: string;
}

export interface RequestCompareData {
  model: Model;
  /** The ways to go on that are compared, in the order their bars are drawn. */
  sides: string[];
  /** One request each: what every side sends for it. `tag` says it in words beside the name. */
  requests: {
    title: string;
    usages: (Usage & { tag: string; label?: string })[];
    /**
     * How the last side's cost compares with the first's. `{times}` is how many times more it
     * costs, `{fraction}` how many times less.
     */
    verdict: string;
  }[];
  states: StateLabels;
  note: string;
}
