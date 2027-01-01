import { CodeBlock, FileContent, FileLine, Scenario, ToolStep, TransferFlowData } from '../types';

/**
 * The second post: the same work through a web chat and through a desktop app. In the web chat the
 * reader carries text between the chat and the file pane by hand; the desktop app reads, writes and
 * runs things itself. First a notice to edit, then meeting notes the desktop app reads and marks.
 */

const CONTEXT_LIMIT = 200000;

const NOTICE = '행사안내.txt';
/** The notice in three versions: as written, with the new date and place, with the new program. */
const noticeLines = (round: 0 | 1 | 2) => [
  '송년회 안내',
  '',
  '올해도 수고 많으셨습니다.',
  '한 해를 돌아보며 저녁을 함께해요.',
  '',
  round === 0 ? '일시: 12월 20일(금) 오후 6시' : '일시: 12월 27일(금) 오후 6시',
  round === 0 ? '장소: 1층 카페' : '장소: 2층 회의실',
  round === 2 ? '회비: 3만 원' : '회비: 2만 원',
  '',
  '순서',
  '6시 저녁 식사',
  '7시 올해의 팀 시상',
  round === 2 ? '8시 경품 추첨' : '8시 선물 교환 (2만 원 이하)',
  '',
  round === 0
    ? '참석 여부는 12월 13일까지 댓글로 남겨 주세요.'
    : '참석 여부는 12월 20일까지 댓글로 남겨 주세요.',
];

const noticeBefore: FileContent = { path: NOTICE, lines: noticeLines(0) };
const noticeRound1: FileContent = { path: NOTICE, lines: noticeLines(1) };
const noticeRound2: FileContent = { path: NOTICE, lines: noticeLines(2) };

/**
 * A reply that shows the title and the lines it changed, and folds the rest. The whole notice
 * would push the copy button above the chat's view. Copying still pastes the whole file.
 */
const changedOnly = (before: string[], after: string[]): CodeBlock['lines'] => {
  const lines: CodeBlock['lines'] = [];
  after.forEach((line, index) => {
    if (index === 0 || line !== before[index]) {
      lines.push(line);
      return;
    }
    const last = lines[lines.length - 1];
    if (typeof last === 'object' && 'skip' in last) last.skip++;
    else lines.push({ skip: 1 });
  });
  return lines;
};

const NOTICE_REQUEST =
  '송년회를 12월 27일로 일주일 미루고, 장소는 2층 회의실로 바꿔 줘. 참석 확인 마감도 일주일 미뤄 줘.';
const NOTICE_REQUEST_2 = '선물 교환은 경품 추첨으로 바꾸고, 회비는 3만 원으로 올려 줘.';

export const editDocWeb: Scenario = {
  surface: 'web',
  folder: '~/문서/송년회',
  files: [noticeBefore],
  tabs: [{ id: 'notice', title: '새 채팅' }],
  contextLimit: CONTEXT_LIMIT,
  steps: [
    { kind: 'copy', tokens: 0, from: { file: NOTICE } },
    { kind: 'paste', tokens: 0, into: 'chat' },
    {
      kind: 'user',
      tokens: 350,
      pasted: `${NOTICE} · ${noticeBefore.lines.length}줄`,
      text: `위 안내문에서 ${NOTICE_REQUEST}`,
    },
    {
      kind: 'assistant',
      tokens: 400,
      latency: 3.2,
      content: [
        { text: '날짜, 장소, 마감일 세 곳을 고쳤습니다. 아래 내용을 파일에 붙여 넣어 주세요.' },
      ],
      code: [{ file: NOTICE, lines: changedOnly(noticeLines(0), noticeLines(1)) }],
    },
    { kind: 'copy', tokens: 0, from: { block: NOTICE } },
    { kind: 'paste', tokens: 0, into: noticeRound1 },
    { kind: 'user', tokens: 100, text: NOTICE_REQUEST_2 },
    {
      kind: 'assistant',
      tokens: 400,
      latency: 2.9,
      content: [{ text: '순서와 회비를 고쳤습니다. 아래 내용을 파일에 다시 붙여 넣어 주세요.' }],
      code: [{ file: NOTICE, lines: changedOnly(noticeLines(1), noticeLines(2)) }],
    },
    { kind: 'copy', tokens: 0, from: { block: NOTICE } },
    { kind: 'paste', tokens: 0, into: noticeRound2 },
  ],
};

export const editDocWebFlow: TransferFlowData = {
  lanes: { file: `내 파일 (${NOTICE})`, chat: '웹 채팅' },
  steps: [
    { lane: 'file', text: '안내문 전체 복사' },
    { lane: 'chat', text: '채팅에 붙여넣기', paste: true },
    { lane: 'chat', text: '고칠 내용 요청' },
    { lane: 'chat', text: '고친 안내문을 채팅으로 응답', ai: true },
    { lane: 'chat', text: '응답 복사' },
    { lane: 'file', text: '파일에 붙여넣기', paste: true },
    { lane: 'chat', text: '두 번째 요청' },
    { lane: 'chat', text: '다시 고친 안내문을 채팅으로 응답', ai: true },
    { lane: 'chat', text: '응답 복사' },
    { lane: 'file', text: '파일에 붙여넣기', paste: true },
  ],
};

export const editDocDesktop: Scenario = {
  surface: 'desktop',
  folder: '~/문서/송년회',
  files: [noticeBefore],
  tabs: [{ id: 'notice', title: '송년회 안내 고치기' }],
  contextLimit: CONTEXT_LIMIT,
  steps: [
    { kind: 'user', tokens: 100, text: `${NOTICE}에서 ${NOTICE_REQUEST}` },
    {
      kind: 'tool',
      tokens: 350,
      tool: '파일',
      action: `'${NOTICE}' 읽기`,
      result: `${noticeBefore.lines.length}줄`,
    },
    {
      kind: 'tool',
      tokens: 200,
      tool: '파일',
      action: `'${NOTICE}' 고치기`,
      result: '3줄 바꿈',
      approval: { question: '이 파일을 고쳐도 될까요?', answer: 'allow' },
      edits: [noticeRound1],
    },
    {
      kind: 'assistant',
      tokens: 100,
      latency: 3.8,
      content: [{ text: '날짜, 장소, 마감일 세 곳을 고쳤습니다.' }],
    },
    { kind: 'user', tokens: 100, text: NOTICE_REQUEST_2 },
    {
      kind: 'tool',
      tokens: 200,
      tool: '파일',
      action: `'${NOTICE}' 고치기`,
      result: '2줄 바꿈',
      approval: { question: '이 파일을 고쳐도 될까요?', answer: 'allow' },
      edits: [noticeRound2],
    },
    {
      kind: 'assistant',
      tokens: 100,
      latency: 2.4,
      content: [{ text: '순서와 회비를 고쳤습니다. 파일 창에서 바뀐 줄을 확인해 보세요.' }],
    },
    { kind: 'check', tokens: 0, button: '확인', checks: ['바뀐 줄 5개'] },
  ],
};

export const editDocDesktopFlow: TransferFlowData = {
  lanes: { file: `내 파일 (${NOTICE})`, chat: '데스크톱 앱' },
  steps: [
    { lane: 'chat', text: '고칠 내용 요청' },
    { lane: 'file', text: '안내문 읽기', ai: true },
    { lane: 'chat', text: '안내문 고치기 승인' },
    { lane: 'file', text: '안내문 고치기', ai: true, edit: true },
    { lane: 'chat', text: '두 번째 요청' },
    { lane: 'chat', text: '승인' },
    { lane: 'file', text: '안내문 다시 고치기', ai: true, edit: true },
    { lane: 'file', text: '바뀐 줄 확인' },
  ],
};

/**
 * The second example, in the desktop app only: ten meeting notes the AI reads, a to-do list it
 * makes from them, and highlights it leaves in the notes it took each to-do from.
 */

const FOLDER = '회의록';
const TODO = '할 일.docx';

/** A to-do in a note: its number in the to-do list, and whether the meeting left it undated. */
interface NoteItem {
  text: string;
  todo: number;
  unset?: boolean;
}

interface Note {
  name: string;
  lines: (string | NoteItem)[];
}

const notes: Note[] = [
  {
    name: '11-09 주간회의',
    lines: [
      '11월 9일 주간회의',
      '참석: 민수, 서연, 지원',
      '',
      '- 앱 업데이트 배포 완료',
      '- 문의 메일이 지난주보다 20% 늘었음',
      '',
      '할 일',
      '- 서버 점검 일정 공유 (민수, 11/12까지)',
      { text: '신규 기능 요구사항 문서 쓰기 (지원, 12/4까지)', todo: 5 },
    ],
  },
  {
    name: '11-11 기획회의',
    lines: [
      '11월 11일 기획회의',
      '참석: 서연, 지원, 하늘',
      '',
      '- 내년 상반기 목표는 재방문율',
      '- 경쟁사 앱과 비교가 먼저 필요함',
      '',
      '할 일',
      { text: '경쟁사 앱 3개 써 보고 비교표 만들기 (지원, 12/3까지)', todo: 3 },
      '- 상반기 일정표 초안 (서연, 11/20까지)',
    ],
  },
  {
    name: '11-13 디자인 리뷰',
    lines: [
      '11월 13일 디자인 리뷰',
      '참석: 서연, 지원, 디자인팀',
      '',
      '- 가입 화면 시안 2안으로 결정',
      '- 버튼 문구는 다시 보기로 함',
      '',
      '할 일',
      '- 시안 수정 (디자인팀, 11/20까지)',
      { text: '바뀐 시안으로 사용성 테스트 준비 (지원)', todo: 8, unset: true },
    ],
  },
  {
    name: '11-16 주간회의',
    lines: [
      '11월 16일 주간회의',
      '참석: 민수, 서연',
      '',
      '- 서버 점검 11/14 완료',
      '- 문의 메일 답변 템플릿 정리 중',
      '',
      '할 일',
      '- 답변 템플릿 공유 (민수, 11/19까지)',
    ],
  },
  {
    name: '11-18 예산회의',
    lines: [
      '11월 18일 예산회의',
      '참석: 팀장, 민수, 지원',
      '',
      '- 내년 도구 예산은 올해와 같게',
      '- 협업 도구는 두 곳을 비교해서 고르기로 함',
      '',
      '할 일',
      { text: '협업 도구 견적 2곳 받기 (지원, 12/9까지)', todo: 4 },
    ],
  },
  {
    name: '11-20 고객사 미팅',
    lines: [
      '11월 20일 고객사 미팅',
      '참석: 고객사 2명, 팀장, 지원',
      '',
      '- 다음 달 계약 연장을 검토 중',
      '- 기능 추가 범위는 견적을 보고 정하기로 함',
      '',
      '할 일',
      { text: '견적서 보내기 (지원, 12/2까지)', todo: 2 },
      { text: '미팅 내용 정리해서 고객사에 공유 (지원)', todo: 7, unset: true },
    ],
  },
  {
    name: '11-23 주간회의',
    lines: [
      '11월 23일 주간회의',
      '참석: 민수, 서연, 지원',
      '',
      '- 고객사 미팅 결과 공유',
      '- 견적 준비 때문에 다른 일정을 조정함',
      '',
      '할 일',
      { text: '요구사항 문서 마감을 12/11로 미룸 (지원)', todo: 5 },
    ],
  },
  {
    name: '11-25 1:1 면담',
    lines: [
      '11월 25일 1:1 면담',
      '참석: 팀장, 지원',
      '',
      '- 올해 한 일 돌아보기',
      '- 내년에는 기획 비중을 늘리기로 함',
      '',
      '할 일',
      { text: '내년 목표 초안 쓰기 (지원, 12/15까지)', todo: 6 },
    ],
  },
  {
    name: '11-26 채용회의',
    lines: [
      '11월 26일 채용회의',
      '참석: 팀장, 민수',
      '',
      '- 1월에 개발자 1명 채용',
      '',
      '할 일',
      '- 채용 공고 올리기 (민수, 12/1까지)',
    ],
  },
  {
    name: '11-27 분기 회고',
    lines: [
      '11월 27일 분기 회고',
      '참석: 팀 전체',
      '',
      '- 잘한 점: 배포 주기를 지킴',
      '- 아쉬운 점: 문의 대응이 늦음',
      '',
      '할 일',
      { text: '회고 결과 정리해서 팀 위키에 올리기 (지원, 12/1까지)', todo: 1 },
    ],
  },
];

const notePath = (note: Note) => `${FOLDER}/${note.name}.docx`;

/** A note as the reader wrote it, or with the reader's to-dos highlighted and numbered. */
const noteFile = (note: Note, marked: boolean, added: string[] = []): FileContent => ({
  path: notePath(note),
  lines: [
    ...note.lines.map((line): FileLine => {
      if (typeof line === 'string') return line;
      if (!marked) return `- ${line.text}`;
      return [
        { text: '- ' },
        { text: line.text, mark: line.unset ? 'unset' : 'todo' },
        { text: line.unset ? `  [할 일 ${line.todo} · 마감 미정]` : `  [할 일 ${line.todo}]` },
      ];
    }),
    ...added,
  ],
});

const markedNotes = notes.filter((note) => note.lines.some((line) => typeof line !== 'string'));
const CLIENT = notes[5];

/** The to-do list, before and after the client moved the quote's deadline. */
const todoFile = (quoteMoved: boolean): FileContent => ({
  path: TODO,
  lines: [
    '내 할 일 (11월 회의록 10개 정리)',
    '',
    '1. [높음] 회고 결과를 팀 위키에 올리기 · 12/1(화) · 11/27 분기 회고',
    quoteMoved
      ? '2. [높음] 고객사에 견적서 보내기 · 12/1(화) · 11/20 고객사 미팅 (12/2에서 당김)'
      : '2. [높음] 고객사에 견적서 보내기 · 12/2(수) · 11/20 고객사 미팅',
    '3. [보통] 경쟁사 앱 3개 비교표 만들기 · 12/3(목) · 11/11 기획회의',
    '4. [보통] 협업 도구 견적 2곳 받기 · 12/9(수) · 11/18 예산회의',
    '5. [보통] 신규 기능 요구사항 문서 쓰기 · 12/11(금) · 11/9 주간회의 (11/23에 미룸)',
    '6. [낮음] 내년 목표 초안 쓰기 · 12/15(화) · 11/25 1:1 면담',
    '',
    '마감 미정 (다음 회의에서 정하기)',
    '7. [높음] 미팅 내용 정리해서 고객사에 공유 · 11/20 고객사 미팅',
    '8. [보통] 바뀐 시안으로 사용성 테스트 준비 · 11/13 디자인 리뷰',
  ],
});

/**
 * The highlighting, one note per tool call: the chat counts up and the pane moves from note to
 * note. The reader allows it once for all of them. The client meeting goes last, so the pane stops
 * on a note with both colors.
 */
const highlightOrder = [...markedNotes.filter((note) => note !== CLIENT), CLIENT];
const highlightSteps = highlightOrder.map((note, index): ToolStep => {
  const items = note.lines.filter((line): line is NoteItem => typeof line !== 'string');
  const unset = items.filter((item) => item.unset).length;
  return {
    kind: 'tool',
    tokens: 75,
    tool: '파일',
    action: `형광펜 ${index + 1}/${highlightOrder.length} · '${note.name}.docx'`,
    result: unset ? `${items.length}곳 표시, 마감 미정 ${unset}곳` : `${items.length}곳 표시`,
    ...(index === 0 && {
      approval: {
        question: `회의록 ${highlightOrder.length}개를 차례로 고쳐도 될까요?`,
        answer: 'allow',
      },
    }),
    edits: [noteFile(note, true)],
  };
});

const MEETING_REQUEST =
  "회의록 폴더에서 내 할 일만 뽑아서 '할 일.docx'로 정리해 줘. 마감이랑 우선순위도 붙이고, 회의록에도 내 할 일을 형광펜으로 표시해 줘. 회의록에는 내 이름이 '지원'으로 적혀 있어.";
const MEETING_REQUEST_2 = '고객사에서 견적서를 12월 1일까지 달래. 반영해 줘.';

export const sortMeetingNotes: Scenario = {
  surface: 'desktop',
  folder: '~/문서/업무',
  files: [...notes.map((note) => noteFile(note, false)), { path: TODO, lines: [], absent: true }],
  tabs: [{ id: 'notes', title: '회의록에서 할 일 모으기' }],
  contextLimit: CONTEXT_LIMIT,
  steps: [
    { kind: 'user', tokens: 150, text: MEETING_REQUEST },
    {
      kind: 'tool',
      tokens: 4000,
      tool: '파일',
      action: `'${FOLDER}' 폴더의 문서 ${notes.length}개 읽기`,
      result: `지원의 할 일 8개, 마감 없는 일 2개`,
    },
    {
      kind: 'tool',
      tokens: 400,
      tool: '파일',
      action: `'${TODO}' 만들기`,
      result: '할 일 8개, 마감순',
      approval: { question: '이 파일을 만들어도 될까요?', answer: 'allow' },
      edits: [todoFile(false)],
    },
    ...highlightSteps,
    {
      kind: 'assistant',
      tokens: 300,
      latency: 9.4,
      content: [
        {
          text: `회의록 ${notes.length}개 중 ${markedNotes.length}개에서 지원 님의 할 일 8개를 찾아 '${TODO}'에 마감순으로 정리했습니다. 마감이 일주일 이내이거나 고객사 관련 일은 우선순위를 높음으로 두었습니다. 요구사항 문서는 11/23 회의에서 마감이 12/11로 미뤄져서 바뀐 날짜로 반영했습니다.\n\n회의록에서는 해당 줄을 노란색으로 칠하고 할 일 번호를 붙였습니다. 마감이 없는 2개는 주황색으로 칠했으니, 마감이 정해지면 알려 주세요.`,
        },
      ],
      checks: ['할 일 8개 정리', `회의록 ${markedNotes.length}개 표시`],
    },
    { kind: 'user', tokens: 100, text: MEETING_REQUEST_2 },
    {
      kind: 'tool',
      tokens: 300,
      tool: '파일',
      action: `'${TODO}', '${CLIENT.name}.docx' 고치기`,
      result: '파일 2개, 3줄',
      approval: { question: '이 파일 2개를 고쳐도 될까요?', answer: 'allow' },
      edits: [
        noteFile(CLIENT, true, ['', '후속: 견적서 마감이 12/1(화)로 당겨짐 (11/27 고객사 요청)']),
        todoFile(true),
      ],
    },
    {
      kind: 'assistant',
      tokens: 100,
      latency: 3.6,
      content: [
        {
          text: '할 일 목록의 견적서 마감을 12/1(화)로 당기고, 고객사 미팅 회의록 끝에도 바뀐 일정을 적었습니다. 12/1 마감인 할 일이 두 개라 우선순위는 둘 다 높음으로 유지했습니다.',
        },
      ],
    },
  ],
};

export const sortMeetingNotesFlow: TransferFlowData = {
  lanes: { file: `내 파일 (회의록 ${notes.length}개, ${TODO})`, chat: '데스크톱 앱' },
  steps: [
    { lane: 'chat', text: '할 일 정리 요청' },
    { lane: 'file', text: `회의록 ${notes.length}개 읽고 내 할 일 8개 찾기`, ai: true },
    { lane: 'chat', text: '할 일 파일 만들기 승인' },
    { lane: 'file', text: `${TODO} 만들기`, ai: true, edit: true },
    { lane: 'chat', text: '회의록 고치기 승인' },
    {
      lane: 'file',
      text: `회의록 ${markedNotes.length}개에 형광펜과 번호 표시`,
      ai: true,
      edit: true,
    },
    { lane: 'chat', text: '견적서 마감 변경 요청' },
    { lane: 'chat', text: '승인' },
    { lane: 'file', text: '할 일 목록과 고객사 회의록 같이 고치기', ai: true, edit: true },
    { lane: 'file', text: '형광펜과 바뀐 줄 확인' },
  ],
};
