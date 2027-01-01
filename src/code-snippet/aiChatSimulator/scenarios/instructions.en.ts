import {
  AssistantStep,
  PromptCompareData,
  Scenario,
  Step,
  TaskBriefData,
  ToolStep,
} from '../types';

/**
 * The seventh post: three pieces of work that share the same three team rules, each in its own chat.
 * Without an instruction file the reader types the rules into every request, and the chat where one
 * is left out gets a reply that breaks it. With the rules in AGENTS.md the app reads the file when
 * the reader sends a chat's first message, so the reader sends only the request.
 *
 * The Korean rules (polite speech, amounts in 억) do not carry over, so the English ones are a
 * formal tone, amounts in millions and client names replaced.
 */

const CONTEXT_LIMIT = 30000;
const MODE = 'Auto mode';
const MODEL = 'Default model';
const FOLDER = '~/Documents/sales';
const FILE_NAME = 'AGENTS.md';

/** The team's rules, as the instruction file lists them. */
const RULES = [
  'Use a formal tone',
  'Write amounts in millions',
  'Call clients Client A and Client B',
];
/** The same rules as the reader types them into a request. */
const TYPED_RULES =
  'Use a formal tone, write amounts in millions, and call clients Client A and Client B.';
/** The rules as typed in the chat where the reader forgets the one about client names. */
const TYPED_RULES_SHORT = 'Use a formal tone and write amounts in millions.';
const ALL_KEPT = ['Formal tone', 'In millions', 'Client A, B'];

const WEEKLY = {
  id: 'weekly',
  title: 'Weekly report',
  task: 'Write the weekly report',
  request: 'Write the weekly report for the first week of December.',
};
const MINUTES = {
  id: 'minutes',
  title: 'Meeting summary',
  task: 'Summarize the meeting notes',
  request: 'Summarize the November sales meeting notes.',
};
const NOTICE = {
  id: 'notice',
  title: 'Results notice',
  task: 'Write the results notice',
  request: 'Write the notice of the November results.',
};
const WORK = [WEEKLY, MINUTES, NOTICE];

const read = (tabId: string, action: string, result: string): ToolStep => ({
  kind: 'tool',
  tabId,
  tokens: 1500,
  tool: 'Files',
  action,
  result,
});

type Reply = Omit<AssistantStep, 'kind' | 'tokens'>;
const reply = (tabId: string, fields: Reply): AssistantStep => ({
  kind: 'assistant',
  tabId,
  tokens: 400,
  ...fields,
});

/** What the AI does for each piece of work when it has all three rules. */
const weeklyWork: Step[] = [
  read(
    WEEKLY.id,
    "Read 'December week 1 sales.xlsx'",
    'New contract with Hanbit Trading $3,100,000, renewal quote planned for Donghae Foods',
  ),
  reply(WEEKLY.id, {
    latency: 2.4,
    content: [
      {
        text: 'Weekly report, first week of December\n\n- We signed a new contract with Client A, which brought in $3.1M in sales.\n- For the renewal with Client B, we will send a quote next week.',
      },
    ],
    checks: ALL_KEPT,
  }),
];

const minutesWork: Step[] = [
  read(
    MINUTES.id,
    "Read 'November sales meeting.docx'",
    'Hanbit Trading delivery date, Donghae Foods price of $1,200,000 discussed',
  ),
  reply(MINUTES.id, {
    latency: 2.2,
    content: [
      {
        text: 'Summary of the November sales meeting\n\n- The delivery date for Client A has been moved up to December 20.\n- The price for Client B will be renegotiated at around $1.2M.',
      },
    ],
    checks: ALL_KEPT,
  }),
];

const noticeRead = read(
  NOTICE.id,
  "Read 'November results.xlsx'",
  'Sales $7,400,000, contracts with Hanbit Trading and Donghae Foods',
);

const noticeKept = reply(NOTICE.id, {
  latency: 2.3,
  content: [
    {
      text: 'Please find the results for November below.\n\n- Sales for November came to $7.4M.\n- The contracts with Client A and Client B were our main deals this month.',
    },
  ],
  checks: ALL_KEPT,
});

/** The notice when the request left out the rule about client names. */
const noticeBroken = reply(NOTICE.id, {
  latency: 2.3,
  content: [
    {
      text: 'Please find the results for November below.\n\n- Sales for November came to $7.4M.\n- The contracts with ',
    },
    { text: 'Hanbit Trading', mark: 'drift' },
    { text: ' and ' },
    { text: 'Donghae Foods', mark: 'drift' },
    { text: ' were our main deals this month.' },
  ],
  checks: ['Formal tone', 'In millions'],
  issues: ['Client names left as they are'],
});

export const instructionsBriefEn: TaskBriefData = {
  chats: WORK.map(({ task }, index) => ({ label: `Chat ${index + 1}`, task })),
};

export const instructionsBeforeEn: Scenario = {
  tabs: WORK.map(({ id, title }) => ({ id, title })),
  contextLimit: CONTEXT_LIMIT,
  header: 'rules',
  mode: MODE,
  model: MODEL,
  folder: FOLDER,
  steps: [
    { kind: 'user', tabId: WEEKLY.id, tokens: 120, text: WEEKLY.request, rules: TYPED_RULES },
    ...weeklyWork,
    { kind: 'user', tabId: MINUTES.id, tokens: 120, text: MINUTES.request, rules: TYPED_RULES },
    ...minutesWork,
    {
      kind: 'user',
      tabId: NOTICE.id,
      tokens: 100,
      text: NOTICE.request,
      rules: TYPED_RULES_SHORT,
    },
    noticeRead,
    noticeBroken,
    {
      kind: 'user',
      tabId: NOTICE.id,
      tokens: 60,
      text: 'Call the clients Client A and Client B.',
      corrects: true,
    },
    { ...noticeKept, latency: 1.8 },
  ],
};

const SETUP = { id: 'setup', title: 'Save the rules' };

/** The card that follows a chat's first message once the file exists: the app reads the file first. */
const instructionsRead = (tabId: string): Step => ({
  kind: 'instructions',
  tabId,
  tokens: 150,
  fileName: FILE_NAME,
  lines: RULES,
});

export const instructionsAfterEn: Scenario = {
  tabs: [SETUP, ...WORK.map(({ id, title }) => ({ id, title }))],
  contextLimit: CONTEXT_LIMIT,
  header: 'rules',
  mode: MODE,
  model: MODEL,
  folder: FOLDER,
  steps: [
    {
      kind: 'user',
      tabId: SETUP.id,
      tokens: 140,
      text: `These are the rules to follow whenever you write a document. Write them into ${FILE_NAME}.`,
      rules: `${RULES.join('. ')}.`,
    },
    {
      kind: 'tool',
      tabId: SETUP.id,
      tokens: 200,
      tool: 'Files',
      action: `Create '${FILE_NAME}'`,
      result: 'Wrote 3 rules',
    },
    {
      kind: 'assistant',
      tabId: SETUP.id,
      tokens: 120,
      latency: 1.6,
      content: [
        {
          text: `I wrote the three rules into ${FILE_NAME}. From now on, even in a new chat, I will check these rules first before writing documents.`,
        },
      ],
    },
    { kind: 'user', tabId: WEEKLY.id, tokens: 40, text: WEEKLY.request },
    instructionsRead(WEEKLY.id),
    ...weeklyWork,
    { kind: 'user', tabId: MINUTES.id, tokens: 40, text: MINUTES.request },
    instructionsRead(MINUTES.id),
    ...minutesWork,
    { kind: 'user', tabId: NOTICE.id, tokens: 40, text: NOTICE.request },
    instructionsRead(NOTICE.id),
    noticeRead,
    noticeKept,
  ],
};

/** The three requests of the scenarios above, as what the AI gets with and without the file. */
export const instructionsPromptEn: PromptCompareData = {
  fileName: FILE_NAME,
  rules: RULES,
  base: "The app's own instructions and tool list",
  chats: WORK.map(({ request }, index) => ({ label: `Chat ${index + 1}`, request })),
  sides: {
    none: {
      title: 'Without an instruction file',
      verdict: 'The rules do not reach the AI',
      pass: 'The app sends it as it is',
      empty: 'No rules passed on',
    },
    file: {
      title: `With ${FILE_NAME}`,
      verdict: 'The app sends the rules along',
      pass: `The app attaches ${FILE_NAME} in front`,
    },
  },
  legend: {
    me: 'What I typed',
    app: 'What the app added',
    base: 'What the app always includes',
  },
};
