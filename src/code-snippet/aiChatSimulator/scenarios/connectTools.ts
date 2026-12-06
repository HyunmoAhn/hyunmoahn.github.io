import { AgentLoopData, Scenario } from '../types';

/**
 * The fourth post: asking about mail before and after the mail service is connected. Before, the AI
 * cannot see the inbox and the reader pastes mails in by hand; after, the AI searches the inbox
 * itself and asks before it sends anything.
 */

const CONTEXT_LIMIT = 30000;
const MODE = '매번 승인받기';
const MODEL = '기본 모델';
const TABS = [{ id: 'mail', title: '메일 정리' }];

const REQUEST = '어제 온 메일 중에 답장해야 하는 것만 추려 줘.';

export const connectToolsBefore: Scenario = {
  tabs: TABS,
  contextLimit: CONTEXT_LIMIT,
  header: 'pastes',
  mode: MODE,
  model: MODEL,
  steps: [
    { kind: 'user', tokens: 80, text: REQUEST },
    {
      kind: 'assistant',
      tokens: 150,
      latency: 1.4,
      content: [
        {
          text: '저는 메일함을 볼 수 없어요. 연결된 메일 도구가 없습니다.\n\n메일 내용을 붙여 넣어 주시면 그 안에서 골라 드릴게요.',
        },
      ],
    },
    {
      kind: 'user',
      tokens: 1400,
      thought: '메일 앱을 열어서 급해 보이는 것부터 하나씩 복사해 오자.',
      pasted: ['견적 요청 · 9줄', '송년회 참석 확인 · 6줄', '12월 뉴스레터 · 31줄'],
      text: '이 중에서 답장해야 하는 것만 골라 줘.',
    },
    {
      kind: 'assistant',
      tokens: 300,
      latency: 2.0,
      content: [
        {
          text: '붙여 주신 3통 중 답장이 필요한 것은 2통입니다.\n\n- 견적 요청 (김지원): 금요일까지 회신\n- 송년회 참석 확인 (박서연): 12월 20일까지\n\n뉴스레터는 답장하지 않아도 됩니다.',
        },
      ],
      issues: ['붙여 넣은 3통만 봄', '어제 온 메일은 12통', '회의 일정 변경 메일 빠짐'],
    },
  ],
};

export const connectToolsAfter: Scenario = {
  tabs: TABS,
  contextLimit: CONTEXT_LIMIT,
  header: 'pastes',
  mode: MODE,
  model: MODEL,
  steps: [
    {
      kind: 'connect',
      tokens: 0,
      service: 'Gmail',
      account: '내 Google',
      grants: ['메일 검색하고 읽기', '답장 쓰고 보내기 (보내기 전에 승인)'],
    },
    { kind: 'user', tokens: 80, text: REQUEST },
    {
      kind: 'tool',
      tokens: 600,
      tool: 'Gmail',
      action: '어제 받은 메일 검색',
      result: '메일 12통',
    },
    {
      kind: 'tool',
      tokens: 4200,
      tool: 'Gmail',
      action: '메일 12통 읽기',
      result: '답장을 요청한 메일 3통',
    },
    {
      kind: 'assistant',
      tokens: 400,
      latency: 2.4,
      content: [
        {
          text: '어제 온 메일 12통 중 답장이 필요한 것은 3통입니다.\n\n- 견적 요청 (김지원): 금요일까지 회신\n- 회의 일정 변경 (이도윤): 목요일 3시가 되는지 답 요청\n- 송년회 참석 확인 (박서연): 12월 20일까지\n\n나머지 9통은 뉴스레터와 알림입니다.',
        },
      ],
      checks: ['12통을 모두 봄', '회의 일정 변경 메일 찾음'],
    },
    { kind: 'user', tokens: 60, text: '송년회는 참석한다고 답장 보내 줘.' },
    {
      kind: 'tool',
      tokens: 200,
      tool: 'Gmail',
      action: '박서연 님에게 답장 보내기',
      result: '답장 1통 보냄',
      approval: {
        question: '박서연 님에게 "참석합니다"라고 답장을 보내도 될까요?',
        answer: 'allow',
      },
    },
    {
      kind: 'assistant',
      tokens: 80,
      latency: 1.1,
      content: [{ text: '박서연 님에게 참석한다고 답장을 보냈습니다.' }],
    },
  ],
};

/** What goes on inside the app while it answers the request in connectToolsAfter. */
export const connectToolsLoop: AgentLoopData = {
  lanes: {
    me: { name: '나' },
    app: { name: '앱', note: '도구를 대신 실행합니다' },
    model: { name: 'AI 모델', note: '쓸 도구를 고릅니다' },
    service: { name: '메일 서비스', note: '내 로그인으로 열립니다' },
  },
  steps: [
    { from: 'me', to: 'app', kind: 'ask', text: '답장해야 하는 메일만 추려 줘' },
    { from: 'app', to: 'model', kind: 'send', text: '요청과 쓸 수 있는 도구 목록' },
    { from: 'model', to: 'app', kind: 'request', text: '메일 검색 도구로 어제 메일을 찾아 줘' },
    { from: 'app', to: 'service', kind: 'call', text: '내 로그인으로 어제 받은 메일 검색' },
    { from: 'service', to: 'app', kind: 'result', text: '메일 12통' },
    { from: 'app', to: 'model', kind: 'send', text: '메일 12통의 내용' },
    { from: 'model', to: 'app', kind: 'answer', text: '답장이 필요한 것은 3통입니다.' },
    { from: 'app', to: 'me', kind: 'show', text: '답을 채팅에 보여 줌' },
  ],
  loop: { first: 2, last: 5, label: '모델이 더 시킬 일이 없을 때까지 반복' },
};
