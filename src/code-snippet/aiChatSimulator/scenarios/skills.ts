import {
  AssistantStep,
  ChatPairData,
  PromptLayer,
  PromptLayersData,
  Scenario,
  SkillStep,
  Step,
  ToolStep,
} from '../types';

/**
 * The eighth post: a weekly sales report the reader asks for every week. Without a skill the reader
 * types the steps of the work into every chat and the AI reads the whole order list each time; the
 * week one step is left out, the total follows a different rule. With the work made into a skill,
 * the reader names the skill or only asks, the AI reads the steps from it, and the skill's code
 * adds up the orders so the AI gets five lines instead of the file.
 */

const CONTEXT_LIMIT = 60000;
const MODE = '자동 모드';
const MODEL = '기본 모델';
const FOLDER = '~/문서/영업팀';
const SKILL = 'weekly-report';
const ORDERS = '주문내역.csv';
const CODE = '합계.py';
const TEMPLATE = '보고 양식.md';
const ROWS = 2412;
const ROWS_TEXT = ROWS.toLocaleString('en-US');
const LOAD = { label: 'AI가 읽은 주문 내역', unit: '행' };

/** The steps of the work as the reader types them into a request. */
const TYPED_STEPS = `${ORDERS}에서 취소된 주문은 빼고 해당 주 주문을 고객사별로 더한 뒤, 지난주 보고서와 비교해 줘. ${TEMPLATE}에 맞춰 작성해서 보고 폴더에 저장해 줘.`;
/** The steps as typed the week the reader forgets to leave out cancelled orders. */
const TYPED_STEPS_SHORT = `${ORDERS}에서 해당 주 주문을 고객사별로 더한 뒤, 지난주 보고서와 비교해 줘. ${TEMPLATE}에 맞춰 작성해서 보고 폴더에 저장해 줘.`;
/** The same steps as the skill lists them. */
const SKILL_STEPS = [
  `${CODE}를 실행해 고객사별 주문 합계를 구한다`,
  '이전 보고서와 매출을 비교한다',
  `${TEMPLATE}에 맞춰 보고서를 작성한다`,
  '보고 폴더에 저장한다',
];
const WHEN = '주간·월간 매출 보고서를 작성할 때';
const DESCRIPTION = `${WHEN} 사용`;

const tool = (tabId: string, fields: Omit<ToolStep, 'kind' | 'tabId' | 'tokens'>): ToolStep => ({
  kind: 'tool',
  tabId,
  tokens: 600,
  ...fields,
});

/** The AI opens the order list and reads every row of it. */
const readOrders = (tabId: string): ToolStep => ({
  ...tool(tabId, {
    tool: '파일',
    action: `'${ORDERS}' 읽기`,
    result: `주문 ${ROWS_TEXT}행`,
    load: { rows: ROWS, note: `AI가 ${ROWS_TEXT}행을 모두 읽고 직접 더함` },
  }),
  tokens: 24000,
});

/** The skill's code goes through the order list, and the AI gets the totals. */
const runCode = (tabId: string, period: string, orders: number): ToolStep =>
  tool(tabId, {
    tool: '스크립트 실행',
    action: `${CODE} ${period}`,
    result: `${ROWS_TEXT}행 중 ${orders}건 · 고객사 5곳의 합계`,
    load: { rows: 0, note: 'AI는 결과 5줄만 읽음' },
    highlight: true,
  });

const readReport = (tabId: string, file: string, result: string): ToolStep =>
  tool(tabId, { tool: '파일', action: `'보고/${file}.md' 읽기`, result });

const saveReport = (tabId: string, file: string): ToolStep =>
  tool(tabId, { tool: '파일', action: `'보고/${file}.md' 만들기`, result: '양식에 맞춰 저장함' });

type Reply = Omit<AssistantStep, 'kind' | 'tokens'>;
const reply = (tabId: string, fields: Reply): AssistantStep => ({
  kind: 'assistant',
  tabId,
  tokens: 400,
  ...fields,
});

/** The AI reads the skill's steps before it starts the work. */
const skill = (tabId: string, how: 'called' | 'picked'): SkillStep => ({
  kind: 'skill',
  tabId,
  tokens: 500,
  name: SKILL,
  how,
  lines: SKILL_STEPS,
});

/** The AI puts one file into the skill's folder. */
const wrote = (
  tabId: string,
  file: NonNullable<SkillStep['file']>,
  lines: string[],
  when?: string,
): SkillStep => ({
  kind: 'skill',
  tabId,
  tokens: 200,
  name: SKILL,
  how: 'wrote',
  file,
  when,
  lines,
});

const ALL_DONE = ['순서 4단계', '취소 주문 제외'];

// Figure 1: no skill. Two weeks, two chats.

const NOV4 = { id: 'nov4', title: '11월 4주 보고' };
const DEC1 = { id: 'dec1', title: '12월 1주 보고' };

/** The report of the week the cancelled orders stayed in the total. */
const dec1Broken = reply(DEC1.id, {
  latency: 4.6,
  content: [
    { text: '12월 1주 주간 보고\n\n- 매출은 ' },
    { text: '7.4억 원', mark: 'drift' },
    { text: '이고, 지난주보다 ' },
    { text: '1.0억 원', mark: 'drift' },
    { text: ' 늘었습니다.\n- A사 3.3억 원, B사 1.8억 원 순으로 많았습니다.' },
  ],
  checks: ['순서 4단계'],
  issues: ['취소된 주문까지 더함'],
});

export const skillsBefore: Scenario = {
  tabs: [NOV4, DEC1],
  contextLimit: CONTEXT_LIMIT,
  header: 'procedure',
  load: LOAD,
  mode: MODE,
  model: MODEL,
  folder: FOLDER,
  steps: [
    {
      kind: 'user',
      tabId: NOV4.id,
      tokens: 160,
      text: '11월 4주 주간 보고 써 줘.',
      rules: TYPED_STEPS,
    },
    readOrders(NOV4.id),
    readReport(NOV4.id, '11월 3주', '지난주 매출 6.1억 원'),
    saveReport(NOV4.id, '11월 4주'),
    reply(NOV4.id, {
      latency: 4.8,
      content: [
        {
          text: '11월 4주 주간 보고\n\n- 매출은 6.4억 원이고, 지난주보다 0.3억 원 늘었습니다.\n- A사 2.8억 원, B사 1.7억 원 순으로 많았습니다.',
        },
      ],
      checks: ALL_DONE,
    }),
    {
      kind: 'user',
      tabId: DEC1.id,
      tokens: 150,
      text: '12월 1주 주간 보고 써 줘.',
      rules: TYPED_STEPS_SHORT,
    },
    readOrders(DEC1.id),
    readReport(DEC1.id, '11월 4주', '지난주 매출 6.4억 원'),
    saveReport(DEC1.id, '12월 1주'),
    dec1Broken,
    {
      kind: 'user',
      tabId: DEC1.id,
      tokens: 60,
      text: '취소된 주문은 빼고 다시 더해 줘.',
      corrects: true,
    },
    reply(DEC1.id, {
      latency: 3.2,
      content: [
        {
          text: '취소된 주문 14건을 빼고 다시 더했습니다.\n\n- 매출은 7.1억 원이고, 지난주보다 0.7억 원 늘었습니다.\n- A사 3.1억 원, B사 1.8억 원 순으로 많았습니다.',
        },
      ],
      checks: ALL_DONE,
    }),
  ],
};

// Figure 2: the same work as a skill. One chat makes it, three chats use it.

const MAKE = { id: 'make', title: '12월 1주 보고' };
const DEC2 = { id: 'dec2', title: '12월 2주 보고' };
const NOV = { id: 'nov', title: '11월 월간 보고' };
const DEC3 = { id: 'dec3', title: '12월 3주 보고' };

const DEC2_ASK = `/${SKILL} 12월 2주`;
const NOV_ASK = `/${SKILL} 11월 한 달 치로 써 줘`;
const DEC3_ASK = '12월 3주 매출 정리해 줘.';

/** The reader names the skill and the week. */
const dec2Work: Step[] = [
  skill(DEC2.id, 'called'),
  runCode(DEC2.id, '12월 2주', 196),
  readReport(DEC2.id, '12월 1주', '지난주 매출 7.1억 원'),
  saveReport(DEC2.id, '12월 2주'),
];
const dec2Reply = reply(DEC2.id, {
  latency: 2.2,
  content: [
    {
      text: '12월 2주 주간 보고\n\n- 매출은 6.8억 원이고, 지난주보다 0.3억 원 줄었습니다.\n- A사 3.1억 원, B사 1.6억 원 순으로 많았습니다.',
    },
  ],
  checks: ALL_DONE,
});

/** The reader names the skill and asks for a month: the AI changes the period and what it compares with. */
const novWork: Step[] = [
  skill(NOV.id, 'called'),
  runCode(NOV.id, '11월', 803),
  readReport(NOV.id, '10월', '지난달 매출 25.4억 원'),
  saveReport(NOV.id, '11월'),
];

/** The reader only asks, and the AI picks the skill. */
const dec3Work: Step[] = [
  skill(DEC3.id, 'picked'),
  runCode(DEC3.id, '12월 3주', 201),
  readReport(DEC3.id, '12월 2주', '지난주 매출 6.8억 원'),
  saveReport(DEC3.id, '12월 3주'),
];

export const skillsAfter: Scenario = {
  tabs: [MAKE, DEC2, NOV, DEC3],
  contextLimit: CONTEXT_LIMIT,
  header: 'procedure',
  load: LOAD,
  mode: MODE,
  model: MODEL,
  folder: FOLDER,
  steps: [
    { kind: 'skip', tabId: MAKE.id, tokens: 26000, text: '12월 1주 주간 보고서를 작성한 대화' },
    {
      kind: 'user',
      tabId: MAKE.id,
      tokens: 80,
      text: `방금 한 순서를 ${SKILL} 스킬로 만들어 줘. 합계는 매번 같게 나오도록 스크립트로 계산하게 해 줘.`,
    },
    wrote(MAKE.id, { name: CODE, kind: '스크립트' }, [
      `${ORDERS}에서 기간에 맞는 주문을 고른다`,
      '취소된 주문은 뺀다',
      '고객사별로 더해서 합계를 돌려준다',
    ]),
    wrote(MAKE.id, { name: TEMPLATE, kind: '양식' }, [
      '제목과 기간',
      '매출과 이전 보고서와의 차이',
      '매출이 많은 고객사 순서',
    ]),
    wrote(MAKE.id, { name: 'SKILL.md', kind: '지침' }, SKILL_STEPS, WHEN),
    reply(MAKE.id, {
      latency: 2.6,
      content: [
        {
          text: `${SKILL} 스킬을 만들었습니다. 새 채팅에서 /${SKILL}로 직접 호출하거나 매출 보고를 요청하면 이 순서대로 일합니다.`,
        },
      ],
    }),
    { kind: 'user', tabId: DEC2.id, tokens: 30, text: DEC2_ASK },
    ...dec2Work,
    dec2Reply,
    { kind: 'user', tabId: NOV.id, tokens: 40, text: NOV_ASK },
    ...novWork,
    reply(NOV.id, {
      latency: 2.4,
      content: [
        {
          text: '11월 월간 보고\n\n- 매출은 27.2억 원이고, 지난달보다 1.8억 원 늘었습니다.\n- A사 11.9억 원, B사 6.8억 원 순으로 많았습니다.',
        },
      ],
      checks: ['순서 4단계', '기간만 한 달로'],
    }),
    { kind: 'user', tabId: DEC3.id, tokens: 30, text: DEC3_ASK },
    ...dec3Work,
    reply(DEC3.id, {
      latency: 2.2,
      content: [
        {
          text: '12월 3주 주간 보고\n\n- 매출은 7.0억 원이고, 지난주보다 0.2억 원 늘었습니다.\n- A사 3.2억 원, B사 1.7억 원 순으로 많았습니다.',
        },
      ],
      checks: ALL_DONE,
    }),
  ],
};

// Figures 3 to 5: pieces cut out of the two scenarios above, so they never drift apart from them.

const ask = (text: string): Step => ({ kind: 'user', tokens: 0, text });
/** A reply as a still figure shows it: without how long it took. */
const still = (step: AssistantStep): AssistantStep => ({ ...step, latency: undefined });

/** Figure 3: the same skill for a week and for a month. */
export const skillsSteps: ChatPairData = {
  panes: [
    { title: DEC2.title, steps: [ask(DEC2_ASK), ...dec2Work] },
    { title: NOV.title, steps: [ask(NOV_ASK), ...novWork] },
  ],
  note: '순서 네 단계는 같고, 집계 기간과 비교할 이전 보고서는 AI가 요청에 맞춰 스스로 바꿉니다.',
};

/** Figure 4: who adds up the orders. */
export const skillsCode: ChatPairData = {
  panes: [
    {
      title: '스킬을 사용하지 않을 때',
      chip: { text: 'AI가 직접 더함', tone: 'bad' },
      steps: [readOrders(DEC1.id), still(dec1Broken)],
      counts: [{ label: LOAD.label, value: `${ROWS_TEXT}${LOAD.unit}`, tone: 'bad' }],
    },
    {
      title: '스킬을 사용할 때',
      chip: { text: '스크립트가 더함', tone: 'good' },
      steps: [runCode(DEC2.id, '12월 2주', 196), still(dec2Reply)],
      counts: [{ label: LOAD.label, value: `0${LOAD.unit}`, tone: 'good' }],
    },
  ],
  note: '스크립트는 같은 파일을 넣으면 항상 같은 합계를 내고, AI는 그 결과만 받아 보고서를 작성합니다.',
};

/** Figure 5: the reader names the skill, or the AI picks it. */
export const skillsInvoke: ChatPairData = {
  panes: [
    { title: '직접 호출할 때', steps: [ask(DEC2_ASK), skill(DEC2.id, 'called')] },
    { title: '요청만 보낼 때', steps: [ask(DEC3_ASK), skill(DEC3.id, 'picked')] },
  ],
  note: '두 채팅 모두 같은 스킬을 사용해서 같은 순서로 일합니다.',
};

// Figure 6: what the AI gets for a request the skill has nothing to do with, and for one it fits.

const ALWAYS = '늘';
const ONLY_HERE = '이 요청에만';
const shared = (request: string): PromptLayer[] => [
  { from: 'base', title: '앱의 기본 안내와 도구 목록', tag: ALWAYS },
  { from: 'base', title: 'AGENTS.md · 규칙 3줄', tag: ALWAYS },
  {
    from: 'list',
    title: '스킬 리스트 · 이름과 설명',
    tag: ALWAYS,
    lines: [`${SKILL}: ${DESCRIPTION}`],
  },
  { from: 'me', title: '내 메시지', tag: '내가 적음', text: request },
];

export const skillsPrompt: PromptLayersData = {
  sides: [
    {
      title: '스킬과 관계없는 요청',
      verdict: '스킬을 사용하지 않음',
      layers: [
        ...shared('송년회 공지 써 줘.'),
        { from: 'empty', title: '스킬의 내용은 들어가지 않음' },
      ],
    },
    {
      title: '스킬에 맞는 요청',
      verdict: 'AI가 스킬을 사용함',
      loaded: true,
      layers: [
        ...shared(DEC3_ASK),
        { from: 'skill', title: 'SKILL.md · 순서 4단계', tag: ONLY_HERE, lines: SKILL_STEPS },
        { from: 'code', title: `${CODE}를 실행한 결과 5줄`, tag: ONLY_HERE },
      ],
    },
  ],
  legend: {
    base: '앱이 늘 넣는 것',
    me: '내가 적은 것',
    skill: '스킬 관련 내용',
    code: '스크립트가 돌려준 것',
  },
};
