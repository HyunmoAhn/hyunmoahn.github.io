import { Step } from '../aiChatSimulator/types';
import {
  InvalidationData,
  LayerCompareData,
  Model,
  RequestSeriesData,
  ResendFlowData,
  RequestCompareData,
  ReuseBarData,
  SessionLedgerData,
  StateLabels,
  SwitchCostData,
} from './types';

/** List prices in dollars per million tokens, as of December 2026. */
export const FABLE: Model = {
  name: 'Claude Fable 5.2',
  price: { input: 8, write: 10, read: 0.2, output: 40 },
};
export const SONNET: Model = {
  name: 'Claude Sonnet 5.5',
  price: { input: 2, write: 2.5, read: 0.1, output: 10 },
};
export const ASTRA: Model = {
  name: 'GPT-6.2 Astra',
  price: { input: 8, write: 10, read: 0.4, output: 40 },
};
export const SOL: Model = {
  name: 'GPT-6.2 Sol',
  price: { input: 2, write: 2.5, read: 0.1, output: 10 },
};

const states: StateLabels = {
  read: '캐시 hit',
  write: '캐시 저장',
  plain: '일반 입력',
};

const ledgerLabels: SessionLedgerData['labels'] = {
  ledger: 'API 요청',
  input: '보낸 입력',
  cost: '비용',
  read: states.read,
  write: states.write,
  plain: states.plain,
  output: '출력',
  cached: '캐시가 있을 때',
  uncached: '캐시가 없다면',
  share: '전체 입력 중 캐시 hit',
  empty: '메시지를 보내면 나간 API 요청이 여기에 쌓입니다.',
  next: '다음 메시지',
  send: '보내기',
  done: '메시지를 모두 보냈습니다.',
  restart: '처음부터',
};

export const say = (text: string): Step => ({ kind: 'assistant', tokens: 0, content: [{ text }] });
export const tool = (name: string, action: string, result: string): Step => ({
  kind: 'tool',
  tokens: 0,
  tool: name,
  action,
  result,
});
export const skip = (text: string): Step => ({ kind: 'skip', tokens: 0, text });

export const cacheResend: ResendFlowData = {
  app: { title: '앱', note: '지금까지의 대화를 보관합니다' },
  model: {
    title: 'LLM',
    idle: '받은 요청이 없습니다',
    forgotten: '응답을 보낸 뒤에는 요청 내용을 남겨 두지 않습니다',
  },
  fixed: [
    { label: '시스템 프롬프트', tokens: 12000 },
    { label: '도구 정의', tokens: 8000 },
    { label: '지침 파일', tokens: 5000 },
  ],
  turns: [
    {
      user: '결제 실패 원인을 찾아 줘',
      userTokens: 200,
      answer: '세션 만료가 원인입니다',
      answerTokens: 900,
    },
    {
      user: '어떻게 고치면 될까?',
      userTokens: 200,
      answer: '갱신한 뒤 다시 시도하면 됩니다',
      answerTokens: 900,
    },
    { user: '그렇게 고쳐 줘', userTokens: 200, answer: '고쳤습니다', answerTokens: 900 },
  ],
  labels: {
    request: '요청',
    sent: '이번에 보낸 토큰',
    again: '그중 앞의 요청에서도 보낸 토큰',
    next: '다음 메시지',
    send: '보내기',
    done: '메시지를 모두 보냈습니다.',
    restart: '처음부터',
  },
  note: '새로 보내는 건 메시지 하나지만, 요청에는 그 앞의 내용까지 전부 다시 들어갑니다.',
};

export const cacheLayers: LayerCompareData = {
  front: '요청의 앞',
  back: '요청의 끝',
  stacks: [
    {
      title: 'Claude Code',
      note: 'Claude 문서 기준',
      layers: [
        { group: '시스템·도구', items: ['시스템 프롬프트', '도구 정의'] },
        { group: '지침', items: ['CLAUDE.md', '메모리', '규칙'] },
        { group: '대화', items: ['내 메시지', 'AI 응답', '도구 결과'] },
      ],
    },
    {
      title: 'Codex',
      note: 'OpenAI 블로그 기준',
      layers: [
        { group: '시스템·도구', items: ['instructions', 'tools'] },
        { group: '지침', items: ['권한·샌드박스 설정', 'AGENTS.md', '환경 정보'] },
        { group: '대화', items: ['내 메시지', 'AI 응답', '도구 결과'] },
      ],
    },
  ],
  note: '두 앱 모두 요청을 보낼 때마다 위에서 아래까지 전부 다시 보냅니다.',
};

export const cacheRequests: RequestSeriesData = {
  model: FABLE,
  blocks: [
    { label: '앱이 넣는 것 (시스템·도구·지침)', tokens: 25000 },
    { label: '내 메시지', tokens: 200 },
    { label: '첫 번째 도구 요청과 결과', tokens: 6300 },
    { label: '두 번째 도구 요청과 결과', tokens: 4400 },
  ],
  requests: [
    { title: '요청 1', blocks: 2 },
    { title: '요청 2', blocks: 3 },
    { title: '요청 3', blocks: 4 },
  ],
  // This figure only tells a hit from what is new; the storing price is in the note.
  states: { ...states, write: '새 입력' },
  labels: { tokens: '토큰', cost: '입력 비용', uncached: '캐시가 없다면' },
  note: 'Claude Fable 5.2 가격으로 계산한 입력 비용입니다. 새 입력은 캐시 저장 가격(100만 토큰당 $10), 캐시 hit는 $0.20으로 계산했고, 캐시가 없을 때의 일반 입력 가격은 $8입니다.',
};

export const cacheReuse: ReuseBarData = {
  rows: [
    {
      title: '캐시가 없을 때',
      parts: [
        {
          label: '앞의 31,500 토큰',
          note: '처음부터 다시 계산합니다',
          state: 'plain',
          size: 5,
        },
        { label: '새로 붙은 4,400 토큰', note: '계산합니다', state: 'plain', size: 1 },
      ],
    },
    {
      title: '캐시가 있을 때',
      parts: [
        {
          label: '앞의 31,500 토큰',
          note: '저장해 둔 계산 결과를 불러옵니다',
          state: 'read',
          size: 5,
        },
        { label: '새로 붙은 4,400 토큰', note: '계산하고 저장합니다', state: 'write', size: 1 },
      ],
    },
  ],
  states,
  note: 'Figure 4의 요청 3을 모델이 처리하는 과정입니다. 저장해 두는 계산 결과는 attention의 K, V 행렬입니다.',
};

export const cacheSession: SessionLedgerData = {
  prompts: ['결제 실패 로그를 보고 원인을 찾아 줘', '어떻게 고치면 될까?', '그렇게 고쳐 줘'],
  session: {
    title: '결제 실패 원인 찾기',
    model: FABLE,
    turns: [
      {
        steps: [
          tool('Bash', 'grep "payment failed" logs/app.log', '42줄'),
          tool('Read', 'src/payment/session.ts', '180줄'),
          say(
            '세션이 만료된 뒤에도 예전 토큰으로 결제를 요청해서 401이 납니다. refreshSession()이 실패해도 그대로 진행하는 것이 원인입니다.',
          ),
        ],
        requests: [
          { label: '요청 1', read: 0, write: 25200, output: 300 },
          { label: '요청 2', read: 25200, write: 6300, output: 400 },
          { label: '요청 3', read: 31500, write: 4400, output: 900 },
        ],
      },
      {
        steps: [
          tool('Read', 'src/payment/client.ts', '220줄'),
          say(
            '결제를 요청하기 전에 세션이 만료됐는지 확인하고, 만료됐으면 갱신한 뒤 한 번만 다시 시도하게 하면 됩니다.',
          ),
        ],
        requests: [
          { label: '요청 4', read: 35900, write: 1100, output: 300 },
          { label: '요청 5', read: 37000, write: 5300, output: 1000 },
        ],
      },
      {
        steps: [
          tool('Edit', 'src/payment/client.ts', '12줄 수정'),
          say('고쳤습니다. 세션이 만료됐으면 갱신한 뒤 한 번 다시 시도합니다.'),
        ],
        requests: [
          { label: '요청 6', read: 42300, write: 1200, output: 600 },
          { label: '요청 7', read: 43500, write: 1100, output: 400 },
        ],
      },
    ],
  },
  labels: ledgerLabels,
  note: '메시지 하나를 보내면 AI가 도구를 쓸 때마다 요청이 하나씩 더 나갑니다. 막대 길이는 요청으로 보낸 입력 양이고, 비용은 Claude Fable 5.2 가격으로 계산했습니다.',
};

export const cacheInvalidation: InvalidationData = {
  event: '상황',
  columns: ['시스템·도구', '지침', '대화'],
  rows: [
    {
      event: '메시지를 이어서 보냄',
      cells: [
        { text: '캐시 hit', state: 'read' },
        { text: '캐시 hit', state: 'read' },
        { text: '캐시 hit', state: 'read' },
      ],
    },
    {
      event: '오래 쉬어 유지 시간이 지남',
      cells: [
        { text: '캐시 없음', state: 'write' },
        { text: '캐시 없음', state: 'write' },
        { text: '캐시 없음', state: 'write' },
      ],
    },
    {
      event: '도구 목록이 바뀜',
      cells: [
        { text: '캐시 없음', state: 'write' },
        { text: '캐시 없음', state: 'write' },
        { text: '캐시 없음', state: 'write' },
      ],
    },
    {
      event: '지침이 바뀜',
      cells: [
        { text: '캐시 hit', state: 'read' },
        { text: '캐시 없음', state: 'write' },
        { text: '캐시 없음', state: 'write' },
      ],
    },
    {
      event: '모델을 바꿈',
      cells: [
        { text: '캐시 없음', state: 'write' },
        { text: '캐시 없음', state: 'write' },
        { text: '캐시 없음', state: 'write' },
      ],
    },
    {
      event: 'compact',
      cells: [
        { text: '캐시 hit', state: 'read' },
        { text: '캐시 없음', state: 'write' },
        { text: '캐시 없음', state: 'write' },
      ],
    },
  ],
  // What the reader sees right after the event: the part has no cache to hit.
  states: { ...states, write: '캐시 없음' },
  note: '열은 요청의 앞부분부터 뒷부분 순서입니다. 한 구간이 달라지면 그 뒤는 모두 캐시가 무효화되어 다음 요청에서 다시 저장합니다.',
};

export const cacheSwitch: SwitchCostData = {
  chatTitle: '분석을 마친 대화',
  chat: [
    skip('분석하며 쌓인 대화 10만 토큰'),
    say('원인은 세션이 만료된 뒤 다시 시도하지 않는 것이었습니다. 수정까지 마쳤습니다.'),
    { kind: 'user', tokens: 0, text: '/model sonnet' },
    { kind: 'user', tokens: 0, text: '커밋 메시지 써 줘' },
    say('fix: retry payment after session refresh'),
  ],
  context: 100000,
  output: 1000,
  pairs: [
    { stay: FABLE, move: SONNET },
    { stay: ASTRA, move: SOL },
  ],
  labels: {
    stay: '유지',
    move: '변경',
    price: '입력 100만 토큰에 {price}',
    verdict: '입력 가격은 {cheaper}분의 1인데 이 요청은 {times}배 비용이 비쌉니다',
    context: '10만 토큰',
    hit: '캐시 hit',
    store: '캐시 저장',
    resave: '캐시 저장',
  },
  note: '모델을 바꾼 뒤 커밋 메시지를 요청했을 때의 첫 요청 비용입니다. 막대 길이는 요청으로 보낸 대화의 토큰 수이고, 오른쪽 금액은 출력 1,000 토큰을 포함한 요청 비용입니다.',
};

export const cacheCompact: RequestCompareData = {
  model: FABLE,
  sides: ['그대로 이어 가기', 'compact를 하고 이어 가기'],
  requests: [
    {
      title: 'compact 뒤 첫 요청',
      usages: [
        { read: 150000, write: 0, tag: '15만 토큰, 모두 캐시 hit', label: '15만 토큰' },
        { read: 20000, write: 9000, tag: '2만 9천 토큰, 9천 토큰은 캐시 저장' },
      ],
      verdict: '보내는 양은 5분의 1인데 이 요청은 {times}배 비용이 비쌉니다',
    },
    {
      title: '그다음 요청부터',
      usages: [
        { read: 150000, write: 0, tag: '15만 토큰, 모두 캐시 hit', label: '15만 토큰' },
        { read: 29000, write: 0, tag: '2만 9천 토큰, 요약도 캐시 hit' },
      ],
      verdict: '요청 하나의 비용이 {fraction}분의 1로 줄어듭니다',
    },
  ],
  states,
  note: '막대 길이는 요청 하나에 보낸 입력 양이고, 비용은 Claude Fable 5.2 가격으로 계산했습니다. 출력 비용은 두 쪽이 같아서 뺐습니다.',
};
