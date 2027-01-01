import { AgentLoopData } from '../types';

/** The second post: what goes on inside the desktop app while it edits the notice in Figure 3. */
export const agentLoop: AgentLoopData = {
  lanes: {
    me: { name: '나' },
    app: { name: '데스크톱 앱', note: '파일을 읽고 고칩니다' },
    model: { name: 'AI 모델', note: '무엇을 할지 정합니다' },
  },
  steps: [
    { from: 'me', to: 'app', kind: 'ask', text: '행사안내.txt에서 날짜, 장소, 마감일을 고쳐 줘' },
    { from: 'app', to: 'model', kind: 'send', text: '요청을 전달' },
    { from: 'model', to: 'app', kind: 'request', text: "'행사안내.txt'를 읽어 줘" },
    { from: 'app', kind: 'file', text: '행사안내.txt 읽기' },
    { from: 'app', to: 'model', kind: 'send', text: '안내문 내용' },
    { from: 'model', to: 'app', kind: 'request', text: '이 3줄을 이렇게 바꿔 줘' },
    { from: 'app', to: 'me', kind: 'show', text: '이 파일을 고쳐도 될까요?' },
    { from: 'me', to: 'app', kind: 'ask', text: '승인' },
    { from: 'app', kind: 'file', text: '행사안내.txt 고치기' },
    { from: 'app', to: 'model', kind: 'send', text: '3줄 바꿈' },
    { from: 'model', to: 'app', kind: 'answer', text: '날짜, 장소, 마감일 세 곳을 고쳤습니다.' },
    { from: 'app', to: 'me', kind: 'show', text: '응답을 채팅에 보여 줌' },
  ],
  loop: { first: 2, last: 9, label: 'AI 모델이 더 시킬 일이 없을 때까지 반복' },
};
