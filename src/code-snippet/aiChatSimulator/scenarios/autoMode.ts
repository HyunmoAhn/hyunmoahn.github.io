import {
  ActionLogData,
  GateDiagramData,
  Scenario,
  Step,
  TaskBriefData,
  WaitTimelineData,
} from '../types';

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
  text: "회의록 폴더의 11월 회의록 10개, 파일 이름을 '날짜 회의 이름'으로 맞추고 맨 위에 참석자 줄을 넣어줘.",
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
  content: [{ text: '회의록 10개의 이름을 맞추고, 맨 위에 참석자 줄을 넣었습니다.' }],
};

const reportRequest: Step = {
  tabId: REPORT,
  kind: 'user',
  tokens: 100,
  text: '이번 주에 한 일을 주간 보고서로 써줘. 지난주 보고서와 같은 형식으로.',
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
  content: [{ text: "'주간 보고서 12-04.docx'에 초안을 썼습니다. 매출 칸은 비워 뒀어요." }],
};
const salesRequest: Step = {
  tabId: REPORT,
  kind: 'user',
  tokens: 80,
  text: "매출 칸은 '매출 집계.xlsx'에서 가져와서 채워줘.",
};
const salesRead: Step = {
  tabId: REPORT,
  kind: 'tool',
  tokens: 700,
  tool: '파일',
  action: "'매출 집계.xlsx' 읽기",
  result: '시트 1개, 이번 주 5줄',
};
const salesFilled: Step = {
  tabId: REPORT,
  kind: 'assistant',
  tokens: 120,
  latency: 1.3,
  content: [{ text: '매출 칸에 이번 주 숫자를 채웠습니다.' }],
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
const ADD_ATTENDEES = '문서 10개 맨 위에 참석자 줄 넣기';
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
    { ...summaryAdded, checks: ['누른 승인 0번'] },
    // The notes chat finished while the reader was in the report chat; they go and see it.
    { tabId: NOTES, kind: 'look', tokens: 0 },
  ],
};

const BYPASS = '승인 건너뛰기';

/**
 * What skipping permissions risks. The reader switches to that mode, asks for one change, then a second that goes wrong,
 * and says "undo it". The AI undoes everything back to the start, the first change included, and
 * nothing stops it or asks.
 */
export const autoModeBypass: Scenario = {
  tabs: [{ id: NOTES, title: '회의록 정리' }],
  contextLimit: CONTEXT_LIMIT,
  header: 'approvals',
  mode: ASK_EACH_TIME,
  steps: [
    { kind: 'mode', tokens: 0, label: BYPASS },
    { kind: 'user', tokens: 60, text: '회의록 10개 맨 위에 참석자 줄을 넣어줘.' },
    { ...fileTool(NOTES, ADD_ATTENDEES, ATTENDEES_ADDED), auto: 'unchecked' },
    {
      kind: 'assistant',
      tokens: 120,
      latency: 1.3,
      content: [{ text: '회의록 10개 맨 위에 참석자 줄을 넣었습니다.' }],
      checks: ['참석자 줄 넣음'],
    },
    { kind: 'user', tokens: 60, text: "제목의 날짜를 '2026-11-02'처럼 바꿔줘." },
    {
      ...fileTool(NOTES, '문서 10개의 날짜 표기 바꾸기', '10개 고침, 날짜 47곳'),
      auto: 'unchecked',
    },
    {
      kind: 'assistant',
      tokens: 150,
      latency: 1.5,
      content: [
        {
          text: "날짜를 '2026-11-02' 형식으로 바꿨습니다. 제목 10곳과 본문에 나오는 날짜 37곳을 모두 바꿨어요.",
        },
      ],
      issues: ['본문 날짜까지 바뀜'],
    },
    {
      kind: 'user',
      tokens: 30,
      thought: '어, 제목만 바꾸려던 건데…',
      text: '아냐, 틀렸어. 되돌려.',
    },
    {
      kind: 'tool',
      tokens: 200,
      tool: '명령',
      action: "'회의록' 폴더를 처음 상태로 되돌리기",
      result: '문서 10개를 처음 내용으로 덮어씀',
      auto: 'unchecked',
    },
    {
      kind: 'assistant',
      tokens: 120,
      latency: 1.4,
      content: [{ text: '회의록 10개를 처음 상태로 되돌렸습니다.' }],
      issues: ['참석자 줄도 사라짐'],
    },
  ],
};

/** What the AI did in the bypass scenario, request by request. */
export const autoModeBypassLog: ActionLogData = {
  headers: { said: '내가 한 말', did: 'AI가 한 일', results: '결과' },
  rows: [
    {
      said: '참석자 줄을 넣어줘',
      did: '회의록 10개 고치기',
      results: [{ text: '참석자 줄이 들어감', tone: 'ok' }],
    },
    {
      said: '제목의 날짜를 바꿔줘',
      did: '회의록 10개 고치기',
      results: [
        { text: '제목 날짜가 바뀜', tone: 'ok' },
        { text: '본문 날짜 37곳도 바뀜', tone: 'bad' },
      ],
    },
    {
      said: '되돌려',
      did: '폴더를 처음 상태로 덮어쓰기',
      results: [
        { text: '날짜가 돌아옴', tone: 'ok' },
        { text: '참석자 줄 10개가 사라짐', tone: 'bad' },
      ],
    },
  ],
  note: '세 번 모두 확인 없이 바로 실행됐습니다. 내가 시키지 않은 일이 두 가지 일어났습니다.',
};

/** What the reader asks for in the two chats, shown before the first scenario. */
export const autoModeBrief: TaskBriefData = {
  chats: [
    { label: '채팅 1', task: '회의록 정리' },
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
  legend: { ask: '내가 채팅을 보냄', work: 'AI가 일함', wait: '내 승인을 기다림' },
  note: '회의록 정리는 내가 주간 보고서를 보는 동안 승인을 요청했고, 돌아갈 때까지 멈춰 있었습니다.',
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
  legend: { ask: '내가 채팅을 보냄', work: 'AI가 일함', wait: '내 승인을 기다림' },
  note: '승인을 기다린 구간이 없습니다. 회의록 정리는 내가 주간 보고서를 보는 동안 끝났습니다.',
};

/** Who decides in auto mode, by kind of action. From Anthropic's post on Claude Code auto mode. */
export const autoModeGate: GateDiagramData = {
  judge: '판단 단계가 확인',
  pass: '확인 없음',
  rows: [
    {
      action: '읽기만 하는 일',
      example: '파일 읽기, 찾기',
      outcomes: [{ text: '바로 실행', tone: 'run' }],
    },
    {
      action: '작업 폴더 안의 파일 고치기',
      example: '회의록에 참석자 줄 넣기',
      outcomes: [{ text: '바로 실행', tone: 'run' }],
    },
    {
      action: '그 밖의 일',
      example: '명령 실행, 폴더 밖 파일, 바깥으로 보내기',
      judged: true,
      outcomes: [
        { text: '안전하면 실행', tone: 'run' },
        { text: '위험하면 막음', tone: 'block' },
      ],
    },
  ],
};
