import {
  AssistantStep,
  PromptCompareData,
  Scenario,
  Step,
  TaskBriefData,
  ToolStep,
} from '../types';

/**
 * The seventh post: three pieces of work that share the same three team rules, each in its own chat.
 * Without an instruction file the reader types the rules into every request, and the chat where one
 * is left out gets a reply that breaks it. With the rules in AGENTS.md the app reads the file when
 * the reader sends a chat's first message, so the reader sends only the request.
 */

const CONTEXT_LIMIT = 30000;
const MODE = '자동 모드';
const MODEL = '기본 모델';
const FOLDER = '~/문서/영업팀';
const FILE_NAME = 'AGENTS.md';

/** The team's rules, as the instruction file lists them. */
const RULES = [
  '문서는 존댓말로 작성한다',
  '금액은 억 단위로 표기한다',
  '고객사 이름은 A사, B사로 바꿔 적는다',
];
/** The same rules as the reader types them into a request. */
const TYPED_RULES =
  '존댓말로 작성하고, 금액은 억 단위로 적고, 고객사 이름은 A사, B사로 바꿔 써 줘.';
/** The rules as typed in the chat where the reader forgets the one about client names. */
const TYPED_RULES_SHORT = '존댓말로 작성하고, 금액은 억 단위로 적어 줘.';
const ALL_KEPT = ['존댓말', '억 단위', 'A사, B사'];

const WEEKLY = { id: 'weekly', title: '주간 보고 쓰기', request: '12월 1주 주간 보고 써 줘.' };
const MINUTES = {
  id: 'minutes',
  title: '회의록 요약하기',
  request: '11월 영업 회의록 요약해 줘.',
};
const NOTICE = { id: 'notice', title: '실적 공지 쓰기', request: '11월 실적 공지 써 줘.' };
const WORK = [WEEKLY, MINUTES, NOTICE];

const read = (tabId: string, action: string, result: string): ToolStep => ({
  kind: 'tool',
  tabId,
  tokens: 1500,
  tool: '파일',
  action,
  result,
});

type Reply = Omit<AssistantStep, 'kind' | 'tokens'>;
const reply = (tabId: string, fields: Reply): AssistantStep => ({
  kind: 'assistant',
  tabId,
  tokens: 400,
  ...fields,
});

/** What the AI does for each piece of work when it has all three rules. */
const weeklyWork: Step[] = [
  read(
    WEEKLY.id,
    "'12월 1주 매출.xlsx' 읽기",
    '한빛상사 신규 계약 310,000,000원, 동해물산 재계약 견적 예정',
  ),
  reply(WEEKLY.id, {
    latency: 2.4,
    content: [
      {
        text: '12월 1주 주간 보고\n\n- A사와 신규 계약을 맺어 매출 3.1억 원을 올렸습니다.\n- B사 재계약은 다음 주에 견적을 보내기로 했습니다.',
      },
    ],
    checks: ALL_KEPT,
  }),
];

const minutesWork: Step[] = [
  read(
    MINUTES.id,
    "'11월 영업 회의록.docx' 읽기",
    '한빛상사 납기, 동해물산 단가 120,000,000원 논의',
  ),
  reply(MINUTES.id, {
    latency: 2.2,
    content: [
      {
        text: '11월 영업 회의 요약\n\n- A사 납기를 12월 20일로 앞당기기로 했습니다.\n- B사 단가는 1.2억 원 선에서 다시 협의하기로 했습니다.',
      },
    ],
    checks: ALL_KEPT,
  }),
];

const noticeRead = read(
  NOTICE.id,
  "'11월 실적.xlsx' 읽기",
  '매출 740,000,000원, 한빛상사·동해물산 계약',
);

const noticeKept = reply(NOTICE.id, {
  latency: 2.3,
  content: [
    {
      text: '11월 실적을 공지합니다.\n\n- 11월 매출은 7.4억 원입니다.\n- A사와 B사 계약이 이번 달 주요 실적입니다.',
    },
  ],
  checks: ALL_KEPT,
});

/** The notice when the request left out the rule about client names. */
const noticeBroken = reply(NOTICE.id, {
  latency: 2.3,
  content: [
    { text: '11월 실적을 공지합니다.\n\n- 11월 매출은 7.4억 원입니다.\n- ' },
    { text: '한빛상사', mark: 'drift' },
    { text: '와 ' },
    { text: '동해물산', mark: 'drift' },
    { text: ' 계약이 이번 달 주요 실적입니다.' },
  ],
  checks: ['존댓말', '억 단위'],
  issues: ['고객사 이름을 그대로 적음'],
});

export const instructionsBrief: TaskBriefData = {
  chats: WORK.map(({ title }, index) => ({ label: `채팅 ${index + 1}`, task: title })),
};

export const instructionsBefore: Scenario = {
  tabs: WORK.map(({ id, title }) => ({ id, title })),
  contextLimit: CONTEXT_LIMIT,
  header: 'rules',
  mode: MODE,
  model: MODEL,
  folder: FOLDER,
  steps: [
    { kind: 'user', tabId: WEEKLY.id, tokens: 120, text: WEEKLY.request, rules: TYPED_RULES },
    ...weeklyWork,
    { kind: 'user', tabId: MINUTES.id, tokens: 120, text: MINUTES.request, rules: TYPED_RULES },
    ...minutesWork,
    {
      kind: 'user',
      tabId: NOTICE.id,
      tokens: 100,
      text: NOTICE.request,
      rules: TYPED_RULES_SHORT,
    },
    noticeRead,
    noticeBroken,
    {
      kind: 'user',
      tabId: NOTICE.id,
      tokens: 60,
      text: '고객사 이름은 A사, B사로 바꿔 써 줘.',
      corrects: true,
    },
    { ...noticeKept, latency: 1.8 },
  ],
};

const SETUP = { id: 'setup', title: '규칙 적어 두기' };

/** The card that follows a chat's first message once the file exists: the app reads the file first. */
const instructionsRead = (tabId: string): Step => ({
  kind: 'instructions',
  tabId,
  tokens: 150,
  fileName: FILE_NAME,
  lines: RULES,
});

export const instructionsAfter: Scenario = {
  tabs: [SETUP, ...WORK.map(({ id, title }) => ({ id, title }))],
  contextLimit: CONTEXT_LIMIT,
  header: 'rules',
  mode: MODE,
  model: MODEL,
  folder: FOLDER,
  steps: [
    {
      kind: 'user',
      tabId: SETUP.id,
      tokens: 140,
      text: `앞으로 문서를 쓸 때 지킬 규칙이야. ${FILE_NAME}에 적어 줘.`,
      rules: `${RULES.join('. ')}.`,
    },
    {
      kind: 'tool',
      tabId: SETUP.id,
      tokens: 200,
      tool: '파일',
      action: `'${FILE_NAME}' 만들기`,
      result: '규칙 3줄 적음',
    },
    {
      kind: 'assistant',
      tabId: SETUP.id,
      tokens: 120,
      latency: 1.6,
      content: [
        {
          text: `${FILE_NAME}에 규칙 세 가지를 적어 두었습니다. 앞으로 새 채팅을 열어도 이 규칙을 먼저 확인하고 문서를 작성합니다.`,
        },
      ],
    },
    { kind: 'user', tabId: WEEKLY.id, tokens: 40, text: WEEKLY.request },
    instructionsRead(WEEKLY.id),
    ...weeklyWork,
    { kind: 'user', tabId: MINUTES.id, tokens: 40, text: MINUTES.request },
    instructionsRead(MINUTES.id),
    ...minutesWork,
    { kind: 'user', tabId: NOTICE.id, tokens: 40, text: NOTICE.request },
    instructionsRead(NOTICE.id),
    noticeRead,
    noticeKept,
  ],
};

/** The three requests of the scenarios above, as what the AI gets with and without the file. */
export const instructionsPrompt: PromptCompareData = {
  fileName: FILE_NAME,
  rules: RULES,
  base: '앱의 기본 안내와 도구 목록',
  chats: WORK.map(({ request }, index) => ({ label: `채팅 ${index + 1}`, request })),
  sides: {
    none: {
      title: '지침 파일이 없을 때',
      verdict: '규칙이 전달되지 않음',
      pass: '앱이 그대로 보냅니다',
      empty: '전달되는 규칙 없음',
    },
    file: {
      title: `${FILE_NAME}가 있을 때`,
      verdict: '앱이 규칙을 함께 보냄',
      pass: `앱이 ${FILE_NAME} 내용을 앞에 붙여 보냅니다`,
    },
  },
  legend: { me: '내가 적은 것', app: '앱이 붙인 것', base: '앱이 늘 넣는 것' },
};
