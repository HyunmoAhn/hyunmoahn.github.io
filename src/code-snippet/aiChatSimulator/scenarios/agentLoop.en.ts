import { AgentLoopData } from '../types';

/** The second post: what goes on inside the desktop app while it edits the notice in Figure 3. */
export const agentLoopEn: AgentLoopData = {
  lanes: {
    me: { name: 'Me' },
    app: { name: 'Desktop app', note: 'Reads and changes files' },
    model: { name: 'AI model', note: 'Decides what to do, in text' },
  },
  steps: [
    {
      from: 'me',
      to: 'app',
      kind: 'ask',
      text: 'Change the date, place and deadline in party-notice.txt',
    },
    { from: 'app', to: 'model', kind: 'send', text: 'Passes the request on' },
    { from: 'model', to: 'app', kind: 'request', text: "Read 'party-notice.txt'" },
    { from: 'app', kind: 'file', text: 'Reads party-notice.txt' },
    { from: 'app', to: 'model', kind: 'send', text: 'The notice text' },
    { from: 'model', to: 'app', kind: 'request', text: 'Change these 3 lines like this' },
    { from: 'app', to: 'me', kind: 'show', text: 'May I change it?' },
    { from: 'me', to: 'app', kind: 'ask', text: 'Allow' },
    { from: 'app', kind: 'file', text: 'Changes party-notice.txt' },
    { from: 'app', to: 'model', kind: 'send', text: '3 lines changed' },
    {
      from: 'model',
      to: 'app',
      kind: 'answer',
      text: 'I changed the date, the place and the deadline.',
    },
    { from: 'app', to: 'me', kind: 'show', text: 'Shows the reply in the chat' },
  ],
  loop: { first: 2, last: 9, label: 'Repeats until the model has nothing more to ask' },
};
