import { contextTokens } from '../playback/steps';
import {
  AssistantStep,
  ContextChartData,
  ContextChartRow,
  ContextColumn,
  Scenario,
  Step,
  SummaryStep,
  TaskBriefData,
  ToolStep,
  WorkUnitsData,
} from '../types';

/**
 * The sixth post: one long piece of work in one chat, adding the same two lines to ten meeting
 * notes. Without a compact the context fills before the work is done. With auto compact the app
 * summarizes in the middle of the work and the summary drops a rule agreed in the chat. With the
 * reader's own compact between the two pieces of work, the rule is kept and the AI rereads less.
 *
 * Every number in the charts is worked out from the steps below, so the charts and the simulators
 * never disagree.
 */

const CONTEXT_LIMIT = 30000;
const AUTO_COMPACT_AT = 0.75;
const TABS = [{ id: 'notes', title: '10월 회의록 정리' }];
const MODE = '자동 모드';
const MODEL = '기본 모델';
const GUIDE = '회의록 작성 안내.docx';
const FIRST = '10-06 주간회의.docx';

/**
 * Seconds a reply takes after the AI rereads this many tokens. Made up for the figures, and kept
 * gentle on purpose: longer context can slow a reply, but apps reuse what they already read.
 */
export const latencyFor = (reread: number) => Math.round((1.2 + (0.08 * reread) / 1000) * 10) / 10;

const file = (action: string, result: string, tokens: number): ToolStep => ({
  kind: 'tool',
  tool: '파일',
  action,
  result,
  tokens,
});

type Reply = Omit<AssistantStep, 'kind' | 'latency'>;
const reply = (fields: Reply): AssistantStep => ({ kind: 'assistant', ...fields });

/** Fills in each reply's latency from what the AI reread before it. */
export const timed = (steps: Step[]): Step[] =>
  steps.map((step, index) =>
    step.kind === 'assistant'
      ? { ...step, latency: latencyFor(contextTokens(steps.slice(0, index))) }
      : step,
  );

/** Setting the format on the first note: the same in every figure. */
const formatSteps: Step[] = [
  {
    kind: 'user',
    tokens: 150,
    text: `'${GUIDE}'를 참고해서 10월 회의록 10개 맨 위에 '참석자'와 '결정 사항' 두 줄을 넣으려고 해. 먼저 1번 회의록에 넣어서 보여 줘.`,
  },
  file(`'${GUIDE}' 읽기`, '28쪽을 읽음', 11500),
  file(`'${FIRST}' 읽기`, '회의록 1개를 읽음', 1600),
  file(`'${FIRST}'에 두 줄 넣기`, '맨 위에 두 줄을 넣음', 400),
  reply({
    tokens: 400,
    content: [
      {
        text: '안내 문서에 맞춰 1번 회의록 맨 위에 두 줄을 넣었습니다.\n참석자: 한서윤 팀장, 오태민 매니저, 정하린 대리\n결정 사항: 송년회 일정을 12월 27일로 변경',
      },
    ],
  }),
  { kind: 'user', tokens: 60, text: '참석자는 직함 빼고 이름만 써 줘.' },
  file(`'${FIRST}' 고치기`, '참석자 줄을 고침', 400),
  reply({
    tokens: 200,
    content: [{ text: "직함을 빼고 '참석자: 한서윤, 오태민, 정하린'으로 고쳤습니다." }],
  }),
];

const REST = '좋아. 나머지 9개도 같은 형식으로 넣어 줘.';
const twoThree = file('2~3번 회의록 읽고 두 줄 넣기', '2개 고침', 4000);
const fromFour = reply({
  tokens: 100,
  content: [{ text: '2~3번 회의록까지 반영했습니다. 이어서 4번부터 진행하겠습니다.' }],
});
const fourFive = file('4~5번 회의록 읽고 두 줄 넣기', '2개 고침', 4000);
const sixSeven = file('6~7번 회의록 읽고 두 줄 넣기', '2개 고침', 4000);
const eightTen = file('8~10번 회의록 읽고 두 줄 넣기', '3개 고침', 6000);

const autoSummary: SummaryStep = {
  kind: 'summary',
  by: 'app',
  tokens: 1500,
  during: '5번 회의록까지 마치고 6번으로 넘어가던 중',
  kept: ['회의록 10개 맨 위에 두 줄 넣기', '5번까지 완료, 6번부터 진행할 차례'],
  lost: ['참석자는 직함 빼고 이름만 표기 (대화 중에 정한 규칙)'],
  dropped: ['회의록 작성 안내 원문'],
};

const mySummary: SummaryStep = {
  kind: 'summary',
  by: 'me',
  tokens: 1200,
  kept: [
    '맨 위 두 줄은 참석자, 결정 사항',
    '참석자는 직함 빼고 이름만 표기',
    '1번 완료, 다음은 2~10번',
  ],
  dropped: ['회의록 작성 안내 원문, 1번 회의록 초안과 수정 과정'],
};

const DONE_TEXT = '나머지 회의록 작업도 마쳐서 10개를 모두 정리했습니다. 예를 들어 6번 회의록에는 ';

const scenario = (steps: Step[]): Scenario => ({
  tabs: TABS,
  contextLimit: CONTEXT_LIMIT,
  autoCompactAt: AUTO_COMPACT_AT,
  gaugeLabel: 'context',
  replyMeta: 'reread',
  mode: MODE,
  model: MODEL,
  steps: timed(steps),
});

/** Figure 2: the app compacts on its own in the middle of the work. */
export const compactAuto = scenario([
  ...formatSteps,
  { kind: 'user', tokens: 100, text: REST },
  twoThree,
  fromFour,
  fourFive,
  autoSummary,
  sixSeven,
  eightTen,
  reply({
    tokens: 300,
    content: [
      { text: `${DONE_TEXT}'참석자: ` },
      { text: '류지호 사원, 한서윤 팀장, 오태민 매니저', mark: 'drift' },
      { text: "'를 넣었습니다." },
    ],
    checks: ['10개 모두 완료'],
    issues: ['정한 규칙과 다르게 직함이 들어감'],
  }),
  { kind: 'user', tokens: 100, text: '직함은 빼고 이름만 쓰기로 했잖아. 6번부터 다시 들어갔어.' },
  file('6~10번 회의록 고치기', '5개 고침', 2000),
  reply({
    tokens: 200,
    content: [{ text: '6~10번에서 직함을 뺐습니다. 이제 10개 모두 같은 형식입니다.' }],
    checks: ['10개 모두 같은 형식'],
  }),
]);

/** Figure 3: the reader compacts between the two pieces of work. */
export const compactManual = scenario([
  ...formatSteps,
  { kind: 'compact', tokens: 0 },
  mySummary,
  { kind: 'user', tokens: 100, text: '나머지 9개도 같은 형식으로 넣어 줘.' },
  twoThree,
  fromFour,
  fourFive,
  sixSeven,
  eightTen,
  reply({
    tokens: 300,
    content: [{ text: `${DONE_TEXT}'참석자: 류지호, 한서윤, 오태민'을 넣었습니다.` }],
    checks: ['정한 규칙 지킴', '10개 모두 완료'],
  }),
]);

export const compactBrief: TaskBriefData = {
  chats: [
    {
      label: '채팅 1',
      task: [
        '안내 문서를 참고해 1번 회의록에서 두 줄 형식 정하기',
        '나머지 9개 회의록에도 같은 형식으로 두 줄 넣기',
      ],
    },
  ],
};

/** What the chart calls a reply and a summary. A tool call goes by its action. */
interface ColumnLabels {
  reply: string;
  summary: string;
}

const columnLabel = (step: Step, labels: ColumnLabels) => {
  if (step.kind === 'tool') return step.action;
  if (step.kind === 'summary') return labels.summary;
  return labels.reply;
};

/**
 * One column per thing the AI did: what it reread right before. A step whose result would not fit
 * in the context is marked full, and the work stops there.
 */
export const contextColumns = (
  steps: Step[],
  limit: number,
  labels: ColumnLabels = { reply: 'AI 응답', summary: '대화 요약' },
): ContextColumn[] => {
  const columns: ContextColumn[] = [];
  for (let index = 0; index < steps.length; index++) {
    const step = steps[index];
    if (step.kind !== 'tool' && step.kind !== 'assistant' && step.kind !== 'summary') continue;
    const used = contextTokens(steps.slice(0, index));
    const full = step.kind !== 'summary' && used + step.tokens > limit;
    columns.push({
      used,
      label: columnLabel(step, labels),
      compact: step.kind === 'summary' ? step.by : undefined,
      bad: step.kind === 'assistant' && step.issues !== undefined,
      full: full || undefined,
    });
    if (full) break;
  }
  return columns;
};

/** "약 18만 7천 토큰": the sum of what the AI reread, rounded to the thousand. */
const aboutTokens = (tokens: number) => {
  const thousands = Math.round(tokens / 1000);
  const man = Math.floor(thousands / 10);
  const cheon = thousands % 10;
  return `약 ${man}만${cheon ? ` ${cheon}천` : ''} 토큰`;
};

const rereadSum = (columns: ContextColumn[]) =>
  aboutTokens(columns.reduce((sum, { used }) => sum + used, 0));

const LEGEND = {
  used: 'AI가 읽은 양',
  app: '자동 compact',
  me: '직접 한 compact',
  appMark: '자동',
  meMark: '직접',
  bad: '규칙을 놓친 응답',
  full: '가득 참',
};
const SUM = 'AI가 읽은 양 합계';
const FORMAT = '형식 정하기';
const REST_GROUP = '나머지 9개에 적용하기';

/** Figure 1: the same work with no compact at all, until the context has no room left. */
const fillColumns = contextColumns(
  [
    ...formatSteps,
    { kind: 'user', tokens: 100, text: REST },
    twoThree,
    fromFour,
    fourFive,
    sixSeven,
    eightTen,
  ],
  CONTEXT_LIMIT,
);
const firstStep = fillColumns[0].used;
const lastStep = fillColumns[fillColumns.length - 1].used;

export const compactFill: ContextChartData = {
  contextLimit: CONTEXT_LIMIT,
  legend: { ...LEGEND, line: '컨텍스트 한도' },
  rows: [
    {
      title: 'compact 없이 작업을 이어 갈 때',
      tone: 'bad',
      verdict: '컨텍스트가 가득 차서 중단됨',
      columns: fillColumns,
      groups: [
        { first: 0, last: 5, label: FORMAT },
        { first: 6, last: fillColumns.length - 1, label: REST_GROUP },
      ],
      counts: [
        { label: SUM, value: rereadSum(fillColumns) },
        {
          label: '응답에 걸린 시간',
          value: `${latencyFor(firstStep)}초 → ${latencyFor(lastStep)}초`,
        },
        { label: '완료한 회의록', value: '7개' },
      ],
    },
  ],
  note: 'AI가 읽은 양 합계는 AI가 도구를 쓰거나 응답할 때마다 읽은 컨텍스트 양을 모두 더한 값입니다.',
};

const autoColumns = contextColumns(compactAuto.steps, CONTEXT_LIMIT);
const manualColumns = contextColumns(compactManual.steps, CONTEXT_LIMIT);

const autoRow: ContextChartRow = {
  title: '자동 compact에 맡길 때',
  tone: 'bad',
  verdict: '정한 규칙을 놓침',
  columns: autoColumns,
  groups: [
    { first: 0, last: 5, label: FORMAT },
    { first: 6, last: 12, label: REST_GROUP },
    { first: 13, last: 14, label: '다시 수정하기' },
  ],
  counts: [
    { label: SUM, value: rereadSum(autoColumns) },
    { label: '다시 수정한 회의록', value: '5개' },
  ],
};

const manualRow: ContextChartRow = {
  title: '일이 일단락된 뒤 직접 compact 할 때',
  tone: 'good',
  verdict: '정한 규칙대로 완료함',
  columns: manualColumns,
  groups: [
    { first: 0, last: 5, label: FORMAT },
    { first: 7, last: manualColumns.length - 1, label: REST_GROUP },
  ],
  counts: [
    { label: SUM, value: rereadSum(manualColumns) },
    { label: '다시 수정한 회의록', value: '0개' },
  ],
};

/** Figure 4: the two chats side by side, from their own steps. */
export const compactChart: ContextChartData = {
  contextLimit: CONTEXT_LIMIT,
  autoCompactAt: AUTO_COMPACT_AT,
  legend: { ...LEGEND, line: '자동 compact 기준선' },
  rows: [autoRow, manualRow],
  note: 'AI가 읽은 양 합계는 AI가 도구를 쓰거나 응답·요약할 때마다 읽은 컨텍스트 양을 모두 더한 값입니다.',
};

/** Figure 5: the same work split into its two pieces, and where a compact belongs. */
export const compactUnits: WorkUnitsData = {
  legend: {
    me: '내가 보낸 요청',
    ai: 'AI가 한 작업',
    gate: 'compact를 하는 시점',
    auto: '자동 compact가 일어난 시점',
  },
  units: [
    {
      title: FORMAT,
      steps: [
        { by: 'me', text: '안내 문서를 참고해 1번 회의록에 두 줄 넣어 줘' },
        { by: 'ai', text: '안내 문서 읽기 · 1번 회의록 읽고 두 줄 넣기' },
        { by: 'me', text: '직함 빼고 이름만 써 줘' },
        { by: 'ai', text: '1번 회의록 수정하기' },
      ],
      sections: [
        { label: '다음 작업에 넘길 내용', tone: 'keep', items: mySummary.kept },
        {
          label: '더 이상 필요 없는 내용',
          tone: 'drop',
          items: ['안내 문서 원문', '1번 회의록 초안과 수정 과정'],
        },
      ],
    },
    {
      title: REST_GROUP,
      steps: [
        { by: 'me', text: '나머지 9개도 같은 형식으로 넣어 줘' },
        { by: 'ai', text: twoThree.action },
        { by: 'ai', text: fourFive.action },
        { autoCompact: '자동 compact가 일어난 시점 (작업 도중)' },
        { by: 'ai', text: sixSeven.action },
        { by: 'ai', text: eightTen.action },
      ],
      sections: [
        {
          label: '이 작업에 필요한 내용',
          tone: 'plain',
          items: ['1번 작업에서 정한 형식·규칙과 정리할 각 회의록 파일'],
        },
      ],
    },
  ],
  gate: {
    title: '여기서 compact',
    note: '작업 하나가 끝나고 결과만 다음 작업으로 넘기는 시점',
    command: '/compact',
  },
};
