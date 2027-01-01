import { AgentLoopData, ToolPairData, Inbox, Scenario } from '../types';

/**
 * The fourth post: asking about mail before and after the mail service is connected. Before, the AI
 * cannot see the inbox and the reader pastes mails in by hand; after, the AI searches the inbox
 * itself and asks before it sends anything.
 */

const CONTEXT_LIMIT = 30000;
const MODE = 'Ask every time';
const MODEL = 'Default model';
const TABS = [{ id: 'mail', title: 'Mail triage' }];

/** Yesterday's mail. Three ask for a reply; the reader pastes two of those and a newsletter. */
const INBOX: Inbox = {
  title: 'Mail · 12 mails from yesterday',
  mails: [
    { id: 'quote', from: 'Jiwon Kim', subject: 'Quote request', reply: true },
    { id: 'news', from: 'Design Weekly', subject: 'December newsletter' },
    { id: 'receipt', from: 'Cloud service', subject: 'Payment receipt' },
    { id: 'meeting', from: 'Doyun Lee', subject: 'Meeting time change', reply: true },
    { id: 'delivery', from: 'Online bookstore', subject: 'Your order has shipped' },
    { id: 'security', from: 'Account security team', subject: 'New device sign-in alert' },
    { id: 'party', from: 'Seoyeon Park', subject: 'Year-end party RSVP', reply: true },
    { id: 'report', from: 'Analytics tool', subject: 'Weekly report' },
    { id: 'webinar', from: 'Developer conference', subject: 'Webinar invitation' },
    { id: 'event', from: 'Shopping mall', subject: 'Giveaway winners' },
    { id: 'renewal', from: 'Music service', subject: 'Subscription renewal' },
    { id: 'update', from: 'Notes app', subject: 'Release notes' },
  ],
};

const REQUEST = "From yesterday's mail, pick out only the ones I need to reply to.";

export const connectToolsBeforeEn: Scenario = {
  tabs: TABS,
  contextLimit: CONTEXT_LIMIT,
  header: 'pastes',
  inbox: INBOX,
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
          text: "No mail tool is connected, so I can't check your inbox directly.\n\nCopy and paste the mails here and I'll pick out the ones that need a reply.",
        },
      ],
    },
    {
      kind: 'user',
      tokens: 1400,
      reads: ['quote', 'party', 'news'],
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
    // The same second request as connectToolsAfterEn, which the AI cannot carry out here.
    { kind: 'user', tokens: 60, text: "Reply to the party mail and say I'll be there." },
    {
      kind: 'assistant',
      tokens: 160,
      latency: 1.6,
      content: [
        {
          text: 'I can\'t send mail. I can write the reply for you instead.\n\n"Hi Seoyeon, I\'ll be at the year-end party. Thanks for the invitation."\n\nPlease paste it into your mail app and send it yourself.',
        },
      ],
      issues: ["Couldn't send the reply", 'I get the wording and send it myself'],
    },
  ],
};

export const connectToolsAfterEn: Scenario = {
  tabs: TABS,
  contextLimit: CONTEXT_LIMIT,
  header: 'pastes',
  inbox: INBOX,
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
      reads: 'all',
      result: 'The text of 12 mails',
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
      replies: ['party'],
      content: [{ text: "I replied to Seoyeon Park that you'll be there." }],
    },
  ],
};

/** What goes on inside the app while it answers the request in connectToolsAfterEn. */
export const connectToolsLoopEn: AgentLoopData = {
  lanes: {
    me: { name: 'Me' },
    app: { name: 'App', note: 'Runs tools for the AI' },
    model: { name: 'AI', note: 'Picks the tool to use' },
    service: { name: 'Mail service', note: 'Accessed via connected account' },
  },
  steps: [
    { from: 'me', to: 'app', kind: 'ask', text: 'Pick out the mails I need to reply to' },
    { from: 'app', to: 'model', kind: 'send', text: 'The request and the list of tools' },
    { from: 'model', to: 'app', kind: 'request', text: "Use mail search to find yesterday's mail" },
    {
      from: 'app',
      to: 'service',
      kind: 'call',
      text: "Search yesterday's mail via connected account",
    },
    { from: 'service', to: 'app', kind: 'result', text: '12 mails' },
    { from: 'app', to: 'model', kind: 'send', text: 'What the 12 mails say' },
    { from: 'model', to: 'app', kind: 'answer', text: '3 of them need a reply.' },
    { from: 'app', to: 'me', kind: 'show', text: 'Shows the reply in the chat' },
  ],
  loop: { first: 2, last: 5, label: 'Repeats until the AI has nothing more to ask' },
};

/**
 * The same request without the mail connector: the AI has no way to reach the mail service, so the
 * mail service is never reached and the reader carries the mails over by hand.
 */
export const connectToolsBeforeLoopEn: AgentLoopData = {
  lanes: {
    me: { name: 'Me' },
    app: { name: 'App', note: 'Passes my request to the AI' },
    model: { name: 'AI', note: 'Decides what to do' },
    service: { name: 'Mail service', note: 'Not connected', off: true },
  },
  steps: [
    { from: 'me', to: 'app', kind: 'ask', text: 'Pick out the mails I need to reply to' },
    { from: 'app', to: 'model', kind: 'send', text: 'The request to pick out mails' },
    { from: 'model', kind: 'miss', text: 'No mail tool connected, cannot access inbox' },
    { from: 'model', to: 'app', kind: 'answer', text: "I can't see your inbox." },
    { from: 'app', to: 'me', kind: 'show', text: 'Shows the reply in the chat' },
    { from: 'me', to: 'app', kind: 'ask', text: 'Copies and pastes 3 mails' },
    { from: 'app', to: 'model', kind: 'send', text: 'The 3 pasted mails' },
    { from: 'model', to: 'app', kind: 'answer', text: '2 of them need a reply.' },
    { from: 'app', to: 'me', kind: 'show', text: 'Shows the reply in the chat' },
  ],
};

/** Web search and mail search next to each other: both are tool calls. */
export const connectToolsPairEn: ToolPairData = {
  panes: [
    {
      title: 'Web search',
      reach: 'web',
      origin: 'Built into the app',
      ask: "What's the weather in Seoul this week?",
      tool: 'Web search',
      action: "Search 'Seoul weekly weather'",
      result: '5 web pages',
      answer: 'Seoul is mostly clear this week, with rain on Thursday.',
    },
    {
      title: 'Mail search',
      reach: 'mail',
      origin: 'Connected by me',
      connected: true,
      ask: "Pick out yesterday's mails I need to reply to.",
      tool: 'Gmail',
      action: "Search yesterday's mail",
      result: '12 mails',
      answer: '3 of the 12 mails from yesterday need a reply.',
    },
  ],
  note: 'Both web search and mail search work on the same principle, using tools to bring in information from external services.',
};
