import { Scenario } from '../types';

/**
 * The series intro's demo. Shows what sets an AI agent apart from a chat: it reads and searches
 * through tools, and asks before it creates or sends anything. The reader also opens a second chat
 * and goes back and forth between the two. Nothing goes wrong here; that is left to the topic posts.
 */
export const intro: Scenario = {
  tabs: [
    { id: 'meeting', title: '회의 메모 정리' },
    { id: 'trip', title: '부산 출장' },
  ],
  contextLimit: 30000,
  mode: '매번 승인받기',
  model: '기본 모델',
  steps: [
    {
      tabId: 'meeting',
      kind: 'user',
      tokens: 100,
      text: '드라이브에 있는 오늘 회의 메모 정리해서 팀 공유 폴더에 올려줘.',
    },
    {
      tabId: 'meeting',
      kind: 'tool',
      tokens: 1800,
      tool: 'Google Drive',
      action: "'12월 5일 주간회의 메모' 읽기",
      result: '2페이지, 참석자 5명, 안건 3개',
    },
    {
      tabId: 'meeting',
      kind: 'assistant',
      tokens: 600,
      latency: 2.6,
      content: [
        {
          text: '12월 5일 주간회의 정리\n\n- 사내 교육은 12월 18일로 확정\n- 신규 채용 공고는 1월에 등록 예정\n- 다음 회의 전까지 각자 연말 일정 공유\n\n팀 공유 폴더에 올리겠습니다.',
        },
      ],
    },
    {
      tabId: 'meeting',
      kind: 'tool',
      tokens: 200,
      tool: 'Google Drive',
      action: "'팀 공유' 폴더에 문서 만들기",
      result: "'12월 5일 주간회의 정리' 생성",
      approval: { question: '팀 공유 폴더에 새 문서를 만들어도 될까요?', answer: 'allow' },
    },
    {
      tabId: 'meeting',
      kind: 'assistant',
      tokens: 100,
      latency: 1.2,
      content: [{ text: "팀 공유 폴더에 '12월 5일 주간회의 정리'를 올렸습니다." }],
    },
    {
      tabId: 'trip',
      kind: 'user',
      tokens: 120,
      text: '다음 주 화요일부터 1박 2일 부산 출장 일정 캘린더에 넣어줘. 화요일 오전 10시에 거래처 미팅이 있어.',
    },
    {
      tabId: 'trip',
      kind: 'tool',
      tokens: 400,
      tool: 'Google Calendar',
      action: '12월 8일~9일 일정 확인',
      result: '겹치는 일정 없음',
    },
    {
      tabId: 'trip',
      kind: 'tool',
      tokens: 200,
      tool: 'Google Calendar',
      action: "'부산 출장' 등 일정 2개 등록하기",
      result: '12월 8일(화)~9일(수) 출장, 8일 10시 미팅 일정 등록',
      approval: { question: '캘린더에 새 일정 2개를 등록해도 될까요?', answer: 'allow' },
    },
    {
      tabId: 'trip',
      kind: 'assistant',
      tokens: 150,
      latency: 1.5,
      content: [
        {
          text: "12월 8일(화)부터 9일(수)까지 '부산 출장' 일정을 등록했습니다. 8일 오전 10시 거래처 미팅도 별도 일정으로 추가했습니다.",
        },
      ],
    },
    {
      tabId: 'meeting',
      kind: 'user',
      tokens: 80,
      text: '참석자들한테 정리본 링크 메일로 보내줘.',
    },
    {
      tabId: 'meeting',
      kind: 'tool',
      tokens: 300,
      tool: 'Gmail',
      action: '참석자 5명에게 메일 보내기',
      result: '메일 5통 보냄',
      approval: { question: '참석자 5명에게 메일을 보내도 될까요?', answer: 'allow' },
    },
    {
      tabId: 'meeting',
      kind: 'assistant',
      tokens: 100,
      latency: 1.3,
      content: [{ text: "참석자 5명에게 '12월 5일 주간회의 정리' 링크를 메일로 보냈습니다." }],
    },
    {
      tabId: 'trip',
      kind: 'user',
      tokens: 80,
      text: '화요일 아침에 서울역에서 출발하는 KTX도 찾아줘. 10시 미팅에 늦지 않게.',
    },
    {
      tabId: 'trip',
      kind: 'tool',
      tokens: 1200,
      tool: '웹 검색',
      action: "'12월 8일 서울역 부산 KTX 오전' 검색",
      result: '오전 열차 6편',
    },
    {
      tabId: 'trip',
      kind: 'assistant',
      tokens: 400,
      latency: 2.2,
      content: [
        {
          text: '10시 미팅 시간에 맞추려면 아래 두 편이 적당합니다.\n\n- 06:00 서울역 출발, 08:40 부산역 도착\n- 06:30 서울역 출발, 09:10 부산역 도착\n\n부산역에서 미팅 장소까지 이동하는 시간을 고려하면 06:00 열차가 여유 있습니다.',
        },
      ],
    },
  ],
};
