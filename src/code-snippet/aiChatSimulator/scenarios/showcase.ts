import { Scenario } from '../types';

/** Exercises every step kind. Used by the preview page only. */
export const showcase: Scenario = {
  tabs: [{ id: 'report', title: '주간 보고' }],
  contextLimit: 30000,
  mode: '매번 승인받기',
  model: '기본 모델',
  steps: [
    {
      kind: 'instructions',
      tokens: 600,
      fileName: 'AGENTS.md',
      lines: ['보고서는 존댓말로 쓴다', '숫자는 억 단위로 반올림한다', '표는 3열을 넘기지 않는다'],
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
      text: '보고서를 고치며 대화가 25번 더 오갔습니다',
    },
    { kind: 'compact', tokens: 0 },
    {
      kind: 'summary',
      by: 'me',
      tokens: 1500,
      kept: ['12월 1주 주간 보고 작성 중', '매출 3.1억, 전주 대비 4% 증가'],
      lost: ['표는 3열을 넘기지 않는다 (대화 중에 다시 강조한 내용)'],
    },
  ],
};
