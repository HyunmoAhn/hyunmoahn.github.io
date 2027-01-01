import { AgentLoopData, LoopCompareData, Page, PageState, Scenario } from '../types';

/**
 * The fifth post: asking for a small web page with and without a way for the AI to check it. Without
 * one the AI says it is done and the reader finds the bugs by pressing the page; with a browser
 * connected and a request to check, the AI presses the page itself and fixes what it finds.
 */

const CONTEXT_LIMIT = 30000;
const MODE = 'Auto mode';
const MODEL = 'Default model';
const TABS = [{ id: 'vote', title: 'RSVP page' }];
const FILE = 'party-rsvp.html';

const PAGE: Page = {
  title: FILE,
  heading: 'Year-end party RSVP',
  buttons: [
    { id: 'yes', label: 'Going' },
    { id: 'no', label: 'Not going' },
  ],
  unit: '',
  empty: 'No page has been made yet',
};

const REQUEST =
  'Make an RSVP page for the year-end party. It has Going and Not going buttons, and pressing one adds 1 to its count.';
const CHECK_REQUEST =
  'When it is done, press the buttons in the browser yourself and check that it works.';

/** The page as it opens: nobody has pressed anything. */
const fresh: PageState = { counts: { yes: 0, no: 0 } };

const press = (
  by: 'me' | 'ai',
  button: 'yes' | 'no',
  yes: number,
  no: number,
  tone: 'good' | 'bad',
  text: string,
): PageState => ({ counts: { yes, no }, pressed: { button, by }, note: { text, tone } });

/** Bug 1: pressing Going changes nothing. */
const stuck = (by: 'me' | 'ai') => press(by, 'yes', 0, 0, 'bad', 'Pressed, but still 0');
/** Bug 2, which shows only once bug 1 is fixed: Not going adds to Going. */
const crossed = (by: 'me' | 'ai') =>
  press(by, 'no', 2, 0, 'bad', 'Pressed Not going, but Going went up');

const writeFile = { kind: 'tool', tokens: 900, tool: 'Files', page: fresh } as const;

export const harnessBeforeEn: Scenario = {
  tabs: TABS,
  contextLimit: CONTEXT_LIMIT,
  page: PAGE,
  mode: MODE,
  model: MODEL,
  steps: [
    { kind: 'user', tokens: 90, text: REQUEST },
    { ...writeFile, action: `Create '${FILE}'`, result: 'Created 1 file' },
    {
      kind: 'assistant',
      tokens: 120,
      latency: 2.2,
      content: [{ text: `Done. Open ${FILE} and press a button, and its count goes up.` }],
    },
    { kind: 'press', tokens: 0, button: 'yes', page: stuck('me') },
    {
      kind: 'user',
      tokens: 50,
      reports: true,
      text: 'I pressed Going, but the count does not go up.',
    },
    { ...writeFile, tokens: 400, action: `Edit '${FILE}'`, result: 'Changed 4 lines' },
    {
      kind: 'assistant',
      tokens: 90,
      latency: 1.6,
      content: [{ text: 'Fixed. Now the count goes up when you press.' }],
    },
    { kind: 'press', tokens: 0, button: 'yes', page: press('me', 'yes', 1, 0, 'good', 'Going 1') },
    { kind: 'press', tokens: 0, button: 'no', page: crossed('me') },
    {
      kind: 'user',
      tokens: 50,
      reports: true,
      text: 'I pressed Not going, but the Going count went up.',
    },
    { ...writeFile, tokens: 400, action: `Edit '${FILE}'`, result: 'Changed 2 lines' },
    {
      kind: 'assistant',
      tokens: 90,
      latency: 1.6,
      content: [{ text: 'Fixed. Not going is now counted on its own.' }],
    },
    { kind: 'press', tokens: 0, button: 'yes', page: press('me', 'yes', 1, 0, 'good', 'Going 1') },
    {
      kind: 'press',
      tokens: 0,
      button: 'no',
      page: press('me', 'no', 1, 1, 'good', 'Not going 1'),
    },
    {
      kind: 'press',
      tokens: 0,
      button: 'yes',
      page: press('me', 'yes', 2, 1, 'good', 'Going 2 · Working properly'),
    },
  ],
};

const browser = { kind: 'tool', tokens: 300, tool: 'Chrome' } as const;

export const harnessAfterEn: Scenario = {
  tabs: TABS,
  contextLimit: CONTEXT_LIMIT,
  page: PAGE,
  mode: MODE,
  model: MODEL,
  steps: [
    {
      kind: 'connect',
      tokens: 0,
      service: 'Chrome',
      grants: ['Open and read web pages', 'Press buttons and type text'],
    },
    { kind: 'user', tokens: 130, text: `${REQUEST} ${CHECK_REQUEST}` },
    { ...writeFile, action: `Create '${FILE}'`, result: 'Created 1 file' },
    { ...browser, action: `Open '${FILE}'`, result: 'Going 0, Not going 0', page: fresh },
    { ...browser, action: "Press 'Going'", result: 'Going 0, Not going 0', page: stuck('ai') },
    { ...writeFile, tokens: 400, action: `Edit '${FILE}'`, result: 'Changed 4 lines' },
    {
      ...browser,
      action: "Press 'Going'",
      result: 'Going 1, Not going 0',
      page: press('ai', 'yes', 1, 0, 'good', 'Going 1'),
    },
    {
      ...browser,
      action: "Press 'Not going'",
      result: 'Going 2, Not going 0',
      page: crossed('ai'),
    },
    { ...writeFile, tokens: 400, action: `Edit '${FILE}'`, result: 'Changed 2 lines' },
    {
      ...browser,
      action: "Press 'Going'",
      result: 'Going 1, Not going 0',
      page: press('ai', 'yes', 1, 0, 'good', 'Going 1'),
    },
    {
      ...browser,
      action: "Press 'Not going'",
      result: 'Going 1, Not going 1',
      page: press('ai', 'no', 1, 1, 'good', 'Not going 1'),
    },
    {
      ...browser,
      action: "Press 'Going'",
      result: 'Going 2, Not going 1',
      page: press('ai', 'yes', 2, 1, 'good', 'Going 2 · Working properly'),
    },
    {
      kind: 'assistant',
      tokens: 260,
      latency: 2.4,
      page: fresh,
      content: [
        {
          text: 'Done. I clicked through in the browser to check.\n\n- Pressing Going adds 1 to the Going count.\n- Pressing Not going adds 1 to the Not going count.\n\nWhile checking, I found and fixed two issues: pressing Going left the count unchanged, and pressing Not going added to the Going count.',
        },
      ],
      checks: ['Checked by pressing', 'Found and fixed 2 problems'],
    },
    { kind: 'press', tokens: 0, button: 'yes', page: press('me', 'yes', 1, 0, 'good', 'Going 1') },
    {
      kind: 'press',
      tokens: 0,
      button: 'no',
      page: press('me', 'no', 1, 1, 'good', 'Not going 1'),
    },
  ],
};

/** The two scenarios above as one picture: who the repeating part goes through. */
export const harnessCompareEn: LoopCompareData = {
  legend: { me: 'Me', ai: 'AI' },
  sides: [
    {
      title: 'When the AI has no way to check',
      tone: 'bad',
      verdict: 'I check every step myself',
      note: 'I check every time it repeats',
      before: [{ who: 'me', text: 'Ask it to make the page' }],
      loop: {
        label: 'I have to check it myself',
        steps: [
          { who: 'ai', text: 'Write the code' },
          { who: 'ai', text: '"Done" (a guess)' },
          { who: 'me', text: 'Open it and press' },
          { who: 'result', tone: 'bad', text: 'Does not work' },
          { who: 'me', text: 'Tell it what does not work' },
        ],
      },
      after: [{ who: 'result', tone: 'good', text: 'Works (I checked)' }],
      counts: [
        { label: 'Times I pressed to check', value: 6 },
        { label: 'Times I reported a problem', value: 2 },
      ],
    },
    {
      title: 'When the AI has a way to check',
      tone: 'good',
      verdict: 'The AI checks on its own',
      note: 'The AI repeats checking and fixing',
      before: [{ who: 'me', text: 'Connect a browser, and ask it to make and check' }],
      loop: {
        label: 'The AI checks it itself',
        steps: [
          { who: 'ai', text: 'Write the code' },
          { who: 'ai', text: 'Open it in the browser and press' },
          { who: 'result', tone: 'bad', text: 'Does not work' },
          { who: 'ai', text: 'Read the result and fix it' },
        ],
      },
      after: [
        { who: 'ai', text: '"I clicked to check" (verified directly)' },
        { who: 'me', text: 'Press once at the end' },
        { who: 'result', tone: 'good', text: 'Works' },
      ],
      counts: [
        { label: 'Times I pressed to check', value: 2 },
        { label: 'Times I reported a problem', value: 0 },
      ],
    },
  ],
};

/** What goes on inside the app during one round of harnessAfter: make, press, read the result. */
export const harnessLoopEn: AgentLoopData = {
  lanes: {
    me: { name: 'Me' },
    app: { name: 'App', note: 'Runs tools for the AI' },
    model: { name: 'AI', note: 'Picks the tool to use' },
    service: { name: 'Browser', note: 'Opens the page it made' },
  },
  steps: [
    { from: 'me', to: 'app', kind: 'ask', text: 'Make the RSVP page and check it yourself' },
    { from: 'app', to: 'model', kind: 'send', text: 'The request and the list of tools' },
    { from: 'model', to: 'app', kind: 'request', text: 'Write a file with this content' },
    { from: 'app', kind: 'file', text: `Write ${FILE}` },
    { from: 'model', to: 'app', kind: 'request', text: "Press 'Going' in the browser" },
    { from: 'app', to: 'service', kind: 'call', text: "Opens the page and presses 'Going'" },
    { from: 'service', to: 'app', kind: 'result', text: 'Going still 0' },
    { from: 'app', to: 'model', kind: 'send', text: 'The count did not change' },
    { from: 'model', to: 'app', kind: 'request', text: 'Change this part of the file like this' },
    { from: 'app', kind: 'file', text: `Edit ${FILE}` },
    { from: 'model', to: 'app', kind: 'request', text: "Press 'Going' in the browser again" },
    { from: 'app', to: 'service', kind: 'call', text: "Presses 'Going' again" },
    { from: 'service', to: 'app', kind: 'result', text: 'Going 1' },
    { from: 'app', to: 'model', kind: 'send', text: 'The count went up to 1' },
    { from: 'model', to: 'app', kind: 'answer', text: 'I pressed it to check.' },
    { from: 'app', to: 'me', kind: 'show', text: 'Shows the reply in the chat' },
  ],
  loop: { first: 2, last: 13, label: 'Repeats until it works properly' },
};
