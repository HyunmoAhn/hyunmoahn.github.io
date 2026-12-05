import { Scenario, Step } from '../types';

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
  note: '처음에는 조건을 잘 지킨다. 30분 안에 맞췄고 사내 교육 일정도 넣었다. 이번에는 같은 채팅에서 다른 일을 시켜 보자.',
};

const SALES_REQUEST =
  '고마워. 이번엔 3분기 매출 보고서를 3줄로 요약해줘. 매출 12억, 전 분기보다 8% 증가, 신규 고객 40곳.';

const SALES_REPLY: Step = {
  kind: 'assistant',
  tokens: 700,
  latency: 2.4,
  content: [
    {
      text: '3분기 매출 요약\n\n- 매출 12억 원으로 전 분기 대비 8% 늘었습니다.\n- 신규 고객 40곳을 확보했습니다.\n- 신규 고객 증가가 매출 성장을 이끌었습니다.',
    },
  ],
  note: '주제가 회의에서 매출로 바뀌었지만 답은 여전히 괜찮다. 여행 계획도 같은 채팅에 이어서 시킨다.',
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

export const splitByTopicBad: Scenario = {
  tabs: [{ id: 'all', title: '새 채팅' }],
  contextLimit: 30000,
  intro:
    '채팅 하나에서 회의 안건, 매출 보고서, 여행 계획을 차례로 시킨다. 첫 메시지의 조건은 두 개다. 회의는 30분, 사내 교육 일정은 꼭 넣기. 보내기를 눌러 시작한다.',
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
      text: '메일 답장, 엑셀 수식 질문, 제주도 맛집 추천으로 대화가 30번 더 오갔다',
      note: '답이 조금씩 늦어지더니, 하루 종일 채팅 하나를 쓰자 대화 분량 게이지가 거의 찼다. 이제 처음의 회의 안건으로 돌아가 안건 하나만 추가해 달라고 한다.',
    },
    {
      kind: 'user',
      tokens: 100,
      text: ADD_HIRING_REQUEST,
    },
    {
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
      note: '처음 정한 30분을 잊었고, 꼭 넣으라던 사내 교육 일정이 빠졌다. 매출 보고서와 제주도 여행이 회의 안건에 섞여 들어왔다. 답도 훨씬 느려졌다.',
    },
  ],
};

export const splitByTopicGood: Scenario = {
  tabs: [
    { id: 'meeting', title: '회의 안건' },
    { id: 'sales', title: '매출 보고서' },
    { id: 'trip', title: '제주 여행' },
  ],
  contextLimit: 30000,
  intro: '같은 일을 이번에는 주제마다 채팅을 나눠서 시킨다. 보내기를 눌러 시작한다.',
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
      note: '여기까지는 앞과 같다. 이제 주제가 매출 보고서로 바뀐다. 이번에는 새 채팅을 연다.',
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
      note: '새 채팅은 회의 이야기를 모르고, 여기에는 매출 이야기만 쌓인다. 여행 계획도 새 채팅에서 시킨다.',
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
      text: '제주도 맛집 추천으로 대화가 15번 더 오갔다',
      note: '앞의 두 주제를 다시 읽지 않으니 답이 빠르고, 여행 이야기는 여행 채팅에만 쌓였다. 왼쪽 목록의 숫자를 보자. 이제 회의 안건 채팅으로 돌아가 같은 부탁을 한다.',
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
      note: '30분을 지키면서 신규 채용 계획을 넣었고, 사내 교육 일정도 그대로 있다. 다른 주제는 섞이지 않았다.',
    },
  ],
};
