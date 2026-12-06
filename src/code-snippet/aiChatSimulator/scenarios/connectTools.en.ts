import { AgentLoopData, Scenario } from '../types';

/**
 * The fourth post: asking about mail before and after the mail service is connected. Before, the AI
 * cannot see the inbox and the reader pastes mails in by hand; after, the AI searches the inbox
 * itself and asks before it sends anything.
 */

const CONTEXT_LIMIT = 30000;
const MODE = 'Ask every time';
const MODEL = 'Default model';
const TABS = [{ id: 'mail', title: 'Mail triage' }];

const REQUEST = "From yesterday's mail, pick out only the ones I need to reply to.";

export const connectToolsBeforeEn: Scenario = {
  tabs: TABS,
  contextLimit: CONTEXT_LIMIT,
  header: 'pastes',
  mode: MODE,
  model: MODEL,
  steps: [
    { kind: 'user', tokens: 80, text: REQUEST },
    {
      kind: 'assistant',
      tokens: 150,
      latency: 1.4,
      content: [
        {
          text: "I can't see your inbox. No mail tool is connected.\n\nPaste the mails here and I'll pick from those.",
        },
      ],
    },
    {
      kind: 'user',
      tokens: 1400,
      thought: "I'll open my mail app and copy over the urgent-looking ones, one by one.",
      pasted: [
        'Quote request · 9 lines',
        'Year-end party RSVP · 6 lines',
        'December newsletter · 31 lines',
      ],
      text: 'Pick out the ones I need to reply to.',
    },
    {
      kind: 'assistant',
      tokens: 300,
      latency: 2.0,
      content: [
        {
          text: "Of the 3 mails you pasted, 2 need a reply.\n\n- Quote request (Jiwon Kim): reply by Friday\n- Year-end party RSVP (Seoyeon Park): by December 20\n\nThe newsletter doesn't need a reply.",
        },
      ],
      issues: [
        'Saw only the 3 pasted mails',
        '12 mails came yesterday',
        'Missed the meeting change',
      ],
    },
  ],
};

export const connectToolsAfterEn: Scenario = {
  tabs: TABS,
  contextLimit: CONTEXT_LIMIT,
  header: 'pastes',
  mode: MODE,
  model: MODEL,
  steps: [
    {
      kind: 'connect',
      tokens: 0,
      service: 'Gmail',
      account: 'my Google account',
      grants: ['Search and read mail', 'Write and send replies (asks before sending)'],
    },
    { kind: 'user', tokens: 80, text: REQUEST },
    {
      kind: 'tool',
      tokens: 600,
      tool: 'Gmail',
      action: "Search yesterday's mail",
      result: '12 mails',
    },
    {
      kind: 'tool',
      tokens: 4200,
      tool: 'Gmail',
      action: 'Read 12 mails',
      result: '3 mails ask for a reply',
    },
    {
      kind: 'assistant',
      tokens: 400,
      latency: 2.4,
      content: [
        {
          text: 'Of the 12 mails from yesterday, 3 need a reply.\n\n- Quote request (Jiwon Kim): reply by Friday\n- Meeting change (Doyun Lee): asks if Thursday 3 pm works\n- Year-end party RSVP (Seoyeon Park): by December 20\n\nThe other 9 are newsletters and notifications.',
        },
      ],
      checks: ['Saw all 12 mails', 'Found the meeting change'],
    },
    { kind: 'user', tokens: 60, text: "Reply to the party mail and say I'll be there." },
    {
      kind: 'tool',
      tokens: 200,
      tool: 'Gmail',
      action: 'Send a reply to Seoyeon Park',
      result: '1 reply sent',
      approval: {
        question: 'Send "I\'ll be there" to Seoyeon Park?',
        answer: 'allow',
      },
    },
    {
      kind: 'assistant',
      tokens: 80,
      latency: 1.1,
      content: [{ text: "I replied to Seoyeon Park that you'll be there." }],
    },
  ],
};

/** What goes on inside the app while it answers the request in connectToolsAfterEn. */
export const connectToolsLoopEn: AgentLoopData = {
  lanes: {
    me: { name: 'Me' },
    app: { name: 'App', note: 'Runs tools for the model' },
    model: { name: 'AI model', note: 'Picks the tool to use' },
    service: { name: 'Mail service', note: 'Opens with my sign-in' },
  },
  steps: [
    { from: 'me', to: 'app', kind: 'ask', text: 'Pick out the mails I need to reply to' },
    { from: 'app', to: 'model', kind: 'send', text: 'The request and the list of tools' },
    { from: 'model', to: 'app', kind: 'request', text: "Use mail search to find yesterday's mail" },
    { from: 'app', to: 'service', kind: 'call', text: "Search yesterday's mail with my sign-in" },
    { from: 'service', to: 'app', kind: 'result', text: '12 mails' },
    { from: 'app', to: 'model', kind: 'send', text: 'What the 12 mails say' },
    { from: 'model', to: 'app', kind: 'answer', text: '3 of them need a reply.' },
    { from: 'app', to: 'me', kind: 'show', text: 'Shows the answer in the chat' },
  ],
  loop: { first: 2, last: 5, label: 'Repeats until the model has nothing more to ask' },
};
