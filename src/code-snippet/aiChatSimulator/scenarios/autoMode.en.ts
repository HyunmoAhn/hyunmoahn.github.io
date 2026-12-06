import {
  ActionLogData,
  GateDiagramData,
  Scenario,
  Step,
  TaskBriefData,
  WaitTimelineData,
} from '../types';

/** English version of autoMode.ts. Same steps; the lines and file names are translated. */

const CONTEXT_LIMIT = 30000;
const NOTES = 'notes';
const REPORT = 'report';
const ASK_EACH_TIME = 'Ask every time';
const AUTO_MODE = 'Auto mode';

const tabs = [
  { id: NOTES, title: 'Tidy meeting notes' },
  { id: REPORT, title: 'Weekly report' },
];

const notesRequest: Step = {
  tabId: NOTES,
  kind: 'user',
  tokens: 120,
  text: "For the 10 November notes in the meeting notes folder, rename the files to 'date meeting name' and add an attendees line at the top.",
};
const notesRead: Step = {
  tabId: NOTES,
  kind: 'tool',
  tokens: 2400,
  tool: 'Files',
  action: "Read the 10 documents in the 'meeting-notes' folder",
  result: '10 documents',
};
const notesDone: Step = {
  tabId: NOTES,
  kind: 'assistant',
  tokens: 150,
  latency: 1.4,
  content: [
    { text: 'I renamed the 10 meeting notes and added an attendees line at the top of each.' },
  ],
};

const reportRequest: Step = {
  tabId: REPORT,
  kind: 'user',
  tokens: 100,
  text: "Write up this week's work as a weekly report, in the same format as last week's.",
};
const reportRead: Step = {
  tabId: REPORT,
  kind: 'tool',
  tokens: 900,
  tool: 'Files',
  action: "Read 'weekly-report-11-27.docx'",
  result: '1 document, 4 items',
};
const reportDrafted: Step = {
  tabId: REPORT,
  kind: 'assistant',
  tokens: 200,
  latency: 1.8,
  content: [
    { text: "I wrote a draft in 'weekly-report-12-04.docx'. I left the sales section empty." },
  ],
};
const salesRequest: Step = {
  tabId: REPORT,
  kind: 'user',
  tokens: 80,
  text: "Fill in the sales section from 'sales.xlsx'.",
};
const salesRead: Step = {
  tabId: REPORT,
  kind: 'tool',
  tokens: 700,
  tool: 'Files',
  action: "Read 'sales.xlsx'",
  result: '1 sheet, 5 rows for this week',
};
const salesFilled: Step = {
  tabId: REPORT,
  kind: 'assistant',
  tokens: 120,
  latency: 1.3,
  content: [{ text: "I filled in the sales section with this week's numbers." }],
};
const summaryRequest: Step = {
  tabId: REPORT,
  kind: 'user',
  tokens: 60,
  text: 'Add a three-line summary at the top too.',
};
const summaryAdded: Step = {
  tabId: REPORT,
  kind: 'assistant',
  tokens: 120,
  latency: 1.3,
  content: [{ text: 'I added a three-line summary at the top.' }],
};

const RENAME = 'Rename 10 documents';
const RENAMED = '10 renamed';
const ADD_ATTENDEES = 'Add an attendees line at the top of 10 documents';
const ATTENDEES_ADDED = '10 edited';
const CREATE_REPORT = "Create 'weekly-report-12-04.docx'";
const REPORT_CREATED = '1 document created';
const EDIT_REPORT = "Edit 'weekly-report-12-04.docx'";
const REPORT_EDITED = '1 document edited';

const fileTool = (tabId: string, action: string, result: string) =>
  ({ tabId, kind: 'tool', tokens: 200, tool: 'Files', action, result }) as const;

/**
 * Two chats with an approval for every change. The reader leaves the first chat while the AI
 * still works. Its first approval request arrives a little later, while the reader is busy in the
 * second chat, and waits there until the reader comes back.
 */
export const autoModeBadEn: Scenario = {
  tabs,
  contextLimit: CONTEXT_LIMIT,
  header: 'approvals',
  mode: ASK_EACH_TIME,
  steps: [
    notesRequest,
    notesRead,
    reportRequest,
    reportRead,
    {
      ...fileTool(REPORT, CREATE_REPORT, REPORT_CREATED),
      approval: { question: 'Create this file?', answer: 'allow' },
    },
    reportDrafted,
    salesRequest,
    {
      ...fileTool(NOTES, RENAME, RENAMED),
      approval: {
        question: 'Rename these 10 files?',
        answer: 'allow',
        background: true,
      },
    },
    salesRead,
    {
      ...fileTool(REPORT, EDIT_REPORT, REPORT_EDITED),
      approval: { question: 'Can I edit this file?', answer: 'allow' },
    },
    salesFilled,
    summaryRequest,
    {
      ...fileTool(REPORT, EDIT_REPORT, REPORT_EDITED),
      approval: { question: 'Can I edit this file?', answer: 'allow' },
    },
    summaryAdded,
    {
      ...fileTool(NOTES, ADD_ATTENDEES, ATTENDEES_ADDED),
      approval: { question: 'Edit these 10 files?', answer: 'allow' },
    },
    notesDone,
  ],
};

/**
 * The same two chats in auto mode, with the same messages and the same file changes as the bad
 * scenario. The reader switches the mode first; after that nothing asks, and the first chat
 * finishes while the reader works in the second.
 */
export const autoModeGoodEn: Scenario = {
  tabs,
  contextLimit: CONTEXT_LIMIT,
  header: 'approvals',
  mode: ASK_EACH_TIME,
  steps: [
    { tabId: NOTES, kind: 'mode', tokens: 0, label: AUTO_MODE },
    notesRequest,
    notesRead,
    reportRequest,
    { ...fileTool(NOTES, RENAME, RENAMED), auto: 'free' },
    reportRead,
    { ...fileTool(REPORT, CREATE_REPORT, REPORT_CREATED), auto: 'free' },
    reportDrafted,
    { ...fileTool(NOTES, ADD_ATTENDEES, ATTENDEES_ADDED), auto: 'free' },
    notesDone,
    salesRequest,
    salesRead,
    { ...fileTool(REPORT, EDIT_REPORT, REPORT_EDITED), auto: 'free' },
    salesFilled,
    summaryRequest,
    { ...fileTool(REPORT, EDIT_REPORT, REPORT_EDITED), auto: 'free' },
    { ...summaryAdded, checks: ['0 approvals pressed'] },
    // The notes chat finished while the reader was in the report chat; they go and see it.
    { tabId: NOTES, kind: 'look', tokens: 0 },
  ],
};

const BYPASS = 'Skip permissions';

/**
 * What skipping permissions risks. The reader switches to that mode, asks for one change, then a second that goes wrong,
 * and says "undo it". The AI undoes everything back to the start, the first change included, and
 * nothing stops it or asks.
 */
export const autoModeBypassEn: Scenario = {
  tabs: [{ id: NOTES, title: 'Tidy meeting notes' }],
  contextLimit: CONTEXT_LIMIT,
  header: 'approvals',
  mode: ASK_EACH_TIME,
  steps: [
    { kind: 'mode', tokens: 0, label: BYPASS },
    { kind: 'user', tokens: 60, text: 'Add an attendees line at the top of the 10 meeting notes.' },
    { ...fileTool(NOTES, ADD_ATTENDEES, ATTENDEES_ADDED), auto: 'unchecked' },
    {
      kind: 'assistant',
      tokens: 120,
      latency: 1.3,
      content: [{ text: 'I added an attendees line at the top of the 10 meeting notes.' }],
      checks: ['Attendees line added'],
    },
    { kind: 'user', tokens: 60, text: "Change the dates in the titles to look like '2026-11-02'." },
    {
      ...fileTool(NOTES, 'Change the date format in 10 documents', '10 edited, 47 dates'),
      auto: 'unchecked',
    },
    {
      kind: 'assistant',
      tokens: 150,
      latency: 1.5,
      content: [
        {
          text: "I changed the dates to the '2026-11-02' format: all 10 in the titles and all 37 in the body text.",
        },
      ],
      issues: ['Dates in the body changed too'],
    },
    {
      kind: 'user',
      tokens: 30,
      thought: 'Wait, I only meant the titles…',
      text: "No, that's wrong. Undo it.",
    },
    {
      kind: 'tool',
      tokens: 200,
      tool: 'Command',
      action: "Restore the 'meeting-notes' folder to its original state",
      result: '10 documents overwritten with their original content',
      auto: 'unchecked',
    },
    {
      kind: 'assistant',
      tokens: 120,
      latency: 1.4,
      content: [{ text: 'I restored the 10 meeting notes to their original state.' }],
      issues: ['Attendees lines gone too'],
    },
  ],
};

/** What the AI did in the bypass scenario, request by request. */
export const autoModeBypassLogEn: ActionLogData = {
  headers: { said: 'What I said', did: 'What the AI did', results: 'Result' },
  rows: [
    {
      said: 'Add an attendees line',
      did: 'Edit 10 meeting notes',
      results: [{ text: 'Attendees lines added', tone: 'ok' }],
    },
    {
      said: 'Change the dates in the titles',
      did: 'Edit 10 meeting notes',
      results: [
        { text: 'Title dates changed', tone: 'ok' },
        { text: '37 dates in the body changed too', tone: 'bad' },
      ],
    },
    {
      said: 'Undo it',
      did: 'Overwrite the folder with its original state',
      results: [
        { text: 'Dates are back', tone: 'ok' },
        { text: '10 attendees lines gone', tone: 'bad' },
      ],
    },
  ],
  note: 'All three ran right away with no check. Two things happened that I did not ask for.',
};

/** What the reader asks for in the two chats, shown before the first scenario. */
export const autoModeBriefEn: TaskBriefData = {
  chats: [
    { label: 'Chat 1', task: 'Tidy meeting notes' },
    { label: 'Chat 2', task: 'Write the weekly report' },
  ],
};

/** The bad scenario over time: the first chat waits while the reader is busy in the second. */
export const autoModeTimelineEn: WaitTimelineData = {
  rows: [
    {
      label: 'Tidy meeting notes',
      spans: [
        {
          label: 'Read',
          spans: [
            { kind: 'ask', size: 0 },
            { kind: 'work', size: 6 },
          ],
        },
        {
          label: 'Edit',
          spans: [
            { kind: 'wait', size: 9.5, text: 'Waiting for approval' },
            { kind: 'work', size: 1 },
            { kind: 'wait', size: 1 },
            { kind: 'work', size: 2 },
          ],
        },
      ],
    },
    {
      label: 'Weekly report',
      spans: [
        { kind: 'idle', size: 2 },
        {
          label: 'Draft',
          spans: [
            { kind: 'ask', size: 0 },
            { kind: 'work', size: 2 },
            { kind: 'wait', size: 1 },
            { kind: 'work', size: 1 },
          ],
        },
        {
          label: 'Sales',
          spans: [
            { kind: 'ask', size: 0 },
            { kind: 'work', size: 2 },
            { kind: 'wait', size: 1 },
            { kind: 'work', size: 1 },
          ],
        },
        {
          label: 'Summary',
          spans: [
            { kind: 'ask', size: 0 },
            { kind: 'work', size: 2 },
            { kind: 'wait', size: 1 },
            { kind: 'work', size: 1 },
          ],
        },
        { kind: 'done', size: 4.5, text: 'Done' },
      ],
    },
  ],
  legend: { ask: 'I send a message', work: 'AI works', wait: 'Waits for my approval' },
  note: 'The meeting notes chat asked for approval while I was in the weekly report chat, and stayed stopped until I came back.',
};

/** The good scenario over time, on the same scale: no chat waits, and both end sooner. */
export const autoModeGoodTimelineEn: WaitTimelineData = {
  rows: [
    {
      label: 'Tidy meeting notes',
      spans: [
        {
          label: 'Read',
          spans: [
            { kind: 'ask', size: 0 },
            { kind: 'work', size: 6 },
          ],
        },
        { label: 'Edit', spans: [{ kind: 'work', size: 3 }] },
        { kind: 'done', size: 10.5, text: 'Done' },
      ],
    },
    {
      label: 'Weekly report',
      spans: [
        { kind: 'idle', size: 2 },
        {
          label: 'Draft',
          spans: [
            { kind: 'ask', size: 0 },
            { kind: 'work', size: 2 },
          ],
        },
        {
          label: 'Sales',
          spans: [
            { kind: 'ask', size: 0 },
            { kind: 'work', size: 3 },
          ],
        },
        {
          label: 'Summary',
          spans: [
            { kind: 'ask', size: 0 },
            { kind: 'work', size: 2 },
          ],
        },
        { kind: 'done', size: 10.5, text: 'Done' },
      ],
    },
  ],
  legend: { ask: 'I send a message', work: 'AI works', wait: 'Waits for my approval' },
  note: 'No chat waited for approval. The meeting notes chat finished while I was in the weekly report chat.',
};

/** Who decides in auto mode, by kind of action. From Anthropic's post on Claude Code auto mode. */
export const autoModeGateEn: GateDiagramData = {
  judge: 'Checked by the judging step',
  pass: 'No check',
  rows: [
    {
      action: 'Read-only actions',
      example: 'Reading and searching files',
      outcomes: [{ text: 'Runs right away', tone: 'run' }],
    },
    {
      action: 'Editing files in the working folder',
      example: 'Adding an attendees line to the notes',
      outcomes: [{ text: 'Runs right away', tone: 'run' }],
    },
    {
      action: 'Everything else',
      example: 'Running commands, files outside the folder, sending things out',
      judged: true,
      outcomes: [
        { text: 'Runs if safe', tone: 'run' },
        { text: 'Blocked if risky', tone: 'block' },
      ],
    },
  ],
};
