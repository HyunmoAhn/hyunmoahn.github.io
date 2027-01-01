import { RereadDiagramData, Scenario, Snapshot, Step, TaskBriefData } from '../types';

const MEETING_REQUEST =
  '다음 주 월요일 팀 주간회의 안건 정리해줘. 회의는 30분이고 5명이 참석해. 지난주에 미뤄진 "사내 교육 일정"은 꼭 넣어줘.';

const MEETING_REPLY: Step = {
  kind: 'assistant',
  tokens: 900,
  latency: 2.1,
  content: [
    {
      text: '월요일 주간회의 안건 (30분)\n\n1. 지난주 업무 공유 (5분)\n2. 사내 교육 일정 확정 (10분)\n3. 프로젝트 진행 상황 (10분)\n4. 기타 안건 (5분)',
    },
  ],
  checks: ['30분', '사내 교육 일정'],
};

const SALES_REQUEST =
  '고마워. 이번엔 아래 내용으로 3분기 매출 보고서 요약 3줄만 써줘. 매출 12억, 전 분기보다 8% 증가, 신규 고객 40곳.';

const SALES_REPLY: Step = {
  kind: 'assistant',
  tokens: 700,
  latency: 2.4,
  content: [
    {
      text: '3분기 매출 요약\n\n- 매출은 12억 원으로 전 분기 대비 8% 늘었습니다.\n- 신규 고객 40곳을 확보했습니다.\n- 신규 고객이 늘면서 매출도 함께 증가했습니다.',
    },
  ],
};

const TRIP_REQUEST =
  '그리고 12월에 제주도 가족여행 2박 3일 일정 짜줘. 아이가 둘이라 빡빡하지 않게.';

const TRIP_REPLY: Step = {
  kind: 'assistant',
  tokens: 1400,
  latency: 3.2,
  content: [
    {
      text: '제주도 2박 3일 가족여행\n\n1일차: 공항 도착, 숙소 체크인, 근처 해변 산책\n2일차: 오전 동물 체험 농장, 오후 숙소에서 휴식\n3일차: 오전 카페, 점심 먹고 공항으로',
    },
  ],
};

const ADD_HIRING_REQUEST = '회의 안건에 "신규 채용 계획"도 추가해서 다시 정리해줘.';

/** The reply to ADD_HIRING_REQUEST after every topic went into one chat. */
const BAD_FINAL_REPLY: Step = {
  kind: 'assistant',
  tokens: 1000,
  latency: 9.6,
  content: [
    { text: '월요일 주간회의 안건 (60분)\n\n1. ' },
    { text: '3분기 실적 공유: 매출 12억, 8% 증가', mark: 'mixed' },
    { text: ' (15분)\n2. 신규 채용 계획 (15분)\n3. 프로젝트 진행 상황 (15분)\n4. ' },
    { text: '연말 워크숍 제주도 일정 검토', mark: 'mixed' },
    { text: ' (10분)\n5. 기타 안건 (5분)' },
  ],
  issues: ['30분 → 60분', '사내 교육 일정 빠짐', '다른 주제가 섞임'],
};

export const splitByTopicBad: Scenario = {
  tabs: [{ id: 'all', title: '새 채팅' }],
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
      text: '메일 답장, 엑셀 수식 질문, 제주도 맛집 추천으로 대화가 30번 더 오갔습니다',
    },
    {
      kind: 'user',
      tokens: 100,
      text: ADD_HIRING_REQUEST,
    },
    BAD_FINAL_REPLY,
  ],
};

export const splitByTopicGood: Scenario = {
  tabs: [
    { id: 'meeting', title: '회의 안건' },
    { id: 'sales', title: '매출 보고서' },
    { id: 'trip', title: '제주 여행' },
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
      text: SALES_REQUEST.replace('고마워. 이번엔 ', ''),
    },
    {
      ...SALES_REPLY,
      tabId: 'sales',
    },
    {
      kind: 'user',
      tabId: 'trip',
      tokens: 150,
      text: TRIP_REQUEST.replace('그리고 ', ''),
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
      text: '제주도 맛집 추천으로 대화가 15번 더 오갔습니다',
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
          text: '월요일 주간회의 안건 (30분)\n\n1. 지난주 업무 공유 (5분)\n2. 사내 교육 일정 확정 (8분)\n3. 신규 채용 계획 (7분)\n4. 프로젝트 진행 상황 (7분)\n5. 기타 안건 (3분)',
        },
      ],
      checks: ['30분', '사내 교육 일정', '신규 채용 계획'],
    },
  ],
};

/** The first and the last meeting reply of splitByTopicBad, side by side without playback. */
export const splitByTopicBadSnapshot: Snapshot = {
  title: '새 채팅',
  steps: [
    { kind: 'user', tokens: 200, text: MEETING_REQUEST },
    MEETING_REPLY,
    {
      kind: 'skip',
      tokens: 0,
      text: '매출 요약과 제주도 여행 일정을 시킨 뒤 대화가 30번 더 오갔습니다',
    },
    { kind: 'user', tokens: 100, text: ADD_HIRING_REQUEST },
    BAD_FINAL_REPLY,
  ],
};

/** What the AI rereads before each meeting-related reply in splitByTopicBad. Tokens match its steps. */
export const splitByTopicReread: RereadDiagramData = {
  blocks: [
    { text: '회의', tokens: 200, main: true },
    { text: '응답', tokens: 900, main: true },
    { text: '매출', tokens: 150 },
    { text: '응답', tokens: 700 },
    { text: '여행', tokens: 150 },
    { text: '응답', tokens: 1400 },
    { text: '대화 30번', tokens: 22000, size: 2.4 },
    { text: '채용 추가', tokens: 100, main: true, size: 1.4 },
  ],
  rows: [
    { label: '첫 번째 응답', count: 1 },
    { label: '두 번째 응답', count: 3 },
    { label: '세 번째 응답', count: 5 },
    { label: '마지막 응답', count: 8 },
  ],
  legend: { main: '회의 안건', other: '다른 주제' },
};

/** The three pieces of work, all handed to one chat. Shown before the bad scenario. */
export const splitByTopicBadBrief: TaskBriefData = {
  chats: [
    {
      label: '채팅 1',
      task: ['회의 안건 정리하기', '매출 보고서 요약하기', '제주 여행 일정 짜기'],
    },
  ],
};

/** The same work, one piece per chat. Shown before the good scenario. */
export const splitByTopicGoodBrief: TaskBriefData = {
  chats: [
    { label: '채팅 1', task: '회의 안건 정리하기' },
    { label: '채팅 2', task: '매출 보고서 요약하기' },
    { label: '채팅 3', task: '제주 여행 일정 짜기' },
  ],
};
