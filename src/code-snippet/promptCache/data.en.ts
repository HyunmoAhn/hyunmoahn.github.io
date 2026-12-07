import { FABLE, ASTRA, SOL, SONNET, say, skip, tool } from './data';
import {
  InvalidationData,
  LayerCompareData,
  RequestSeriesData,
  ResendFlowData,
  RequestCompareData,
  ReuseBarData,
  SessionLedgerData,
  StateLabels,
  SwitchCostData,
} from './types';

/** The English text of `data.ts`. The models, tokens and requests are the same. */
const states: StateLabels = {
  read: 'Cache hit',
  write: 'Cache write',
  plain: 'Regular input',
};

const ledgerLabels: SessionLedgerData['labels'] = {
  ledger: 'API requests',
  input: 'Input sent',
  cost: 'Cost',
  read: states.read,
  write: states.write,
  plain: states.plain,
  output: 'Output',
  cached: 'With the cache',
  uncached: 'Without the cache',
  share: 'Cache hits in the input',
  empty: 'Send a message and the API requests behind it are listed here.',
  next: 'Next message',
  send: 'Send',
  done: 'Every message has been sent.',
  restart: 'Start over',
};

export const cacheResend: ResendFlowData = {
  app: { title: 'App', note: 'Keeps the whole conversation' },
  model: {
    title: 'LLM',
    idle: 'No request received',
    forgotten: 'Keeps nothing once the answer is sent',
  },
  fixed: [
    { label: 'System prompt', tokens: 12000 },
    { label: 'Tool definitions', tokens: 8000 },
    { label: 'Instruction files', tokens: 5000 },
  ],
  turns: [
    {
      user: 'Find why payments fail',
      userTokens: 200,
      answer: 'An expired session is the cause',
      answerTokens: 900,
    },
    {
      user: 'How should we fix it?',
      userTokens: 200,
      answer: 'Refresh it, then retry',
      answerTokens: 900,
    },
    { user: 'Fix it that way', userTokens: 200, answer: 'Fixed', answerTokens: 900 },
  ],
  labels: {
    request: 'Request',
    sent: 'Tokens sent this time',
    again: 'Of those, also sent in the request before',
    next: 'Next message',
    send: 'Send',
    done: 'Every message has been sent.',
    restart: 'Start over',
  },
  note: 'Only one message is new, but the request carries everything before it again.',
};

export const cacheLayers: LayerCompareData = {
  front: 'Front of the request',
  back: 'End of the request',
  stacks: [
    {
      title: 'Claude Code',
      note: 'As the Claude docs describe it',
      layers: [
        { group: 'System and tools', items: ['System prompt', 'Tool definitions'] },
        { group: 'Instructions', items: ['CLAUDE.md', 'Memory', 'Rules'] },
        { group: 'Conversation', items: ['My messages', "The AI's answers", 'Tool results'] },
      ],
    },
    {
      title: 'Codex',
      note: 'As the OpenAI post describes it',
      layers: [
        { group: 'System and tools', items: ['instructions', 'tools'] },
        {
          group: 'Instructions',
          items: ['Permission and sandbox settings', 'AGENTS.md', 'Environment info'],
        },
        { group: 'Conversation', items: ['My messages', "The AI's answers", 'Tool results'] },
      ],
    },
  ],
  note: 'Both apps send all of it again, top to bottom, with every request.',
};

export const cacheRequests: RequestSeriesData = {
  model: FABLE,
  blocks: [
    { label: 'What the app adds (system, tools, instructions)', tokens: 25000 },
    { label: 'My message', tokens: 200 },
    { label: 'First tool call and its result', tokens: 6300 },
    { label: 'Second tool call and its result', tokens: 4400 },
  ],
  requests: [
    { title: 'Request 1', blocks: 2 },
    { title: 'Request 2', blocks: 3 },
    { title: 'Request 3', blocks: 4 },
  ],
  // This figure only tells a hit from what is new; the storing price is in the note.
  states: { ...states, write: 'New input' },
  labels: { tokens: 'tokens', cost: 'Input cost', uncached: 'Without the cache' },
  note: 'Input cost at Claude Fable 5.2 prices. New input is billed at the cache write price ($10 per million tokens) and cache hits at $0.20. Without the cache, input is $8.',
};

export const cacheReuse: ReuseBarData = {
  rows: [
    {
      title: 'Without the cache',
      parts: [
        {
          label: 'The first 31,500 tokens',
          note: 'Computed again from the start',
          state: 'plain',
          size: 5,
        },
        { label: '4,400 new tokens', note: 'Computed', state: 'plain', size: 1 },
      ],
    },
    {
      title: 'With the cache',
      parts: [
        {
          label: 'The first 31,500 tokens',
          note: 'Loaded from the stored result',
          state: 'read',
          size: 5,
        },
        { label: '4,400 new tokens', note: 'Computed and stored', state: 'write', size: 1 },
      ],
    },
  ],
  states,
  note: "How the model handles request 3 of the figure above. The stored result is attention's K and V matrices.",
};

export const cacheSession: SessionLedgerData = {
  prompts: [
    'Read the payment failure logs and find the cause',
    'How should we fix it?',
    'Fix it that way',
  ],
  session: {
    title: 'Finding why payments fail',
    model: FABLE,
    turns: [
      {
        steps: [
          tool('Bash', 'grep "payment failed" logs/app.log', '42 lines'),
          tool('Read', 'src/payment/session.ts', '180 lines'),
          say(
            'After the session expires, the payment request still goes out with the old token and gets a 401. The cause is that it carries on even when refreshSession() fails.',
          ),
        ],
        requests: [
          { label: 'Request 1', read: 0, write: 25200, output: 300 },
          { label: 'Request 2', read: 25200, write: 6300, output: 400 },
          { label: 'Request 3', read: 31500, write: 4400, output: 900 },
        ],
      },
      {
        steps: [
          tool('Read', 'src/payment/client.ts', '220 lines'),
          say(
            'Check whether the session has expired before requesting the payment. If it has, refresh it and retry once.',
          ),
        ],
        requests: [
          { label: 'Request 4', read: 35900, write: 1100, output: 300 },
          { label: 'Request 5', read: 37000, write: 5300, output: 1000 },
        ],
      },
      {
        steps: [
          tool('Edit', 'src/payment/client.ts', '12 lines changed'),
          say('Fixed. If the session has expired, it is refreshed and the payment retried once.'),
        ],
        requests: [
          { label: 'Request 6', read: 42300, write: 1200, output: 600 },
          { label: 'Request 7', read: 43500, write: 1100, output: 400 },
        ],
      },
    ],
  },
  labels: ledgerLabels,
  note: 'After one message, every tool call the AI makes sends one more request. A bar is as long as the input its request carried, and costs are at Claude Fable 5.2 prices.',
};

const hit = { text: 'Cache hit', state: 'read' } as const;
const none = { text: 'No cache', state: 'write' } as const;

export const cacheInvalidation: InvalidationData = {
  event: 'What happened',
  columns: ['System and tools', 'Instructions', 'Conversation'],
  rows: [
    { event: 'Sent the next message', cells: [hit, hit, hit] },
    { event: 'Paused past the cache lifetime', cells: [none, none, none] },
    { event: 'The tool list changed', cells: [none, none, none] },
    { event: 'The instructions changed', cells: [hit, none, none] },
    { event: 'Switched models', cells: [none, none, none] },
    { event: 'compact', cells: [hit, none, none] },
  ],
  // What the reader sees right after the event: the part has no cache to hit.
  states: { ...states, write: 'No cache' },
  note: 'The columns run from the front of the request to its end. When one changes, every column after it has no cache and is written again by the next request.',
};

export const cacheSwitch: SwitchCostData = {
  chatTitle: 'A conversation after the analysis',
  chat: [
    skip('100k tokens of conversation from the analysis'),
    say('The cause was that the payment was not retried after the session expired. It is fixed.'),
    { kind: 'user', tokens: 0, text: '/model sonnet' },
    { kind: 'user', tokens: 0, text: 'Write the commit message' },
    say('fix: retry payment after session refresh'),
  ],
  context: 100000,
  output: 1000,
  pairs: [
    { stay: FABLE, move: SONNET },
    { stay: ASTRA, move: SOL },
  ],
  labels: {
    stay: 'Stay',
    move: 'Switch',
    price: '{price} per million input tokens',
    verdict: 'The input price is 1/{cheaper}, but this request costs {times}× as much',
    context: '100k tokens',
    hit: 'Cache hit',
    store: 'Written again',
    resave: 'The whole conversation written again',
  },
  note: 'One request that writes a commit message after the model switch. A bar is as long as the conversation the request carried, and the cost on the right includes 1,000 output tokens.',
};

export const cacheCompact: RequestCompareData = {
  model: FABLE,
  sides: ['Carry on as is', 'Compact, then carry on'],
  requests: [
    {
      title: 'The first request after compact',
      usages: [
        { read: 150000, write: 0, tag: '150k tokens, all cache hits', label: '150k tokens' },
        { read: 20000, write: 9000, tag: '29k tokens, the 9k summary written again' },
      ],
      verdict: 'It sends one fifth of the input, but this request costs {times}× as much',
    },
    {
      title: 'Every request after that',
      usages: [
        { read: 150000, write: 0, tag: '150k tokens, all cache hits', label: '150k tokens' },
        { read: 29000, write: 0, tag: '29k tokens, the summary is a cache hit too' },
      ],
      verdict: 'Each request costs 1/{fraction} as much',
    },
  ],
  states,
  note: 'A bar is as long as the input one request carried, and costs are at Claude Fable 5.2 prices. The output costs the same on both sides, so it is left out.',
};
