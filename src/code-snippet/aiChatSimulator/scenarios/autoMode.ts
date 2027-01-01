import { GateDiagramData, Scenario, Step, TaskBriefData, WaitTimelineData } from '../types';

const CONTEXT_LIMIT = 30000;
const NOTES = 'notes';
const REPORT = 'report';
const ASK_EACH_TIME = '매번 승인받기';
const AUTO_MODE = '자동 모드';

const tabs = [
  { id: NOTES, title: '회의록 정리' },
  { id: REPORT, title: '주간 보고서' },
];

const notesRequest: Step = {
  tabId: NOTES,
  kind: 'user',
  tokens: 120,
  text: "회의록 폴더에 있는 11월 회의록 10개의 파일 이름을 '날짜 회의 이름'으로 맞추고, 맨 위에 참석자 명단을 넣어줘.",
};
const notesRead: Step = {
  tabId: NOTES,
  kind: 'tool',
  tokens: 2400,
  tool: '파일',
  action: "'회의록' 폴더의 문서 10개 읽기",
  result: '문서 10개',
};
const notesDone: Step = {
  tabId: NOTES,
  kind: 'assistant',
  tokens: 150,
  latency: 1.4,
  content: [{ text: '회의록 10개의 파일 이름을 맞추고, 맨 위에 참석자 명단을 넣었습니다.' }],
};

const reportRequest: Step = {
  tabId: REPORT,
  kind: 'user',
  tokens: 100,
  text: '이번 주에 한 일을 지난주와 같은 형식의 주간 보고서로 써줘.',
};
const reportRead: Step = {
  tabId: REPORT,
  kind: 'tool',
  tokens: 900,
  tool: '파일',
  action: "'주간 보고서 11-27.docx' 읽기",
  result: '문서 1개, 항목 4개',
};
const reportDrafted: Step = {
  tabId: REPORT,
  kind: 'assistant',
  tokens: 200,
  latency: 1.8,
  content: [{ text: "'주간 보고서 12-04.docx'에 초안을 썼습니다. 매출 항목은 비워 두었습니다." }],
};
const salesRequest: Step = {
  tabId: REPORT,
  kind: 'user',
  tokens: 80,
  text: "매출 항목은 '매출 집계.xlsx'에서 가져와서 채워줘.",
};
const salesRead: Step = {
  tabId: REPORT,
  kind: 'tool',
  tokens: 700,
  tool: '파일',
  action: "'매출 집계.xlsx' 읽기",
  result: '시트 1개, 이번 주 내역 5줄',
};
const salesFilled: Step = {
  tabId: REPORT,
  kind: 'assistant',
  tokens: 120,
  latency: 1.3,
  content: [{ text: '매출 항목에 이번 주 매출을 채웠습니다.' }],
};
const summaryRequest: Step = {
  tabId: REPORT,
  kind: 'user',
  tokens: 60,
  text: '맨 위에 세 줄 요약도 넣어줘.',
};
const summaryAdded: Step = {
  tabId: REPORT,
  kind: 'assistant',
  tokens: 120,
  latency: 1.3,
  content: [{ text: '맨 위에 세 줄 요약을 넣었습니다.' }],
};

const RENAME = '문서 10개 이름 바꾸기';
const RENAMED = '10개 이름 바꿈';
const ADD_ATTENDEES = '문서 10개 맨 위에 참석자 명단 넣기';
const ATTENDEES_ADDED = '10개 고침';
const CREATE_REPORT = "'주간 보고서 12-04.docx' 만들기";
const REPORT_CREATED = '문서 1개 만듦';
const EDIT_REPORT = "'주간 보고서 12-04.docx' 고치기";
const REPORT_EDITED = '문서 1개 고침';

const fileTool = (tabId: string, action: string, result: string) =>
  ({ tabId, kind: 'tool', tokens: 200, tool: '파일', action, result }) as const;

/**
 * Two chats with an approval for every change. The reader leaves the first chat while the AI
 * still works. Its first approval request arrives a little later, while the reader is busy in the
 * second chat, and waits there until the reader comes back.
 */
export const autoModeBad: Scenario = {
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
      approval: { question: '이 파일을 만들어도 될까요?', answer: 'allow' },
    },
    reportDrafted,
    salesRequest,
    {
      ...fileTool(NOTES, RENAME, RENAMED),
      approval: {
        question: '파일 10개의 이름을 바꿔도 될까요?',
        answer: 'allow',
        background: true,
      },
    },
    salesRead,
    {
      ...fileTool(REPORT, EDIT_REPORT, REPORT_EDITED),
      approval: { question: '이 파일을 고쳐도 될까요?', answer: 'allow' },
    },
    salesFilled,
    summaryRequest,
    {
      ...fileTool(REPORT, EDIT_REPORT, REPORT_EDITED),
      approval: { question: '이 파일을 고쳐도 될까요?', answer: 'allow' },
    },
    summaryAdded,
    {
      ...fileTool(NOTES, ADD_ATTENDEES, ATTENDEES_ADDED),
      approval: { question: '파일 10개를 고쳐도 될까요?', answer: 'allow' },
    },
    notesDone,
  ],
};

/**
 * The same two chats in auto mode, with the same messages and the same file changes as the bad
 * scenario. The reader switches the mode first; after that nothing asks, and the first chat
 * finishes while the reader works in the second.
 */
export const autoModeGood: Scenario = {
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
    { ...summaryAdded, checks: ['승인을 직접 누르지 않음'] },
    // The notes chat finished while the reader was in the report chat; they go and see it.
    { tabId: NOTES, kind: 'look', tokens: 0 },
  ],
};

/** What the reader asks for in the two chats, shown before the first scenario. */
export const autoModeBrief: TaskBriefData = {
  chats: [
    { label: '채팅 1', task: '회의록 정리하기' },
    { label: '채팅 2', task: '주간 보고서 쓰기' },
  ],
};

/** The bad scenario over time: the first chat waits while the reader is busy in the second. */
export const autoModeTimeline: WaitTimelineData = {
  rows: [
    {
      label: '회의록 정리',
      spans: [
        {
          label: '읽기',
          spans: [
            { kind: 'ask', size: 0 },
            { kind: 'work', size: 6 },
          ],
        },
        {
          label: '고치기',
          spans: [
            { kind: 'wait', size: 9.5, text: '승인 기다림' },
            { kind: 'work', size: 1 },
            { kind: 'wait', size: 1 },
            { kind: 'work', size: 2 },
          ],
        },
      ],
    },
    {
      label: '주간 보고서',
      spans: [
        { kind: 'idle', size: 2 },
        {
          label: '초안',
          spans: [
            { kind: 'ask', size: 0 },
            { kind: 'work', size: 2 },
            { kind: 'wait', size: 1 },
            { kind: 'work', size: 1 },
          ],
        },
        {
          label: '매출',
          spans: [
            { kind: 'ask', size: 0 },
            { kind: 'work', size: 2 },
            { kind: 'wait', size: 1 },
            { kind: 'work', size: 1 },
          ],
        },
        {
          label: '요약',
          spans: [
            { kind: 'ask', size: 0 },
            { kind: 'work', size: 2 },
            { kind: 'wait', size: 1 },
            { kind: 'work', size: 1 },
          ],
        },
        { kind: 'done', size: 4.5, text: '끝남' },
      ],
    },
  ],
  legend: { ask: '내가 메시지를 보냄', work: 'AI가 일함', wait: 'AI가 내 승인을 기다림' },
  note: '주간 보고서를 작성하는 동안 회의록 정리 채팅에서 AI가 승인을 요청했고, 내가 돌아갈 때까지 기다렸습니다.',
};

/** The good scenario over time, on the same scale: no chat waits, and both end sooner. */
export const autoModeGoodTimeline: WaitTimelineData = {
  rows: [
    {
      label: '회의록 정리',
      spans: [
        {
          label: '읽기',
          spans: [
            { kind: 'ask', size: 0 },
            { kind: 'work', size: 6 },
          ],
        },
        { label: '고치기', spans: [{ kind: 'work', size: 3 }] },
        { kind: 'done', size: 10.5, text: '끝남' },
      ],
    },
    {
      label: '주간 보고서',
      spans: [
        { kind: 'idle', size: 2 },
        {
          label: '초안',
          spans: [
            { kind: 'ask', size: 0 },
            { kind: 'work', size: 2 },
          ],
        },
        {
          label: '매출',
          spans: [
            { kind: 'ask', size: 0 },
            { kind: 'work', size: 3 },
          ],
        },
        {
          label: '요약',
          spans: [
            { kind: 'ask', size: 0 },
            { kind: 'work', size: 2 },
          ],
        },
        { kind: 'done', size: 10.5, text: '끝남' },
      ],
    },
  ],
  legend: { ask: '내가 메시지를 보냄', work: 'AI가 일함', wait: 'AI가 내 승인을 기다림' },
  note: 'AI가 승인을 기다리는 구간이 없어서, 주간 보고서를 작성하는 동안 회의록 정리도 끝났습니다.',
};

/** Who decides in auto mode, by kind of action. From Anthropic's post on Claude Code auto mode. */
export const autoModeGate: GateDiagramData = {
  judge: '판단 단계에서 확인',
  pass: '별도 확인 없음',
  rows: [
    {
      action: '읽기만 하는 일',
      example: '파일 읽기, 검색',
      outcomes: [{ text: '바로 실행', tone: 'run' }],
    },
    {
      action: '작업 폴더 안의 파일 고치기',
      example: '회의록에 참석자 명단 넣기',
      outcomes: [{ text: '바로 실행', tone: 'run' }],
    },
    {
      action: '그 밖의 일',
      example: '명령 실행, 폴더 밖 파일 접근, 외부로 정보 보내기',
      judged: true,
      outcomes: [
        { text: '안전하면 실행', tone: 'run' },
        { text: '위험하면 막음', tone: 'block' },
      ],
    },
  ],
};
