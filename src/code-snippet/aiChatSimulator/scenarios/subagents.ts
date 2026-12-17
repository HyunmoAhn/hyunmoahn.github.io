import { contextTokens } from '../playback/steps';
import {
  AssistantStep,
  ContextSplitData,
  Scenario,
  Step,
  SubagentTask,
  TaskBriefData,
  ToolStep,
  UserStep,
  WaitTimelineData,
} from '../types';

/**
 * The ninth post: comparing the plans of three video meeting services. When the AI does the
 * research itself, every web page it reads stays in the chat, and by the time it writes the table it
 * misses a condition from the first message. When it hands each service to a subagent, the
 * subagents read the same pages in their own contexts and send back a few lines each, so the chat
 * holds only the request and the results.
 *
 * The services and their prices are made up. Every number in the figures is worked out from the
 * steps below, so the figures and the simulators never disagree.
 */

const CONTEXT_LIMIT = 100000;
const TABS = [{ id: 'meet', title: '화상회의 서비스 비교' }];
const MODE = '자동 모드';
const MODEL = '기본 모델';
const FOLDER = '~/문서/영업팀';
const SEATS = 12;

const REQUEST =
  '우리 팀이 쓸 화상회의 서비스를 고르려고 해. 가온미트, 나루콜, 다솜룸 요금제를 조사해서 비교표를 만들어 줘.';
const CONDITIONS = `${SEATS}명이 쓰고, 연간 결제 가격으로, 회의 녹화가 되는 요금제만 봐 줘.`;
const BRIEF_CONDITIONS = `${SEATS}명, 연간 결제 가격, 회의 녹화가 되는 요금제`;

interface Service {
  name: string;
  /** Won per person a month when paid by the year. */
  yearly: number;
  /** Won per person a month when paid by the month. */
  monthly: number;
  recording: string;
  /** Seconds on screen a subagent takes over it. They differ, so the results come back one by one. */
  seconds: number;
}

const SERVICES: Service[] = [
  { name: '가온미트', yearly: 8000, monthly: 9500, recording: '무제한', seconds: 3.2 },
  { name: '나루콜', yearly: 6500, monthly: 8000, recording: '월 10시간', seconds: 2.2 },
  { name: '다솜룸', yearly: 7500, monthly: 9000, recording: '무제한', seconds: 4 },
];
const LAST = SERVICES[SERVICES.length - 1];

const won = (amount: number) => `${amount.toLocaleString('en-US')}원`;

/** What the team pays in a year, as people say it: 1,152,000 is "115만 2천 원". */
const yearTotal = (perSeat: number) => {
  const total = perSeat * SEATS * 12;
  const man = Math.floor(total / 10000);
  const cheon = (total % 10000) / 1000;
  return cheon === 0 ? `${man}만 원` : `${man}만 ${cheon}천 원`;
};

/** What reading up on one service takes, whoever does it. */
const READS = [
  { tool: '웹 검색', what: '요금제', verb: '검색', result: '검색 결과 8건', tokens: 1500 },
  { tool: '웹', what: '요금 페이지', verb: '읽기', result: '요금제 4개의 가격표', tokens: 6000 },
  { tool: '웹', what: '녹화 도움말', verb: '읽기', result: '녹화 기능 안내', tokens: 5000 },
  { tool: '웹', what: '사용 후기', verb: '읽기', result: '후기 글 1편', tokens: 4000 },
] as const;
const READ_TOKENS = READS.reduce((sum, read) => sum + read.tokens, 0);

const readAction = (service: Service, read: (typeof READS)[number]) =>
  `'${service.name} ${read.what}' ${read.verb}`;

const readSteps = (service: Service): ToolStep[] =>
  READS.map((read) => ({
    kind: 'tool',
    tool: read.tool,
    action: readAction(service, read),
    result: read.result,
    tokens: read.tokens,
  }));

const TABLE_HEAD = ['서비스', '1인 월 요금', `${SEATS}명 1년`, '녹화'];

const tableRow = (service: Service, wrong = false) =>
  wrong
    ? [
        service.name,
        [{ text: won(service.monthly), mark: 'drift' as const }],
        [{ text: yearTotal(service.monthly), mark: 'drift' as const }],
        service.recording,
      ]
    : [service.name, won(service.yearly), yearTotal(service.yearly), service.recording];

type Reply = Omit<AssistantStep, 'kind'>;
const reply = (fields: Reply): AssistantStep => ({ kind: 'assistant', ...fields });

const ask = (text: string, tokens: number, rules?: string): UserStep => ({
  kind: 'user',
  text,
  rules,
  tokens,
});

/** What the reader asks after the table, in both figures. */
const CHECK = `${LAST.name}은 연간 결제 가격이 맞아?`;

// Figure 1: the AI does the research in the chat.

const directSteps: Step[] = [
  ask(REQUEST, 200, CONDITIONS),
  ...SERVICES.flatMap(readSteps),
  reply({
    tokens: 800,
    latency: 4.4,
    content: [{ text: '세 서비스를 비교했습니다.' }],
    table: {
      head: TABLE_HEAD,
      rows: SERVICES.map((service) => tableRow(service, service === LAST)),
    },
    issues: [`${LAST.name}만 월간 결제 가격`],
  }),
  ask(CHECK, 60),
  {
    kind: 'tool',
    tool: '웹',
    action: `'${LAST.name} 요금 페이지' 다시 읽기`,
    result: '요금제 4개의 가격표',
    tokens: READS[1].tokens,
  },
  reply({
    tokens: 400,
    latency: 4.8,
    content: [
      {
        text: `월간 결제 가격을 적었습니다. 연간 결제는 ${won(LAST.yearly)}이고 ${SEATS}명 1년에 ${yearTotal(LAST.yearly)}입니다. 표를 고쳤습니다.`,
      },
    ],
  }),
];

export const subagentsDirect: Scenario = {
  tabs: TABS,
  contextLimit: CONTEXT_LIMIT,
  gaugeLabel: 'context',
  replyMeta: 'reread',
  mode: MODE,
  model: MODEL,
  folder: FOLDER,
  steps: directSteps,
};

// Figure 2: the AI hands each service to a subagent.

/** What the chat gets for one subagent: the brief the AI wrote and the result that came back. */
const BRIEF_TOKENS = 100;
const RESULT_TOKENS = 600;

const task = (service: Service): SubagentTask => ({
  name: `${service.name} 조사`,
  brief: `${service.name} 요금제 조사. ${BRIEF_CONDITIONS}.`,
  reads: READS.map((read) => ({
    tool: read.tool,
    action: readAction(service, read),
    tokens: read.tokens,
  })),
  result: [
    `1인 월 ${won(service.yearly)} (연간 결제)`,
    `녹화 ${service.recording}`,
    '요금 페이지 링크',
  ],
  resultTokens: RESULT_TOKENS,
  seconds: service.seconds,
});

const delegatedSteps: Step[] = [
  ask(`${REQUEST} 서비스마다 subagent에게 조사를 맡겨 줘.`, 220, CONDITIONS),
  {
    kind: 'subagent',
    tasks: SERVICES.map(task),
    tokens: SERVICES.length * (BRIEF_TOKENS + RESULT_TOKENS),
  },
  reply({
    tokens: 800,
    latency: 2.1,
    content: [{ text: '세 서비스를 비교했습니다.' }],
    table: { head: TABLE_HEAD, rows: SERVICES.map((service) => tableRow(service)) },
    checks: ['연간 결제 가격', '녹화가 되는 요금제'],
  }),
  // The same question as in Figure 1. The answer is in the result, so nothing is read again.
  ask(CHECK, 60),
  reply({
    tokens: 400,
    latency: 2.2,
    content: [
      {
        text: `네, 연간 결제 가격입니다. subagent가 돌려준 결과에 1인 월 ${won(LAST.yearly)}(연간 결제)으로 적혀 있고, ${SEATS}명 1년에 ${yearTotal(LAST.yearly)}입니다.`,
      },
    ],
    checks: ['웹 페이지를 다시 읽지 않음'],
  }),
];

export const subagentsDelegated: Scenario = {
  tabs: TABS,
  contextLimit: CONTEXT_LIMIT,
  gaugeLabel: 'main',
  replyMeta: 'reread',
  mode: MODE,
  model: MODEL,
  folder: FOLDER,
  steps: delegatedSteps,
};

export const subagentsBrief: TaskBriefData = {
  chats: [
    {
      label: '채팅 1',
      task: ['화상회의 서비스 세 곳의 요금제 조사하기', '조건에 맞춰 비교표 만들기'],
    },
  ],
};

// Figure 3: where what was read sits right before the AI writes the table.

const beforeTable = (steps: Step[]) =>
  contextTokens(
    steps.slice(
      0,
      steps.findIndex((step) => step.kind === 'assistant'),
    ),
  );

const REQUEST_TOKENS = directSteps[0].tokens;

export const subagentsContexts: ContextSplitData = {
  contextLimit: CONTEXT_LIMIT,
  limit: '컨텍스트 한도',
  sides: [
    {
      title: '메인 채팅에서 직접 조사할 때',
      tone: 'bad',
      verdict: '조건과 다르게 답함',
      bars: [
        {
          label: '메인 채팅',
          parts: [
            { from: 'me', tokens: REQUEST_TOKENS },
            ...SERVICES.map((service) => ({
              from: 'read' as const,
              tokens: READ_TOKENS,
              text: service.name,
            })),
          ],
        },
      ],
    },
    {
      title: 'subagent에게 맡길 때',
      tone: 'good',
      verdict: '조건대로 답함',
      bars: [
        {
          label: '메인 채팅',
          parts: [
            { from: 'me', tokens: delegatedSteps[0].tokens },
            { from: 'result', tokens: beforeTable(delegatedSteps) - delegatedSteps[0].tokens },
          ],
        },
        ...SERVICES.map((service, index) => ({
          label: `subagent ${index + 1}`,
          parts: [{ from: 'read' as const, tokens: READ_TOKENS, text: service.name }],
          returns: '결과만 돌려줌',
        })),
      ],
    },
  ],
  legend: {
    me: '내 요청',
    read: '조사하며 읽은 웹 페이지',
    result: 'subagent가 돌려준 결과',
  },
  note: 'subagent가 읽은 양까지 더하면 전체로 읽은 양은 줄지 않습니다. 줄어든 것은 메인 채팅이 다시 읽는 양입니다.',
};

// Figure 4: the same work over time. Lengths are made up; only the order and overlap matter.

const RESEARCH = 4;
const TABLE = 1.5;
const HAND_OVER = 0.5;
const SEQUENTIAL = SERVICES.length * RESEARCH + TABLE;
const PARALLEL = HAND_OVER + RESEARCH + TABLE;

export const subagentsTimeline: WaitTimelineData = {
  rows: [
    {
      label: '직접 조사할 때',
      spans: [
        { kind: 'ask', size: 0 },
        ...SERVICES.map((service) => ({
          label: service.name,
          spans: [{ kind: 'work' as const, size: RESEARCH }],
        })),
        { label: '비교표', spans: [{ kind: 'work' as const, size: TABLE }] },
      ],
    },
    {
      label: '맡길 때',
      spans: [
        { kind: 'ask', size: 0 },
        { kind: 'work', size: HAND_OVER },
        { kind: 'wait', size: RESEARCH, text: '결과를 기다림' },
        { label: '비교표', spans: [{ kind: 'work' as const, size: TABLE }] },
        { kind: 'done', size: SEQUENTIAL - PARALLEL, text: '끝남' },
      ],
    },
    ...SERVICES.map((service, index) => ({
      label: `subagent ${index + 1}`,
      spans: [
        { kind: 'idle' as const, size: HAND_OVER },
        { label: service.name, spans: [{ kind: 'work' as const, size: RESEARCH }] },
        { kind: 'idle' as const, size: SEQUENTIAL - HAND_OVER - RESEARCH },
      ],
    })),
  ],
  legend: {
    ask: '내가 메시지를 보냄',
    work: 'AI가 일함',
    wait: '메인 채팅이 subagent를 기다림',
  },
  note: '세 조사는 서로의 결과가 필요 없어서 subagent 셋이 같은 시간에 조사했습니다. 막대의 길이는 설명을 위해 정해 둔 값입니다.',
};
