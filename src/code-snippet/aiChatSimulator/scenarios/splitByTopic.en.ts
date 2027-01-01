import { RereadDiagramData, Scenario, Snapshot, Step, TaskBriefData } from '../types';

/** English version of splitByTopic.ts. Keep the steps and token counts in step with it. */

const MEETING_REQUEST =
  'Put together the agenda for next Monday\'s weekly team meeting. It\'s 30 minutes with 5 people. Make sure to include "training schedule", which we pushed from last week.';

const MEETING_REPLY: Step = {
  kind: 'assistant',
  tokens: 900,
  latency: 2.1,
  content: [
    {
      text: "Monday weekly meeting agenda (30 min)\n\n1. Last week's updates (5 min)\n2. Confirm training schedule (10 min)\n3. Project status (10 min)\n4. Other items (5 min)",
    },
  ],
  checks: ['30 min', 'Training schedule'],
};

const SALES_REQUEST =
  'Thanks. Now summarize the Q3 sales report in 3 lines. Revenue $1.2M, up 8% from last quarter, 40 new customers.';

const SALES_REPLY: Step = {
  kind: 'assistant',
  tokens: 700,
  latency: 2.4,
  content: [
    {
      text: 'Q3 sales summary\n\n- Revenue reached $1.2M, up 8% from last quarter.\n- We added 40 new customers.\n- Sales grew alongside the new customers.',
    },
  ],
};

const TRIP_REQUEST =
  'Also plan a 3-day family trip to Jeju in December. We have two kids, so keep it relaxed.';

const TRIP_REPLY: Step = {
  kind: 'assistant',
  tokens: 1400,
  latency: 3.2,
  content: [
    {
      text: '3-day family trip to Jeju\n\nDay 1: Arrive, check in, walk on a nearby beach\nDay 2: Animal farm in the morning, rest at the hotel in the afternoon\nDay 3: Café in the morning, lunch, then the airport',
    },
  ],
};

const ADD_HIRING_REQUEST = 'Add "hiring plan" to the meeting agenda and redo it.';

/** The reply to ADD_HIRING_REQUEST after every topic went into one chat. */
const BAD_FINAL_REPLY: Step = {
  kind: 'assistant',
  tokens: 1000,
  latency: 9.6,
  content: [
    { text: 'Monday weekly meeting agenda (60 min)\n\n1. ' },
    { text: 'Q3 results: revenue $1.2M, up 8%', mark: 'mixed' },
    { text: ' (15 min)\n2. Hiring plan (15 min)\n3. Project status (15 min)\n4. ' },
    { text: 'Review the year-end workshop in Jeju', mark: 'mixed' },
    { text: ' (10 min)\n5. Other items (5 min)' },
  ],
  issues: ['30 min → 60 min', 'Training schedule missing', 'Other topics mixed in'],
};

export const splitByTopicBadEn: Scenario = {
  tabs: [{ id: 'all', title: 'New chat' }],
  contextLimit: 30000,
  steps: [
    {
      kind: 'user',
      tokens: 200,
      text: MEETING_REQUEST,
    },
    MEETING_REPLY,
    {
      kind: 'user',
      tokens: 150,
      text: SALES_REQUEST,
    },
    SALES_REPLY,
    {
      kind: 'user',
      tokens: 150,
      text: TRIP_REQUEST,
    },
    TRIP_REPLY,
    {
      kind: 'skip',
      tokens: 22000,
      text: '30 more turns about email replies, a spreadsheet formula and restaurants in Jeju',
    },
    {
      kind: 'user',
      tokens: 100,
      text: ADD_HIRING_REQUEST,
    },
    BAD_FINAL_REPLY,
  ],
};

export const splitByTopicGoodEn: Scenario = {
  tabs: [
    { id: 'meeting', title: 'Meeting agenda' },
    { id: 'sales', title: 'Sales report' },
    { id: 'trip', title: 'Jeju trip' },
  ],
  contextLimit: 30000,
  steps: [
    {
      kind: 'user',
      tabId: 'meeting',
      tokens: 200,
      text: MEETING_REQUEST,
    },
    {
      ...MEETING_REPLY,
      tabId: 'meeting',
    },
    {
      kind: 'user',
      tabId: 'sales',
      tokens: 150,
      text: SALES_REQUEST.replace('Thanks. Now summarize', 'Summarize'),
    },
    {
      ...SALES_REPLY,
      tabId: 'sales',
    },
    {
      kind: 'user',
      tabId: 'trip',
      tokens: 150,
      text: TRIP_REQUEST.replace('Also plan', 'Plan'),
    },
    {
      ...TRIP_REPLY,
      tabId: 'trip',
      latency: 2.3,
    },
    {
      kind: 'skip',
      tabId: 'trip',
      tokens: 12000,
      text: '15 more turns about restaurants in Jeju',
    },
    {
      kind: 'user',
      tabId: 'meeting',
      tokens: 100,
      text: ADD_HIRING_REQUEST,
    },
    {
      kind: 'assistant',
      tabId: 'meeting',
      tokens: 950,
      latency: 2.3,
      content: [
        {
          text: "Monday weekly meeting agenda (30 min)\n\n1. Last week's updates (5 min)\n2. Confirm training schedule (8 min)\n3. Hiring plan (7 min)\n4. Project status (7 min)\n5. Other items (3 min)",
        },
      ],
      checks: ['30 min', 'Training schedule', 'Hiring plan'],
    },
  ],
};

/** The first and the last meeting reply of splitByTopicBadEn, side by side without playback. */
export const splitByTopicBadSnapshotEn: Snapshot = {
  title: 'New chat',
  steps: [
    { kind: 'user', tokens: 200, text: MEETING_REQUEST },
    MEETING_REPLY,
    { kind: 'skip', tokens: 0, text: '30 more turns after the sales summary and the Jeju trip' },
    { kind: 'user', tokens: 100, text: ADD_HIRING_REQUEST },
    BAD_FINAL_REPLY,
  ],
};

/** What the AI rereads before each meeting-related reply in splitByTopicBadEn. */
export const splitByTopicRereadEn: RereadDiagramData = {
  blocks: [
    { text: 'Meeting', tokens: 200, main: true },
    { text: 'Reply', tokens: 900, main: true },
    { text: 'Sales', tokens: 150 },
    { text: 'Reply', tokens: 700 },
    { text: 'Trip', tokens: 150 },
    { text: 'Reply', tokens: 1400 },
    { text: '30 turns', tokens: 22000, size: 2.4 },
    { text: 'Add hiring', tokens: 100, main: true, size: 1.4 },
  ],
  rows: [
    { label: '1st reply', count: 1 },
    { label: '2nd reply', count: 3 },
    { label: '3rd reply', count: 5 },
    { label: 'Last reply', count: 8 },
  ],
  legend: { main: 'Meeting agenda', other: 'Other topics' },
};

/** The three pieces of work, all handed to one chat. Shown before the bad scenario. */
export const splitByTopicBadBriefEn: TaskBriefData = {
  chats: [
    {
      label: 'Chat 1',
      task: ['Draft a meeting agenda', 'Summarize the sales report', 'Plan a Jeju trip'],
    },
  ],
};

/** The same work, one piece per chat. Shown before the good scenario. */
export const splitByTopicGoodBriefEn: TaskBriefData = {
  chats: [
    { label: 'Chat 1', task: 'Draft a meeting agenda' },
    { label: 'Chat 2', task: 'Summarize the sales report' },
    { label: 'Chat 3', task: 'Plan a Jeju trip' },
  ],
};
