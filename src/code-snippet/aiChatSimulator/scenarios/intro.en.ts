import { Scenario } from '../types';

/** English version of intro.ts. Keep the steps and token counts in step with it. */
export const introEn: Scenario = {
  tabs: [
    { id: 'meeting', title: 'Meeting notes' },
    { id: 'trip', title: 'Busan trip' },
  ],
  contextLimit: 30000,
  mode: 'Ask every time',
  model: 'Default model',
  steps: [
    {
      tabId: 'meeting',
      kind: 'user',
      tokens: 100,
      text: "Summarize today's meeting notes from my Drive and put them in the team shared folder.",
    },
    {
      tabId: 'meeting',
      kind: 'tool',
      tokens: 1800,
      tool: 'Google Drive',
      action: "Read 'Dec 5 weekly meeting notes'",
      result: '2 pages, 5 attendees, 3 agenda items',
    },
    {
      tabId: 'meeting',
      kind: 'assistant',
      tokens: 600,
      latency: 2.6,
      content: [
        {
          text: "Dec 5 weekly meeting summary\n\n- Training is set for Dec 18\n- Job postings scheduled for January\n- Everyone shares their year-end schedule before the next meeting\n\nI'll put it in the team shared folder.",
        },
      ],
    },
    {
      tabId: 'meeting',
      kind: 'tool',
      tokens: 200,
      tool: 'Google Drive',
      action: "Create a doc in 'Team shared'",
      result: "Created 'Dec 5 weekly meeting summary'",
      approval: { question: 'Can I create a new doc in the team shared folder?', answer: 'allow' },
    },
    {
      tabId: 'meeting',
      kind: 'assistant',
      tokens: 100,
      latency: 1.2,
      content: [{ text: "Done. 'Dec 5 weekly meeting summary' is in the team shared folder." }],
    },
    {
      tabId: 'trip',
      kind: 'user',
      tokens: 120,
      text: 'Add a 2-day business trip to Busan starting next Tuesday to my calendar. I have a client meeting at 10 a.m. on Tuesday.',
    },
    {
      tabId: 'trip',
      kind: 'tool',
      tokens: 400,
      tool: 'Google Calendar',
      action: 'Check Dec 8–9',
      result: 'No conflicts',
    },
    {
      tabId: 'trip',
      kind: 'tool',
      tokens: 200,
      tool: 'Google Calendar',
      action: "Create 2 events including 'Busan trip'",
      result: 'Created the Dec 8 (Tue)–9 (Wed) trip and a 10:00 meeting on Dec 8',
      approval: { question: 'Can I create 2 new events on your calendar?', answer: 'allow' },
    },
    {
      tabId: 'trip',
      kind: 'assistant',
      tokens: 150,
      latency: 1.5,
      content: [
        {
          text: "I added 'Busan trip' from Tue, Dec 8 to Wed, Dec 9, and made the 10 a.m. client meeting on Dec 8 its own event.",
        },
      ],
    },
    {
      tabId: 'meeting',
      kind: 'user',
      tokens: 80,
      text: 'Email the summary link to the attendees.',
    },
    {
      tabId: 'meeting',
      kind: 'tool',
      tokens: 300,
      tool: 'Gmail',
      action: 'Send an email to 5 attendees',
      result: 'Sent 5 emails',
      approval: { question: 'Can I send an email to 5 attendees?', answer: 'allow' },
    },
    {
      tabId: 'meeting',
      kind: 'assistant',
      tokens: 100,
      latency: 1.3,
      content: [{ text: "I emailed the 'Dec 5 weekly meeting summary' link to all 5 attendees." }],
    },
    {
      tabId: 'trip',
      kind: 'user',
      tokens: 80,
      text: "Also find a KTX train from Seoul Station on Tuesday morning. I can't be late for the 10 a.m. meeting.",
    },
    {
      tabId: 'trip',
      kind: 'tool',
      tokens: 1200,
      tool: 'Web search',
      action: "Search 'Dec 8 Seoul to Busan KTX morning'",
      result: '6 morning trains',
    },
    {
      tabId: 'trip',
      kind: 'assistant',
      tokens: 400,
      latency: 2.2,
      content: [
        {
          text: 'These two work for a 10 a.m. meeting.\n\n- Leaves Seoul 06:00, arrives Busan 08:40\n- Leaves Seoul 06:30, arrives Busan 09:10\n\nWith the ride from Busan Station to the meeting, the 06:00 train gives you more room.',
        },
      ],
    },
  ],
};
