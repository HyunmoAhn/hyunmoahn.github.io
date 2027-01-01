import { CodeBlock, FileContent, FileLine, Scenario, ToolStep, TransferFlowData } from '../types';

/** English version of editFiles.ts. Same steps; the lines and files are translated. */

const CONTEXT_LIMIT = 200000;

const NOTICE = 'party-notice.txt';
/** The notice in three versions: as written, with the new date and place, with the new program. */
const noticeLines = (round: 0 | 1 | 2) => [
  'Year-end party',
  '',
  'Thank you all for a great year.',
  "Let's look back on it over dinner.",
  '',
  round === 0 ? 'When: Fri, Dec 20, 6 PM' : 'When: Fri, Dec 27, 6 PM',
  round === 0 ? 'Where: Cafe, 1st floor' : 'Where: Meeting room, 2nd floor',
  round === 2 ? 'Fee: $20' : 'Fee: $15',
  '',
  'Program',
  '6 PM  Dinner',
  '7 PM  Team of the year awards',
  round === 2 ? '8 PM  Prize draw' : '8 PM  Gift swap (up to $15)',
  '',
  round === 0 ? 'Please reply with a comment by Dec 13.' : 'Please reply with a comment by Dec 20.',
];

const noticeBefore: FileContent = { path: NOTICE, lines: noticeLines(0) };
const noticeRound1: FileContent = { path: NOTICE, lines: noticeLines(1) };
const noticeRound2: FileContent = { path: NOTICE, lines: noticeLines(2) };

/**
 * A reply that shows the title and the lines it changed, and folds the rest. The whole notice
 * would push the copy button above the chat's view. Copying still pastes the whole file.
 */
const changedOnly = (before: string[], after: string[]): CodeBlock['lines'] => {
  const lines: CodeBlock['lines'] = [];
  after.forEach((line, index) => {
    if (index === 0 || line !== before[index]) {
      lines.push(line);
      return;
    }
    const last = lines[lines.length - 1];
    if (typeof last === 'object' && 'skip' in last) last.skip++;
    else lines.push({ skip: 1 });
  });
  return lines;
};

const NOTICE_REQUEST =
  'push the party back a week to Dec 27, move it to the 2nd floor meeting room, and push the reply deadline back a week too.';
const NOTICE_REQUEST_2 = 'Replace the gift swap with a prize draw, and raise the fee to $20.';

export const editDocWebEn: Scenario = {
  surface: 'web',
  folder: '~/Documents/party',
  files: [noticeBefore],
  tabs: [{ id: 'notice', title: 'New chat' }],
  contextLimit: CONTEXT_LIMIT,
  steps: [
    { kind: 'copy', tokens: 0, from: { file: NOTICE } },
    { kind: 'paste', tokens: 0, into: 'chat' },
    {
      kind: 'user',
      tokens: 350,
      pasted: `${NOTICE} · ${noticeBefore.lines.length} lines`,
      text: `In the notice above, ${NOTICE_REQUEST}`,
    },
    {
      kind: 'assistant',
      tokens: 400,
      latency: 3.2,
      content: [
        { text: 'I changed the date, the place and the deadline. Paste this into your file.' },
      ],
      code: [{ file: NOTICE, lines: changedOnly(noticeLines(0), noticeLines(1)) }],
    },
    { kind: 'copy', tokens: 0, from: { block: NOTICE } },
    { kind: 'paste', tokens: 0, into: noticeRound1 },
    { kind: 'user', tokens: 100, text: NOTICE_REQUEST_2 },
    {
      kind: 'assistant',
      tokens: 400,
      latency: 2.9,
      content: [
        { text: 'I changed the program and the fee. Paste the text below into your file again.' },
      ],
      code: [{ file: NOTICE, lines: changedOnly(noticeLines(1), noticeLines(2)) }],
    },
    { kind: 'copy', tokens: 0, from: { block: NOTICE } },
    { kind: 'paste', tokens: 0, into: noticeRound2 },
  ],
};

export const editDocWebFlowEn: TransferFlowData = {
  lanes: { file: `My file (${NOTICE})`, chat: 'Web chat' },
  steps: [
    { lane: 'file', text: 'Copy the whole notice' },
    { lane: 'chat', text: 'Paste into the chat', paste: true },
    { lane: 'chat', text: 'Ask for the change' },
    { lane: 'chat', text: 'Replies in chat with the updated notice', ai: true },
    { lane: 'chat', text: 'Copy the reply' },
    { lane: 'file', text: 'Paste into the file', paste: true },
    { lane: 'chat', text: 'Second request' },
    { lane: 'chat', text: 'Replies in chat with the re-edited notice', ai: true },
    { lane: 'chat', text: 'Copy the reply' },
    { lane: 'file', text: 'Paste into the file', paste: true },
  ],
};

export const editDocDesktopEn: Scenario = {
  surface: 'desktop',
  folder: '~/Documents/party',
  files: [noticeBefore],
  tabs: [{ id: 'notice', title: 'Update party notice' }],
  contextLimit: CONTEXT_LIMIT,
  steps: [
    { kind: 'user', tokens: 100, text: `In ${NOTICE}, ${NOTICE_REQUEST}` },
    {
      kind: 'tool',
      tokens: 350,
      tool: 'Files',
      action: `Read '${NOTICE}'`,
      result: `${noticeBefore.lines.length} lines`,
    },
    {
      kind: 'tool',
      tokens: 200,
      tool: 'Files',
      action: `Edit '${NOTICE}'`,
      result: '3 lines changed',
      approval: { question: 'Can I edit this file?', answer: 'allow' },
      edits: [noticeRound1],
    },
    {
      kind: 'assistant',
      tokens: 100,
      latency: 3.8,
      content: [{ text: 'I changed the date, the place and the deadline.' }],
    },
    { kind: 'user', tokens: 100, text: NOTICE_REQUEST_2 },
    {
      kind: 'tool',
      tokens: 200,
      tool: 'Files',
      action: `Edit '${NOTICE}'`,
      result: '2 lines changed',
      approval: { question: 'Can I edit this file?', answer: 'allow' },
      edits: [noticeRound2],
    },
    {
      kind: 'assistant',
      tokens: 100,
      latency: 2.4,
      content: [
        { text: 'I changed the program and the fee. Check the changed lines in the file pane.' },
      ],
    },
    { kind: 'check', tokens: 0, button: 'Check', checks: ['5 lines changed'] },
  ],
};

export const editDocDesktopFlowEn: TransferFlowData = {
  lanes: { file: `My file (${NOTICE})`, chat: 'Desktop app' },
  steps: [
    { lane: 'chat', text: 'Ask for the change' },
    { lane: 'file', text: 'Reads the notice', ai: true },
    { lane: 'chat', text: 'Allow the edit' },
    { lane: 'file', text: 'Edits the notice', ai: true, edit: true },
    { lane: 'chat', text: 'Second request' },
    { lane: 'chat', text: 'Allow' },
    { lane: 'file', text: 'Edits the notice again', ai: true, edit: true },
    { lane: 'file', text: 'Check the changed lines' },
  ],
};

/** The meeting notes example, in English. Same steps as in editFiles.ts. */

const FOLDER = 'meeting-notes';
const TODO = 'to-do.docx';

interface NoteItem {
  text: string;
  todo: number;
  unset?: boolean;
}

interface Note {
  name: string;
  lines: (string | NoteItem)[];
}

const notes: Note[] = [
  {
    name: '11-09 weekly',
    lines: [
      'Weekly meeting, Nov 9',
      'Attendees: Min, Sara, Jamie',
      '',
      '- App update shipped',
      '- Support emails up 20% from last week',
      '',
      'Action items',
      '- Share the server maintenance schedule (Min, by 11/12)',
      { text: 'Write the new feature requirements doc (Jamie, by 12/4)', todo: 5 },
    ],
  },
  {
    name: '11-11 planning',
    lines: [
      'Planning meeting, Nov 11',
      'Attendees: Sara, Jamie, Noah',
      '',
      '- Goal for next half: more returning users',
      '- Compare with competitor apps first',
      '',
      'Action items',
      { text: 'Try 3 competitor apps and make a comparison table (Jamie, by 12/3)', todo: 3 },
      '- Draft the schedule for next half (Sara, by 11/20)',
    ],
  },
  {
    name: '11-13 design review',
    lines: [
      'Design review, Nov 13',
      'Attendees: Sara, Jamie, design team',
      '',
      '- Sign-up screen: going with option 2',
      '- Button copy to be revisited',
      '',
      'Action items',
      '- Update the mockups (design team, by 11/20)',
      { text: 'Prepare a usability test with the new mockups (Jamie)', todo: 8, unset: true },
    ],
  },
  {
    name: '11-16 weekly',
    lines: [
      'Weekly meeting, Nov 16',
      'Attendees: Min, Sara',
      '',
      '- Server maintenance done on 11/14',
      '- Working on reply templates for support emails',
      '',
      'Action items',
      '- Share the reply templates (Min, by 11/19)',
    ],
  },
  {
    name: '11-18 budget',
    lines: [
      'Budget meeting, Nov 18',
      'Attendees: manager, Min, Jamie',
      '',
      '- Tool budget for next year stays the same',
      '- Compare two collaboration tools before choosing',
      '',
      'Action items',
      { text: 'Get quotes from 2 collaboration tools (Jamie, by 12/9)', todo: 4 },
    ],
  },
  {
    name: '11-20 client meeting',
    lines: [
      'Client meeting, Nov 20',
      'Attendees: 2 from the client, manager, Jamie',
      '',
      '- Client is considering renewing next month',
      '- Scope of new features depends on the quote',
      '',
      'Action items',
      { text: 'Send the quote (Jamie, by 12/2)', todo: 2 },
      { text: 'Write up the meeting and share it with the client (Jamie)', todo: 7, unset: true },
    ],
  },
  {
    name: '11-23 weekly',
    lines: [
      'Weekly meeting, Nov 23',
      'Attendees: Min, Sara, Jamie',
      '',
      '- Shared the client meeting results',
      '- Moved other work to make time for the quote',
      '',
      'Action items',
      { text: 'Requirements doc deadline moved to 12/11 (Jamie)', todo: 5 },
    ],
  },
  {
    name: '11-25 one-on-one',
    lines: [
      'One-on-one, Nov 25',
      'Attendees: manager, Jamie',
      '',
      '- Looked back on this year',
      '- More planning work next year',
      '',
      'Action items',
      { text: 'Draft goals for next year (Jamie, by 12/15)', todo: 6 },
    ],
  },
  {
    name: '11-26 hiring',
    lines: [
      'Hiring meeting, Nov 26',
      'Attendees: manager, Min',
      '',
      '- Hiring one developer in January',
      '',
      'Action items',
      '- Post the job opening (Min, by 12/1)',
    ],
  },
  {
    name: '11-27 retro',
    lines: [
      'Quarterly retro, Nov 27',
      'Attendees: whole team',
      '',
      '- Went well: kept the release schedule',
      '- To improve: slow replies to support emails',
      '',
      'Action items',
      { text: 'Write up the retro and post it on the team wiki (Jamie, by 12/1)', todo: 1 },
    ],
  },
];

const notePath = (note: Note) => `${FOLDER}/${note.name}.docx`;

const noteFile = (note: Note, marked: boolean, added: string[] = []): FileContent => ({
  path: notePath(note),
  lines: [
    ...note.lines.map((line): FileLine => {
      if (typeof line === 'string') return line;
      if (!marked) return `- ${line.text}`;
      return [
        { text: '- ' },
        { text: line.text, mark: line.unset ? 'unset' : 'todo' },
        { text: line.unset ? `  [To-do ${line.todo} · no deadline]` : `  [To-do ${line.todo}]` },
      ];
    }),
    ...added,
  ],
});

const markedNotes = notes.filter((note) => note.lines.some((line) => typeof line !== 'string'));
const CLIENT = notes[5];

const todoFile = (quoteMoved: boolean): FileContent => ({
  path: TODO,
  lines: [
    'My to-dos (from 10 meeting notes in November)',
    '',
    '1. [High] Post the retro on the team wiki · Dec 1 (Tue) · 11/27 retro',
    quoteMoved
      ? '2. [High] Send the quote to the client · Dec 1 (Tue) · 11/20 client meeting (moved up from Dec 2)'
      : '2. [High] Send the quote to the client · Dec 2 (Wed) · 11/20 client meeting',
    '3. [Medium] Comparison table of 3 competitor apps · Dec 3 (Thu) · 11/11 planning',
    '4. [Medium] Quotes from 2 collaboration tools · Dec 9 (Wed) · 11/18 budget',
    '5. [Medium] New feature requirements doc · Dec 11 (Fri) · 11/9 weekly (moved on 11/23)',
    '6. [Low] Draft goals for next year · Dec 15 (Tue) · 11/25 one-on-one',
    '',
    'No deadline yet (set at the next meeting)',
    '7. [High] Write up the client meeting and share it · 11/20 client meeting',
    '8. [Medium] Prepare a usability test with the new mockups · 11/13 design review',
  ],
});

/** The highlighting, one note per tool call, as in editFiles.ts. */
const highlightOrder = [...markedNotes.filter((note) => note !== CLIENT), CLIENT];
const highlightSteps = highlightOrder.map((note, index): ToolStep => {
  const items = note.lines.filter((line): line is NoteItem => typeof line !== 'string');
  const unset = items.filter((item) => item.unset).length;
  const highlights = `${items.length} highlight${items.length > 1 ? 's' : ''}`;
  return {
    kind: 'tool',
    tokens: 75,
    tool: 'Files',
    action: `Highlight ${index + 1}/${highlightOrder.length} · '${note.name}.docx'`,
    result: unset ? `${highlights}, ${unset} without a deadline` : highlights,
    ...(index === 0 && {
      approval: {
        question: `Edit the ${highlightOrder.length} meeting notes one by one?`,
        answer: 'allow',
      },
    }),
    edits: [noteFile(note, true)],
  };
});

const MEETING_REQUEST =
  "Go through the meeting notes folder, pull out only my to-dos and put them in 'to-do.docx'. Add deadlines and priorities, and highlight my to-dos in the notes too. I'm 'Jamie' in the notes.";
const MEETING_REQUEST_2 = 'The client wants the quote by December 1. Update it.';

export const sortMeetingNotesEn: Scenario = {
  surface: 'desktop',
  folder: '~/Documents/work',
  files: [...notes.map((note) => noteFile(note, false)), { path: TODO, lines: [], absent: true }],
  tabs: [{ id: 'notes', title: 'To-dos from meeting notes' }],
  contextLimit: CONTEXT_LIMIT,
  steps: [
    { kind: 'user', tokens: 150, text: MEETING_REQUEST },
    {
      kind: 'tool',
      tokens: 4000,
      tool: 'Files',
      action: `Read ${notes.length} documents in '${FOLDER}'`,
      result: "8 of Jamie's to-dos, 2 without a deadline",
    },
    {
      kind: 'tool',
      tokens: 400,
      tool: 'Files',
      action: `Create '${TODO}'`,
      result: '8 to-dos, by deadline',
      approval: { question: 'Create this file?', answer: 'allow' },
      edits: [todoFile(false)],
    },
    ...highlightSteps,
    {
      kind: 'assistant',
      tokens: 300,
      latency: 9.4,
      content: [
        {
          text: `I found 8 of your to-dos in ${markedNotes.length} of the ${notes.length} meeting notes and listed them in '${TODO}' by deadline. Anything due within a week or for the client is marked high. The requirements doc was moved to 12/11 at the 11/23 meeting, so I used the new deadline.\n\nIn the notes, I highlighted those lines in yellow and added the to-do number. The 2 without a deadline are in orange; tell me once they have one.`,
        },
      ],
      checks: ['8 to-dos listed', `${markedNotes.length} notes highlighted`],
    },
    { kind: 'user', tokens: 100, text: MEETING_REQUEST_2 },
    {
      kind: 'tool',
      tokens: 300,
      tool: 'Files',
      action: `Edit '${TODO}' and '${CLIENT.name}.docx'`,
      result: '2 files, 3 lines',
      approval: { question: 'Edit these 2 files?', answer: 'allow' },
      edits: [
        noteFile(CLIENT, true, [
          '',
          'Follow-up: quote now due Dec 1 (Tue) (client asked on 11/27)',
        ]),
        todoFile(true),
      ],
    },
    {
      kind: 'assistant',
      tokens: 100,
      latency: 3.6,
      content: [
        {
          text: 'I moved the quote to Dec 1 (Tue) in the to-do list and added the new deadline at the end of the client meeting notes. Two things are now due Dec 1, so both stay high.',
        },
      ],
    },
  ],
};

export const sortMeetingNotesFlowEn: TransferFlowData = {
  lanes: { file: `My files (${notes.length} meeting notes, ${TODO})`, chat: 'Desktop app' },
  steps: [
    { lane: 'chat', text: 'Ask for a to-do list' },
    { lane: 'file', text: `Reads ${notes.length} notes, finds 8 to-dos`, ai: true },
    { lane: 'chat', text: 'Allow creating the to-do file' },
    { lane: 'file', text: `Creates ${TODO}`, ai: true, edit: true },
    { lane: 'chat', text: 'Allow editing the notes' },
    {
      lane: 'file',
      text: `Highlights and numbers ${markedNotes.length} notes`,
      ai: true,
      edit: true,
    },
    { lane: 'chat', text: 'Ask to move the quote deadline' },
    { lane: 'chat', text: 'Allow' },
    { lane: 'file', text: 'Edits the to-do list and the client notes', ai: true, edit: true },
    { lane: 'file', text: 'Check the highlights and changed lines' },
  ],
};
