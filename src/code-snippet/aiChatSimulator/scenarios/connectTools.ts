import { AgentLoopData, ToolPairData, Inbox, Scenario } from '../types';

/**
 * The fourth post: asking about mail before and after the mail service is connected. Before, the AI
 * cannot see the inbox and the reader pastes mails in by hand; after, the AI searches the inbox
 * itself and asks before it sends anything.
 */

const CONTEXT_LIMIT = 30000;
const MODE = '매번 승인받기';
const MODEL = '기본 모델';
const TABS = [{ id: 'mail', title: '메일 정리' }];

/** Yesterday's mail. Three ask for a reply; the reader pastes two of those and a newsletter. */
const INBOX: Inbox = {
  title: '메일 · 어제 받은 메일 12통',
  mails: [
    { id: 'quote', from: '김지원', subject: '견적 요청', reply: true },
    { id: 'news', from: '디자인 위클리', subject: '12월 뉴스레터' },
    { id: 'receipt', from: '클라우드 서비스', subject: '결제 영수증' },
    { id: 'meeting', from: '이도윤', subject: '회의 일정 변경', reply: true },
    { id: 'delivery', from: '온라인 서점', subject: '배송 출발 안내' },
    { id: 'security', from: '계정 보안팀', subject: '새 기기 로그인 알림' },
    { id: 'party', from: '박서연', subject: '송년회 참석 확인', reply: true },
    { id: 'report', from: '분석 도구', subject: '주간 리포트' },
    { id: 'webinar', from: '개발자 콘퍼런스', subject: '웨비나 초대' },
    { id: 'event', from: '쇼핑몰', subject: '이벤트 당첨자 발표' },
    { id: 'renewal', from: '음악 서비스', subject: '구독 갱신 안내' },
    { id: 'update', from: '메모 앱', subject: '업데이트 소식' },
  ],
};

const REQUEST = '어제 온 메일 중에 답장해야 하는 것만 추려 줘.';

export const connectToolsBefore: Scenario = {
  tabs: TABS,
  contextLimit: CONTEXT_LIMIT,
  header: 'pastes',
  inbox: INBOX,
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
          text: '연결된 메일 도구가 없어서 메일함을 직접 확인할 수 없어요.\n\n메일 내용을 복사해 붙여 넣어 주시면 답장해야 할 메일을 추려 드릴게요.',
        },
      ],
    },
    {
      kind: 'user',
      tokens: 1400,
      reads: ['quote', 'party', 'news'],
      pasted: ['견적 요청 · 9줄', '송년회 참석 확인 · 6줄', '12월 뉴스레터 · 31줄'],
      text: '이 중에서 답장해야 하는 것만 골라 줘.',
    },
    {
      kind: 'assistant',
      tokens: 300,
      latency: 2.0,
      content: [
        {
          text: '붙여 넣어 주신 메일 3통 중 답장이 필요한 메일은 2통입니다.\n\n- 견적 요청 (김지원): 금요일까지 회신 요청\n- 송년회 참석 확인 (박서연): 12월 20일까지 참석 여부 회신\n\n뉴스레터는 답장하지 않아도 됩니다.',
        },
      ],
      issues: ['붙여 넣은 3통만 확인함', '어제 온 메일은 12통', '회의 일정 변경 메일 누락'],
    },
    // The same second request as connectToolsAfter, which the AI cannot carry out here.
    { kind: 'user', tokens: 60, text: '송년회는 참석한다고 답장 보내 줘.' },
    {
      kind: 'assistant',
      tokens: 160,
      latency: 1.6,
      content: [
        {
          text: '저는 메일을 보낼 수 없어요. 대신 보낼 문구를 써 드릴게요.\n\n"서연 님, 송년회 참석합니다. 초대해 주셔서 감사합니다."\n\n메일 앱에서 직접 붙여 넣어 보내 주세요.',
        },
      ],
      issues: ['답장을 직접 보내지 못함', '문구만 받아서 내가 직접 보내야 함'],
    },
  ],
};

export const connectToolsAfter: Scenario = {
  tabs: TABS,
  contextLimit: CONTEXT_LIMIT,
  header: 'pastes',
  inbox: INBOX,
  mode: MODE,
  model: MODEL,
  steps: [
    {
      kind: 'connect',
      tokens: 0,
      service: 'Gmail',
      account: '내 Google',
      grants: ['메일 검색하고 읽기', '답장 작성하고 보내기 (보내기 전 승인 필요)'],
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
      reads: 'all',
      result: '메일 12통의 본문',
    },
    {
      kind: 'assistant',
      tokens: 400,
      latency: 2.4,
      content: [
        {
          text: '어제 온 메일 12통 중 답장이 필요한 메일은 3통입니다.\n\n- 견적 요청 (김지원): 금요일까지 회신 요청\n- 회의 일정 변경 (이도윤): 목요일 3시로 변경 가능한지 확인 요청\n- 송년회 참석 확인 (박서연): 12월 20일까지 참석 여부 회신\n\n나머지 9통은 뉴스레터와 알림입니다.',
        },
      ],
      checks: ['12통을 모두 확인함', '회의 일정 변경 메일 찾음'],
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
      replies: ['party'],
      content: [{ text: '박서연 님에게 참석한다고 답장을 보냈습니다.' }],
    },
  ],
};

/** What goes on inside the app while it answers the request in connectToolsAfter. */
export const connectToolsLoop: AgentLoopData = {
  lanes: {
    me: { name: '나' },
    app: { name: '앱', note: '도구를 대신 실행합니다' },
    model: { name: 'AI', note: '쓸 도구를 고릅니다' },
    service: { name: '메일 서비스', note: '연결한 계정으로 접근합니다' },
  },
  steps: [
    { from: 'me', to: 'app', kind: 'ask', text: '답장해야 하는 메일만 추려 줘' },
    { from: 'app', to: 'model', kind: 'send', text: '요청과 쓸 수 있는 도구 목록' },
    { from: 'model', to: 'app', kind: 'request', text: '메일 검색 도구로 어제 메일을 찾아 줘' },
    { from: 'app', to: 'service', kind: 'call', text: '연결한 계정으로 어제 받은 메일 검색' },
    { from: 'service', to: 'app', kind: 'result', text: '메일 12통' },
    { from: 'app', to: 'model', kind: 'send', text: '메일 12통의 내용' },
    { from: 'model', to: 'app', kind: 'answer', text: '답장이 필요한 메일은 3통입니다.' },
    { from: 'app', to: 'me', kind: 'show', text: '응답을 채팅에 보여 줌' },
  ],
  loop: { first: 2, last: 5, label: 'AI가 더 시킬 일이 없을 때까지 반복' },
};

/**
 * The same request without the mail connector: the AI has no way to reach the mail service, so the
 * mail service is never reached and the reader carries the mails over by hand.
 */
export const connectToolsBeforeLoop: AgentLoopData = {
  lanes: {
    me: { name: '나' },
    app: { name: '앱', note: '내 요청을 AI에게 전합니다' },
    model: { name: 'AI', note: '무엇을 할지 정합니다' },
    service: { name: '메일 서비스', note: '연결되지 않았습니다', off: true },
  },
  steps: [
    { from: 'me', to: 'app', kind: 'ask', text: '답장해야 하는 메일만 추려 줘' },
    { from: 'app', to: 'model', kind: 'send', text: '메일을 추려 달라는 요청' },
    { from: 'model', kind: 'miss', text: '연결된 메일 도구가 없어 접근할 수 없음' },
    { from: 'model', to: 'app', kind: 'answer', text: '메일함은 볼 수 없습니다.' },
    { from: 'app', to: 'me', kind: 'show', text: '응답을 채팅에 보여 줌' },
    { from: 'me', to: 'app', kind: 'ask', text: '메일 3통을 복사해 붙여 넣음' },
    { from: 'app', to: 'model', kind: 'send', text: '붙여 넣은 메일 3통' },
    { from: 'model', to: 'app', kind: 'answer', text: '답장이 필요한 메일은 2통입니다.' },
    { from: 'app', to: 'me', kind: 'show', text: '응답을 채팅에 보여 줌' },
  ],
};

/** Web search and mail search next to each other: both are tool calls. */
export const connectToolsPair: ToolPairData = {
  panes: [
    {
      title: '웹 검색',
      reach: 'web',
      origin: '앱이 미리 넣어 둔 도구',
      ask: '이번 주 서울 날씨 알려 줘.',
      tool: '웹 검색',
      action: "'서울 주간 날씨' 검색",
      result: '웹 페이지 5개',
      answer: '이번 주 서울은 대체로 맑고, 목요일에 비가 옵니다.',
    },
    {
      title: '메일 검색',
      reach: 'mail',
      origin: '내가 연결한 도구',
      connected: true,
      ask: REQUEST,
      tool: 'Gmail',
      action: '어제 받은 메일 검색',
      result: '메일 12통',
      answer: '어제 온 메일 12통 중 답장이 필요한 메일은 3통입니다.',
    },
  ],
  note: '웹 검색과 메일 검색 모두 같은 원리로 도구를 사용해 외부 세계의 정보를 가져옵니다.',
};
