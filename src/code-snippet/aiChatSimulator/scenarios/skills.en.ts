import {
  AssistantStep,
  ChatPairData,
  PromptLayer,
  PromptLayersData,
  Scenario,
  SkillStep,
  Step,
  ToolStep,
} from '../types';

/**
 * The eighth post: a weekly sales report the reader asks for every week. Without a skill the reader
 * types the steps of the work into every chat and the AI reads the whole order list each time; the
 * week one step is left out, the total follows a different rule. With the work made into a skill,
 * the reader names the skill or only asks, the AI reads the steps from it, and the skill's code
 * adds up the orders so the AI gets five lines instead of the file.
 *
 * Amounts in 억 do not carry over, so the English ones are in millions, as in the seventh post.
 */

const CONTEXT_LIMIT = 60000;
const MODE = 'Auto mode';
const MODEL = 'Default model';
const FOLDER = '~/Documents/sales';
const SKILL = 'weekly-report';
const ORDERS = 'orders.csv';
const CODE = 'totals.py';
const TEMPLATE = 'report-template.md';
const ROWS = 2412;
const ROWS_TEXT = ROWS.toLocaleString('en-US');
const LOAD = { label: 'Order rows the AI read', unit: '' };

/** The steps of the work as the reader types them into a request. */
const TYPED_STEPS = `Add up that week's orders in ${ORDERS} by client (leave out cancelled orders) and compare with last week's report. Write it to fit ${TEMPLATE} and save it in the reports folder.`;
/** The steps as typed the week the reader forgets to leave out cancelled orders. */
const TYPED_STEPS_SHORT = `Add up that week's orders in ${ORDERS} by client and compare with last week's report. Write it to fit ${TEMPLATE} and save it in the reports folder.`;
/** The same steps as the skill lists them. */
const SKILL_STEPS = [
  `Run ${CODE} to get order totals by client`,
  'Compare sales with the previous report',
  `Write the report following ${TEMPLATE}`,
  'Save it in the reports folder',
];
const WHEN = 'Weekly or monthly sales reports';
const DESCRIPTION = 'use when writing a weekly or monthly sales report';

const tool = (tabId: string, fields: Omit<ToolStep, 'kind' | 'tabId' | 'tokens'>): ToolStep => ({
  kind: 'tool',
  tabId,
  tokens: 600,
  ...fields,
});

/** The AI opens the order list and reads every row of it. */
const readOrders = (tabId: string): ToolStep => ({
  ...tool(tabId, {
    tool: 'Files',
    action: `Read '${ORDERS}'`,
    result: `${ROWS_TEXT} order rows`,
    load: { rows: ROWS, note: `The AI read all ${ROWS_TEXT} rows and added them up itself` },
  }),
  tokens: 24000,
});

/** The skill's code goes through the order list, and the AI gets the totals. */
const runCode = (tabId: string, period: string, orders: number): ToolStep =>
  tool(tabId, {
    tool: 'Run script',
    action: `${CODE} ${period}`,
    result: `${orders} of ${ROWS_TEXT} rows · totals for 5 clients`,
    load: { rows: 0, note: 'The AI read only the 5 lines of the result' },
    highlight: true,
  });

const readReport = (tabId: string, file: string, result: string): ToolStep =>
  tool(tabId, { tool: 'Files', action: `Read 'reports/${file}.md'`, result });

const saveReport = (tabId: string, file: string): ToolStep =>
  tool(tabId, {
    tool: 'Files',
    action: `Create 'reports/${file}.md'`,
    result: 'Saved to fit the template',
  });

type Reply = Omit<AssistantStep, 'kind' | 'tokens'>;
const reply = (tabId: string, fields: Reply): AssistantStep => ({
  kind: 'assistant',
  tabId,
  tokens: 400,
  ...fields,
});

/** The AI reads the skill's steps before it starts the work. */
const skill = (tabId: string, how: 'called' | 'picked'): SkillStep => ({
  kind: 'skill',
  tabId,
  tokens: 500,
  name: SKILL,
  how,
  lines: SKILL_STEPS,
});

/** The AI puts one file into the skill's folder. */
const wrote = (
  tabId: string,
  file: NonNullable<SkillStep['file']>,
  lines: string[],
  when?: string,
): SkillStep => ({
  kind: 'skill',
  tabId,
  tokens: 200,
  name: SKILL,
  how: 'wrote',
  file,
  when,
  lines,
});

const ALL_DONE = ['All 4 steps', 'Cancelled orders left out'];

// Figure 1: no skill. Two weeks, two chats.

const NOV4 = { id: 'nov4', title: 'Nov week 4 report' };
const DEC1 = { id: 'dec1', title: 'Dec week 1 report' };

/** The report of the week the cancelled orders stayed in the total. */
const dec1Broken = reply(DEC1.id, {
  latency: 4.6,
  content: [
    { text: 'Weekly report, first week of December\n\n- Sales came to ' },
    { text: '$7.4M', mark: 'drift' },
    { text: ', up ' },
    { text: '$1.0M', mark: 'drift' },
    { text: ' from last week.\n- Client A led with $3.3M, followed by Client B with $1.8M.' },
  ],
  checks: ['All 4 steps'],
  issues: ['Cancelled orders added in'],
});

export const skillsBeforeEn: Scenario = {
  tabs: [NOV4, DEC1],
  contextLimit: CONTEXT_LIMIT,
  header: 'procedure',
  load: LOAD,
  mode: MODE,
  model: MODEL,
  folder: FOLDER,
  steps: [
    {
      kind: 'user',
      tabId: NOV4.id,
      tokens: 160,
      text: 'Write the weekly report for the fourth week of November.',
      rules: TYPED_STEPS,
    },
    readOrders(NOV4.id),
    readReport(NOV4.id, 'Nov week 3', 'Last week: $6.1M in sales'),
    saveReport(NOV4.id, 'Nov week 4'),
    reply(NOV4.id, {
      latency: 4.8,
      content: [
        {
          text: 'Weekly report, fourth week of November\n\n- Sales came to $6.4M, up $0.3M from last week.\n- Client A led with $2.8M, followed by Client B with $1.7M.',
        },
      ],
      checks: ALL_DONE,
    }),
    {
      kind: 'user',
      tabId: DEC1.id,
      tokens: 150,
      text: 'Write the weekly report for the first week of December.',
      rules: TYPED_STEPS_SHORT,
    },
    readOrders(DEC1.id),
    readReport(DEC1.id, 'Nov week 4', 'Last week: $6.4M in sales'),
    saveReport(DEC1.id, 'Dec week 1'),
    dec1Broken,
    {
      kind: 'user',
      tabId: DEC1.id,
      tokens: 60,
      text: 'Leave out the cancelled orders and add it up again.',
      corrects: true,
    },
    reply(DEC1.id, {
      latency: 3.2,
      content: [
        {
          text: 'I left out the 14 cancelled orders and added it up again.\n\n- Sales came to $7.1M, up $0.7M from last week.\n- Client A led with $3.1M, followed by Client B with $1.8M.',
        },
      ],
      checks: ALL_DONE,
    }),
  ],
};

// Figure 2: the same work as a skill. One chat makes it, three chats use it.

const MAKE = { id: 'make', title: 'Dec week 1 report' };
const DEC2 = { id: 'dec2', title: 'Dec week 2 report' };
const NOV = { id: 'nov', title: 'November report' };
const DEC3 = { id: 'dec3', title: 'Dec week 3 report' };

const DEC2_ASK = `/${SKILL} second week of December`;
const NOV_ASK = `/${SKILL} write it for the whole of November`;
const DEC3_ASK = 'Sum up the sales for the third week of December.';

/** The reader names the skill and the week. */
const dec2Work: Step[] = [
  skill(DEC2.id, 'called'),
  runCode(DEC2.id, 'Dec week 2', 196),
  readReport(DEC2.id, 'Dec week 1', 'Last week: $7.1M in sales'),
  saveReport(DEC2.id, 'Dec week 2'),
];
const dec2Reply = reply(DEC2.id, {
  latency: 2.2,
  content: [
    {
      text: 'Weekly report, second week of December\n\n- Sales came to $6.8M, down $0.3M from last week.\n- Client A led with $3.1M, followed by Client B with $1.6M.',
    },
  ],
  checks: ALL_DONE,
});

/** The reader names the skill and asks for a month: the AI changes the period and what it compares with. */
const novWork: Step[] = [
  skill(NOV.id, 'called'),
  runCode(NOV.id, 'November', 803),
  readReport(NOV.id, 'October', 'Last month: $25.4M in sales'),
  saveReport(NOV.id, 'November'),
];

/** The reader only asks, and the AI picks the skill. */
const dec3Work: Step[] = [
  skill(DEC3.id, 'picked'),
  runCode(DEC3.id, 'Dec week 3', 201),
  readReport(DEC3.id, 'Dec week 2', 'Last week: $6.8M in sales'),
  saveReport(DEC3.id, 'Dec week 3'),
];

export const skillsAfterEn: Scenario = {
  tabs: [MAKE, DEC2, NOV, DEC3],
  contextLimit: CONTEXT_LIMIT,
  header: 'procedure',
  load: LOAD,
  mode: MODE,
  model: MODEL,
  folder: FOLDER,
  steps: [
    {
      kind: 'skip',
      tabId: MAKE.id,
      tokens: 26000,
      text: 'The chat that wrote the report for the first week of December',
    },
    {
      kind: 'user',
      tabId: MAKE.id,
      tokens: 80,
      text: `Turn the steps you just did into a ${SKILL} skill. Have a script work out the totals, so they come out the same every time.`,
    },
    wrote(MAKE.id, { name: CODE, kind: 'Script' }, [
      `Pick the orders in ${ORDERS} that fall in the period`,
      'Leave out cancelled orders',
      'Add them up by client and return the totals',
    ]),
    wrote(MAKE.id, { name: TEMPLATE, kind: 'Template' }, [
      'Title and period',
      'Sales and the change from the last report',
      'Clients in order of sales',
    ]),
    wrote(MAKE.id, { name: 'SKILL.md', kind: 'Instructions' }, SKILL_STEPS, WHEN),
    reply(MAKE.id, {
      latency: 2.6,
      content: [
        {
          text: `I made the ${SKILL} skill. In a new chat, invoke it directly with /${SKILL} or just ask for a sales report, and I will work through these steps.`,
        },
      ],
    }),
    { kind: 'user', tabId: DEC2.id, tokens: 30, text: DEC2_ASK },
    ...dec2Work,
    dec2Reply,
    { kind: 'user', tabId: NOV.id, tokens: 40, text: NOV_ASK },
    ...novWork,
    reply(NOV.id, {
      latency: 2.4,
      content: [
        {
          text: 'Monthly report, November\n\n- Sales came to $27.2M, up $1.8M from last month.\n- Client A led with $11.9M, followed by Client B with $6.8M.',
        },
      ],
      checks: ['All 4 steps', 'Only the period changed to a month'],
    }),
    { kind: 'user', tabId: DEC3.id, tokens: 30, text: DEC3_ASK },
    ...dec3Work,
    reply(DEC3.id, {
      latency: 2.2,
      content: [
        {
          text: 'Weekly report, third week of December\n\n- Sales came to $7.0M, up $0.2M from last week.\n- Client A led with $3.2M, followed by Client B with $1.7M.',
        },
      ],
      checks: ALL_DONE,
    }),
  ],
};

// Figures 3 to 5: pieces cut out of the two scenarios above, so they never drift apart from them.

const ask = (text: string): Step => ({ kind: 'user', tokens: 0, text });
/** A reply as a still figure shows it: without how long it took. */
const still = (step: AssistantStep): AssistantStep => ({ ...step, latency: undefined });

/** Figure 3: the same skill for a week and for a month. */
export const skillsStepsEn: ChatPairData = {
  panes: [
    { title: DEC2.title, steps: [ask(DEC2_ASK), ...dec2Work] },
    { title: NOV.title, steps: [ask(NOV_ASK), ...novWork] },
  ],
  note: 'All four steps stay the same, and the AI adjusts the period and the previous report to compare against on its own.',
};

/** Figure 4: who adds up the orders. */
export const skillsCodeEn: ChatPairData = {
  panes: [
    {
      title: 'When not using a skill',
      chip: { text: 'The AI adds them up', tone: 'bad' },
      steps: [readOrders(DEC1.id), still(dec1Broken)],
      counts: [{ label: LOAD.label, value: ROWS_TEXT, tone: 'bad' }],
    },
    {
      title: 'When using a skill',
      chip: { text: 'A script adds them up', tone: 'good' },
      steps: [runCode(DEC2.id, 'Dec week 2', 196), still(dec2Reply)],
      counts: [{ label: LOAD.label, value: '0', tone: 'good' }],
    },
  ],
  note: 'A script always produces the same totals for the same file, and the AI writes the report from that result alone.',
};

/** Figure 5: the reader names the skill, or the AI picks it. */
export const skillsInvokeEn: ChatPairData = {
  panes: [
    { title: 'Invoking it directly', steps: [ask(DEC2_ASK), skill(DEC2.id, 'called')] },
    { title: 'Sending only a request', steps: [ask(DEC3_ASK), skill(DEC3.id, 'picked')] },
  ],
  note: 'Both chats use the same skill and work through the same steps.',
};

// Figure 6: what the AI gets for a request the skill has nothing to do with, and for one it fits.

const ALWAYS = 'Always';
const ONLY_HERE = 'Only this request';
const shared = (request: string): PromptLayer[] => [
  { from: 'base', title: "The app's base instructions and tool list", tag: ALWAYS },
  { from: 'base', title: 'AGENTS.md · 3 rules', tag: ALWAYS },
  {
    from: 'list',
    title: 'Skill list · names and descriptions',
    tag: ALWAYS,
    lines: [`${SKILL}: ${DESCRIPTION}`],
  },
  { from: 'me', title: 'My message', tag: 'Typed by me', text: request },
];

export const skillsPromptEn: PromptLayersData = {
  sides: [
    {
      title: 'A request the skill has nothing to do with',
      verdict: 'Skill not used',
      layers: [
        ...shared('Write a notice for the year-end party.'),
        { from: 'empty', title: "The skill's contents are not included" },
      ],
    },
    {
      title: 'A request that fits the skill',
      verdict: 'The AI uses the skill',
      loaded: true,
      layers: [
        ...shared(DEC3_ASK),
        { from: 'skill', title: 'SKILL.md · 4 steps', tag: ONLY_HERE, lines: SKILL_STEPS },
        { from: 'code', title: `5 lines from running ${CODE}`, tag: ONLY_HERE },
      ],
    },
  ],
  legend: {
    base: 'Always put in by the app',
    me: 'Typed by me',
    skill: 'Skill details',
    code: 'Returned by the script',
  },
};
