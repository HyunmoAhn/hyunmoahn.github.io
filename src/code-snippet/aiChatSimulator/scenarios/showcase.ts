import { Scenario } from '../types';

/** Exercises every step kind. Used by the preview page only. */
export const showcase: Scenario = {
  tabs: [{ id: 'report', title: '주간 보고' }],
  contextLimit: 30000,
  intro: '도구, compact, 지침 파일 표현을 한 번에 확인하는 미리보기용 시나리오다.',
  steps: [
    {
      kind: 'instructions',
      tokens: 600,
      fileName: 'AGENTS.md',
      lines: ['보고서는 존댓말로 쓴다', '숫자는 억 단위로 반올림한다', '표는 3열을 넘기지 않는다'],
      note: '새 채팅이 시작될 때 지침 파일을 먼저 읽는다. 보내기를 눌러 일을 시킨다.',
    },
    {
      kind: 'user',
      tokens: 100,
      text: '이번 주 매출을 드라이브에서 찾아서 주간 보고 초안 써줘.',
    },
    {
      kind: 'tool',
      tokens: 2500,
      tool: 'Google Drive',
      action: "'12월 1주 매출.xlsx' 읽기",
      result: '매출 3.1억, 전주 대비 4% 증가',
    },
    {
      kind: 'tool',
      tokens: 300,
      tool: 'Google Drive',
      action: "'주간 보고' 폴더에 문서 만들기",
      result: "'12월 1주 주간 보고' 생성",
      approval: { question: '드라이브에 새 문서를 만들어도 될까요?', answer: 'allow' },
      note: '파일을 읽는 것은 바로 했지만, 드라이브에 문서를 만드는 일은 밖의 것을 바꾸므로 허락을 묻는다. 허락을 눌러 준다.',
    },
    {
      kind: 'assistant',
      tokens: 800,
      latency: 3.1,
      content: [
        { text: '주간 보고 초안을 만들었습니다. 매출은 3.1억으로 ' },
        { text: '목표 대비 102%', mark: 'guess' },
        { text: '입니다. 표는 ' },
        { text: '4열', mark: 'drift' },
        { text: '로 정리했습니다.' },
      ],
      checks: ['실제 매출 반영'],
      issues: ['목표치는 짐작', '표 3열 규칙 어김'],
    },
    {
      kind: 'skip',
      tokens: 20000,
      text: '보고서를 고치며 대화가 25번 더 오갔다',
      note: '도구로 파일을 읽고, 허락을 받아 문서를 만들었다. 짐작(노랑)과 지침 위반(보라) 표시도 보인다. 대화가 길어져 게이지가 찼으니 /compact를 보내 본다.',
    },
    {
      kind: 'compact',
      tokens: 1500,
      kept: ['12월 1주 주간 보고 작성 중', '매출 3.1억, 전주 대비 4% 증가'],
      lost: ['표는 3열을 넘기지 않는다 (대화 중에 다시 강조한 내용)'],
      note: 'compact 뒤에 게이지가 줄고, 요약에서 빠진 세부 내용은 취소선으로 보인다.',
    },
  ],
};
