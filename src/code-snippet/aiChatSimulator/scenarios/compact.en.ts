import {
  AssistantStep,
  ContextChartData,
  ContextChartRow,
  ContextColumn,
  Scenario,
  Step,
  SummaryStep,
  TaskBriefData,
  ToolStep,
  WorkUnitsData,
} from '../types';
import { contextColumns, latencyFor, timed } from './compact';

/** The sixth post in English. Same steps and token counts as compact.ts. */

const CONTEXT_LIMIT = 30000;
const AUTO_COMPACT_AT = 0.75;
const TABS = [{ id: 'notes', title: 'October meeting notes' }];
const MODE = 'Auto mode';
const MODEL = 'Default model';
const GUIDE = 'Meeting notes guide.docx';
const FIRST = 'Oct 6 weekly meeting.docx';

const file = (action: string, result: string, tokens: number): ToolStep => ({
  kind: 'tool',
  tool: 'Files',
  action,
  result,
  tokens,
});

type Reply = Omit<AssistantStep, 'kind' | 'latency'>;
const reply = (fields: Reply): AssistantStep => ({ kind: 'assistant', ...fields });

const formatSteps: Step[] = [
  {
    kind: 'user',
    tokens: 150,
    text: `Using '${GUIDE}', I want to add two lines, 'Attendees' and 'Decided', at the top of the 10 October meeting notes. Do note 1 first and show me.`,
  },
  file(`Read '${GUIDE}'`, 'Read 28 pages', 11500),
  file(`Read '${FIRST}'`, 'Read 1 note', 1600),
  file(`Add two lines to '${FIRST}'`, 'Added two lines at the top', 400),
  reply({
    tokens: 400,
    content: [
      {
        text: 'Following the guide, I added two lines at the top of note 1.\nAttendees: Hannah Lee (Team Lead), Tom Oh (Manager), Rachel Jung (Associate)\nDecided: Moved the year-end party to Dec 27',
      },
    ],
  }),
  { kind: 'user', tokens: 60, text: 'List attendees by name only, without titles.' },
  file(`Fix '${FIRST}'`, 'Fixed the attendees line', 400),
  reply({
    tokens: 200,
    content: [{ text: "I dropped the titles: 'Attendees: Hannah Lee, Tom Oh, Rachel Jung'." }],
  }),
];

const REST = 'Good. Do the other 9 the same way.';
const twoThree = file('Read notes 2–3 and add two lines', '2 edited', 4000);
const fromFour = reply({
  tokens: 100,
  content: [{ text: 'Done with notes 2–3. Moving on to note 4.' }],
});
const fourFive = file('Read notes 4–5 and add two lines', '2 edited', 4000);
const sixSeven = file('Read notes 6–7 and add two lines', '2 edited', 4000);
const eightTen = file('Read notes 8–10 and add two lines', '3 edited', 6000);

const autoSummary: SummaryStep = {
  kind: 'summary',
  by: 'app',
  tokens: 1500,
  during: 'Finished through note 5 and was moving on to note 6',
  kept: ['Add two lines at the top of 10 meeting notes', 'Done up to note 5, note 6 is next'],
  lost: ['List attendees by name only, without titles (rule agreed in chat)'],
  dropped: ['The full text of the meeting notes guide'],
};

const mySummary: SummaryStep = {
  kind: 'summary',
  by: 'me',
  tokens: 1200,
  kept: [
    'Top two lines: Attendees, Decided',
    'Attendees by name only, without titles',
    'Note 1 done, notes 2–10 next',
  ],
  dropped: ['The full text of the meeting notes guide, the first draft of note 1 and its fix'],
};

const DONE_TEXT =
  'I added the two lines to the rest as well, so all 10 are done. For example, note 6 now has ';

const scenario = (steps: Step[]): Scenario => ({
  tabs: TABS,
  contextLimit: CONTEXT_LIMIT,
  autoCompactAt: AUTO_COMPACT_AT,
  gaugeLabel: 'context',
  replyMeta: 'reread',
  mode: MODE,
  model: MODEL,
  steps: timed(steps),
});

export const compactAutoEn = scenario([
  ...formatSteps,
  { kind: 'user', tokens: 100, text: REST },
  twoThree,
  fromFour,
  fourFive,
  autoSummary,
  sixSeven,
  eightTen,
  reply({
    tokens: 300,
    content: [
      { text: `${DONE_TEXT}'Attendees: ` },
      { text: 'Jay Ryu (Associate), Hannah Lee (Team Lead), Tom Oh (Manager)', mark: 'drift' },
      { text: "'." },
    ],
    checks: ['All 10 done'],
    issues: ['Titles are back, against what we agreed'],
  }),
  {
    kind: 'user',
    tokens: 100,
    text: 'We agreed on names only, without titles. They came back from note 6.',
  },
  file('Fix notes 6–10', '5 edited', 2000),
  reply({
    tokens: 200,
    content: [{ text: 'I removed the titles from notes 6–10. All 10 now use the same format.' }],
    checks: ['All 10 in the same format'],
  }),
]);

export const compactManualEn = scenario([
  ...formatSteps,
  { kind: 'compact', tokens: 0 },
  mySummary,
  { kind: 'user', tokens: 100, text: 'Do the other 9 the same way.' },
  twoThree,
  fromFour,
  fourFive,
  sixSeven,
  eightTen,
  reply({
    tokens: 300,
    content: [{ text: `${DONE_TEXT}'Attendees: Jay Ryu, Hannah Lee, Tom Oh'.` }],
    checks: ['Kept the agreed format', 'All 10 done'],
  }),
]);

export const compactBriefEn: TaskBriefData = {
  chats: [
    {
      label: 'Chat 1',
      task: [
        'Set a two-line format on note 1 using the guide',
        'Add the same format to the other 9 notes',
      ],
    },
  ],
};

/** "about 187k tokens": the sum of what the AI reread, rounded to the thousand. */
const rereadSum = (columns: ContextColumn[]) =>
  `about ${Math.round(columns.reduce((sum, { used }) => sum + used, 0) / 1000)}k tokens`;

const LEGEND = {
  used: 'Tokens read by the AI',
  app: 'Auto compact',
  me: 'Manual compact',
  appMark: 'Auto',
  meMark: 'Manual',
  bad: 'Reply missed a rule',
  full: 'Full',
};
const SUM = 'Total tokens read by the AI';
const LABELS = { reply: 'AI reply', summary: 'Chat summary' };
const FORMAT = 'Set the format';
const REST_GROUP = 'The other 9';

const fillColumns = contextColumns(
  [
    ...formatSteps,
    { kind: 'user', tokens: 100, text: REST },
    twoThree,
    fromFour,
    fourFive,
    sixSeven,
    eightTen,
  ],
  CONTEXT_LIMIT,
  LABELS,
);
const firstStep = fillColumns[0].used;
const lastStep = fillColumns[fillColumns.length - 1].used;

export const compactFillEn: ContextChartData = {
  contextLimit: CONTEXT_LIMIT,
  legend: { ...LEGEND, line: 'Context limit' },
  rows: [
    {
      title: 'Continuing work without compacting',
      tone: 'bad',
      verdict: 'Stopped when context filled up',
      columns: fillColumns,
      groups: [
        { first: 0, last: 5, label: FORMAT },
        { first: 6, last: fillColumns.length - 1, label: REST_GROUP },
      ],
      counts: [
        { label: SUM, value: rereadSum(fillColumns) },
        {
          label: 'Reply time',
          value: `${latencyFor(firstStep)}s → ${latencyFor(lastStep)}s`,
        },
        { label: 'Notes done', value: '7' },
      ],
    },
  ],
  note: 'Total tokens read by the AI sums up the context read every time the AI used a tool or replied.',
};

const autoColumns = contextColumns(compactAutoEn.steps, CONTEXT_LIMIT, LABELS);
const manualColumns = contextColumns(compactManualEn.steps, CONTEXT_LIMIT, LABELS);

const autoRow: ContextChartRow = {
  title: 'Leaving it to auto compact',
  tone: 'bad',
  verdict: 'Missed an agreed rule',
  columns: autoColumns,
  groups: [
    { first: 0, last: 5, label: FORMAT },
    { first: 6, last: 12, label: REST_GROUP },
    { first: 13, last: 14, label: 'Fix again' },
  ],
  counts: [
    { label: SUM, value: rereadSum(autoColumns) },
    { label: 'Notes fixed again', value: '5' },
  ],
};

const manualRow: ContextChartRow = {
  title: 'Compacting manually once a task wraps up',
  tone: 'good',
  verdict: 'Finished with every rule kept',
  columns: manualColumns,
  groups: [
    { first: 0, last: 5, label: FORMAT },
    { first: 7, last: manualColumns.length - 1, label: REST_GROUP },
  ],
  counts: [
    { label: SUM, value: rereadSum(manualColumns) },
    { label: 'Notes fixed again', value: '0' },
  ],
};

export const compactChartEn: ContextChartData = {
  contextLimit: CONTEXT_LIMIT,
  autoCompactAt: AUTO_COMPACT_AT,
  legend: { ...LEGEND, line: 'Auto-compact threshold' },
  rows: [autoRow, manualRow],
  note: 'Total tokens read by the AI sums up the context read every time the AI used a tool, replied, or summarized.',
};

export const compactUnitsEn: WorkUnitsData = {
  legend: {
    me: 'My request',
    ai: 'What the AI did',
    gate: 'Where to compact',
    auto: 'Where auto compact happened',
  },
  units: [
    {
      title: FORMAT,
      steps: [
        { by: 'me', text: 'Use the guide and add two lines to note 1' },
        { by: 'ai', text: 'Read the guide · read note 1 and add two lines' },
        { by: 'me', text: 'Names only, without titles' },
        { by: 'ai', text: 'Fix note 1' },
      ],
      sections: [
        { label: 'Passed on to the next task', tone: 'keep', items: mySummary.kept },
        {
          label: 'No longer needed',
          tone: 'drop',
          items: ['The full text of the guide', 'The first draft of note 1 and its fix'],
        },
      ],
    },
    {
      title: REST_GROUP,
      steps: [
        { by: 'me', text: 'Do the other 9 the same way' },
        { by: 'ai', text: twoThree.action },
        { by: 'ai', text: fourFive.action },
        { autoCompact: 'Auto compact happened here (mid-task)' },
        { by: 'ai', text: sixSeven.action },
        { by: 'ai', text: eightTen.action },
      ],
      sections: [
        {
          label: 'What this task needs',
          tone: 'plain',
          items: ['The format and rule from task 1, and one note at a time'],
        },
      ],
    },
  ],
  gate: {
    title: 'Compact here',
    note: 'One task is done, and the next needs only its result',
    command: '/compact',
  },
};
