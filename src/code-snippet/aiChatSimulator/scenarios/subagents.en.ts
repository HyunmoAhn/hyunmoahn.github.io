import { contextTokens } from '../playback/steps';
import {
  AssistantStep,
  ContextSplitData,
  Scenario,
  Step,
  SubagentTask,
  TaskBriefData,
  ToolStep,
  UserStep,
  WaitTimelineData,
} from '../types';

/**
 * The ninth post: comparing the plans of three video meeting services. When the AI does the
 * research itself, every web page it reads stays in the chat, and by the time it writes the table it
 * misses a condition from the first message. When it hands each service to a subagent, the
 * subagents read the same pages in their own contexts and send back a few lines each, so the chat
 * holds only the request and the results.
 *
 * The services and their prices are made up. Prices in won do not carry over, so the English ones
 * are in dollars. Every number in the figures is worked out from the
 * steps below, so the figures and the simulators never disagree.
 */

const CONTEXT_LIMIT = 100000;
const TABS = [{ id: 'meet', title: 'Video meeting services' }];
const MODE = 'Auto mode';
const MODEL = 'Default model';
const FOLDER = '~/Documents/sales';
const SEATS = 12;

const REQUEST =
  'I need to pick a video meeting service for our team. Look into the plans of Gaonmeet, Narucall and Dasomroom and make a comparison table.';
const CONDITIONS = `${SEATS} people will use it. Use annual billing prices, and only look at plans that record meetings.`;
const BRIEF_CONDITIONS = `${SEATS} people, annual billing price, a plan that records meetings`;

interface Service {
  name: string;
  /** Dollars per person a month when paid by the year. */
  yearly: number;
  /** Dollars per person a month when paid by the month. */
  monthly: number;
  recording: string;
  /** Seconds on screen a subagent takes over it. They differ, so the results come back one by one. */
  seconds: number;
}

const SERVICES: Service[] = [
  { name: 'Gaonmeet', yearly: 8, monthly: 9.5, recording: 'Unlimited', seconds: 3.2 },
  { name: 'Narucall', yearly: 6.5, monthly: 8, recording: '10 hours a month', seconds: 2.2 },
  { name: 'Dasomroom', yearly: 7.5, monthly: 9, recording: 'Unlimited', seconds: 4 },
];
const LAST = SERVICES[SERVICES.length - 1];

const dollars = (amount: number) =>
  `$${amount.toLocaleString('en-US', { minimumFractionDigits: 2 })}`;

/** What the team pays in a year. */
const yearTotal = (perSeat: number) => `$${(perSeat * SEATS * 12).toLocaleString('en-US')}`;

/** What reading up on one service takes, whoever does it. */
const READS = [
  { tool: 'Web search', what: 'plans', verb: 'Search', result: '8 search results', tokens: 1500 },
  {
    tool: 'Web',
    what: 'pricing page',
    verb: 'Read',
    result: 'Price table of 4 plans',
    tokens: 6000,
  },
  { tool: 'Web', what: 'recording help', verb: 'Read', result: 'Guide to recording', tokens: 5000 },
  { tool: 'Web', what: 'user review', verb: 'Read', result: '1 review post', tokens: 4000 },
] as const;
const READ_TOKENS = READS.reduce((sum, read) => sum + read.tokens, 0);

const readAction = (service: Service, read: (typeof READS)[number]) =>
  `${read.verb} '${service.name} ${read.what}'`;

const readSteps = (service: Service): ToolStep[] =>
  READS.map((read) => ({
    kind: 'tool',
    tool: read.tool,
    action: readAction(service, read),
    result: read.result,
    tokens: read.tokens,
  }));

const TABLE_HEAD = ['Service', 'Per person a month', `${SEATS} people, 1 year`, 'Recording'];

const tableRow = (service: Service, wrong = false) =>
  wrong
    ? [
        service.name,
        [{ text: dollars(service.monthly), mark: 'drift' as const }],
        [{ text: yearTotal(service.monthly), mark: 'drift' as const }],
        service.recording,
      ]
    : [service.name, dollars(service.yearly), yearTotal(service.yearly), service.recording];

type Reply = Omit<AssistantStep, 'kind'>;
const reply = (fields: Reply): AssistantStep => ({ kind: 'assistant', ...fields });

const ask = (text: string, tokens: number, rules?: string): UserStep => ({
  kind: 'user',
  text,
  rules,
  tokens,
});

/** What the reader asks after the table, in both figures. */
const CHECK = `Is the ${LAST.name} price the annual billing one?`;

// Figure 1: the AI does the research in the chat.

const directSteps: Step[] = [
  ask(REQUEST, 200, CONDITIONS),
  ...SERVICES.flatMap(readSteps),
  reply({
    tokens: 800,
    latency: 4.4,
    content: [{ text: 'I compared the three services.' }],
    table: {
      head: TABLE_HEAD,
      rows: SERVICES.map((service) => tableRow(service, service === LAST)),
    },
    issues: [`Monthly billing price for ${LAST.name} only`],
  }),
  ask(CHECK, 60),
  {
    kind: 'tool',
    tool: 'Web',
    action: `Read '${LAST.name} pricing page' again`,
    result: 'Price table of 4 plans',
    tokens: READS[1].tokens,
  },
  reply({
    tokens: 400,
    latency: 4.8,
    content: [
      {
        text: `I mistakenly wrote the monthly billing price for ${LAST.name} only. With annual billing it is ${dollars(LAST.yearly)} per person a month, which comes to ${yearTotal(LAST.yearly)} a year for ${SEATS} people.`,
      },
    ],
  }),
];

export const subagentsDirectEn: Scenario = {
  tabs: TABS,
  contextLimit: CONTEXT_LIMIT,
  gaugeLabel: 'context',
  replyMeta: 'reread',
  mode: MODE,
  model: MODEL,
  folder: FOLDER,
  steps: directSteps,
};

// Figure 2: the AI hands each service to a subagent.

/** What the chat gets for one subagent: the brief the AI wrote and the result that came back. */
const BRIEF_TOKENS = 100;
const RESULT_TOKENS = 600;

const task = (service: Service): SubagentTask => ({
  name: `${service.name} research`,
  brief: `Look into ${service.name} plans (${BRIEF_CONDITIONS})`,
  reads: READS.map((read) => ({
    tool: read.tool,
    action: readAction(service, read),
    tokens: read.tokens,
  })),
  result: [
    `${dollars(service.yearly)} per person a month (annual billing)`,
    `Recording: ${service.recording.toLowerCase()}`,
    'Link to the pricing page',
  ],
  resultTokens: RESULT_TOKENS,
  seconds: service.seconds,
});

const delegatedSteps: Step[] = [
  ask(`${REQUEST} Hand the research on each service to a subagent.`, 220, CONDITIONS),
  {
    kind: 'subagent',
    tasks: SERVICES.map(task),
    tokens: SERVICES.length * (BRIEF_TOKENS + RESULT_TOKENS),
  },
  reply({
    tokens: 800,
    latency: 2.1,
    content: [{ text: 'I compared the three services.' }],
    table: { head: TABLE_HEAD, rows: SERVICES.map((service) => tableRow(service)) },
    checks: ['Annual billing prices', 'Plans that record'],
  }),
  // The same question as in Figure 1. The answer is in the result, so nothing is read again.
  ask(CHECK, 60),
  reply({
    tokens: 400,
    latency: 2.2,
    content: [
      {
        text: `Yes, it is the annual billing price. The result the subagent sent back says ${dollars(LAST.yearly)} per person a month (annual billing), which comes to ${yearTotal(LAST.yearly)} a year for ${SEATS} people.`,
      },
    ],
    checks: ['No web page read again'],
  }),
];

export const subagentsDelegatedEn: Scenario = {
  tabs: TABS,
  contextLimit: CONTEXT_LIMIT,
  gaugeLabel: 'main',
  replyMeta: 'reread',
  mode: MODE,
  model: MODEL,
  folder: FOLDER,
  steps: delegatedSteps,
};

export const subagentsBriefEn: TaskBriefData = {
  chats: [
    {
      label: 'Main chat',
      task: [
        'Look into the plans of three video meeting services',
        'Make a comparison table that fits the conditions',
      ],
    },
  ],
};

// Figure 3: where what was read sits right before the AI writes the table.

const beforeTable = (steps: Step[]) =>
  contextTokens(
    steps.slice(
      0,
      steps.findIndex((step) => step.kind === 'assistant'),
    ),
  );

const REQUEST_TOKENS = directSteps[0].tokens;

export const subagentsContextsEn: ContextSplitData = {
  contextLimit: CONTEXT_LIMIT,
  limit: 'Context limit',
  sides: [
    {
      title: 'Researching in the main chat',
      tone: 'bad',
      verdict: 'Answer broke a condition',
      bars: [
        {
          label: 'Main chat',
          parts: [
            { from: 'me', tokens: REQUEST_TOKENS },
            ...SERVICES.map((service) => ({
              from: 'read' as const,
              tokens: READ_TOKENS,
              text: service.name,
            })),
          ],
        },
      ],
    },
    {
      title: 'Handing it to subagents',
      tone: 'good',
      verdict: 'Answer kept the conditions',
      bars: [
        {
          label: 'Main chat',
          parts: [
            { from: 'me', tokens: delegatedSteps[0].tokens },
            { from: 'result', tokens: beforeTable(delegatedSteps) - delegatedSteps[0].tokens },
          ],
        },
        ...SERVICES.map((service, index) => ({
          label: `subagent ${index + 1}`,
          parts: [{ from: 'read' as const, tokens: READ_TOKENS, text: service.name }],
          returns: 'Sends back the result only',
        })),
      ],
    },
  ],
  legend: {
    me: 'My request',
    read: 'Web pages read for the research',
    result: 'Results sent back by subagents',
  },
  note: "Web pages read by a subagent pile up only in that subagent's own context, leaving only essential results in the main chat.",
};

// Figure 4: the same work over time. Lengths are made up; only the order and overlap matter.

const RESEARCH = 4;
const TABLE = 1.5;
const HAND_OVER = 0.5;
const SEQUENTIAL = SERVICES.length * RESEARCH + TABLE;
const PARALLEL = HAND_OVER + RESEARCH + TABLE;

export const subagentsTimelineEn: WaitTimelineData = {
  rows: [
    {
      label: 'AI researches directly',
      spans: [
        { kind: 'ask', size: 0 },
        ...SERVICES.map((service) => ({
          label: service.name,
          spans: [{ kind: 'work' as const, size: RESEARCH }],
        })),
        { label: 'Table', spans: [{ kind: 'work' as const, size: TABLE }] },
      ],
    },
    {
      label: 'Main chat (delegated)',
      spans: [
        { kind: 'ask', size: 0 },
        { kind: 'work', size: HAND_OVER },
        { kind: 'wait', size: RESEARCH, text: 'Waiting for results' },
        { label: 'Table', spans: [{ kind: 'work' as const, size: TABLE }] },
        { kind: 'done', size: SEQUENTIAL - PARALLEL, text: 'Done' },
      ],
    },
    ...SERVICES.map((service, index) => ({
      label: `subagent ${index + 1}`,
      spans: [
        { kind: 'idle' as const, size: HAND_OVER },
        { label: service.name, spans: [{ kind: 'work' as const, size: RESEARCH }] },
        { kind: 'idle' as const, size: SEQUENTIAL - HAND_OVER - RESEARCH },
      ],
    })),
  ],
  legend: {
    ask: 'I send a message',
    work: 'The AI works',
    wait: 'The main chat waits for the subagents',
  },
  note: 'Multiple subagents run independent research tasks in parallel, cutting down total time.',
};
