import { AgentLoopData, LoopCompareData, Page, PageState, Scenario } from '../types';

/**
 * The fifth post: asking for a small web page with and without a way for the AI to check it. Without
 * one the AI says it is done and the reader finds the bugs by pressing the page; with a browser
 * connected and a request to check, the AI presses the page itself and fixes what it finds.
 */

const CONTEXT_LIMIT = 30000;
const MODE = '자동 모드';
const MODEL = '기본 모델';
const TABS = [{ id: 'vote', title: '참석 투표 페이지' }];
const FILE = '참석투표.html';

const PAGE: Page = {
  title: FILE,
  heading: '송년회 참석 투표',
  buttons: [
    { id: 'yes', label: '참석' },
    { id: 'no', label: '불참' },
  ],
  unit: '명',
  empty: '아직 만든 페이지가 없습니다',
};

const REQUEST =
  '송년회 참석 투표 페이지를 만들어 줘. 참석, 불참 버튼이 있고 누르면 그쪽 숫자가 올라가게 해 줘.';
const CHECK_REQUEST = '다 만들면 브라우저에서 직접 눌러 보고 되는지 확인해 줘.';

/** The page as it opens: nobody has pressed anything. */
const fresh: PageState = { counts: { yes: 0, no: 0 } };

const press = (
  by: 'me' | 'ai',
  button: 'yes' | 'no',
  yes: number,
  no: number,
  tone: 'good' | 'bad',
  text: string,
): PageState => ({ counts: { yes, no }, pressed: { button, by }, note: { text, tone } });

/** Bug 1: pressing 참석 changes nothing. */
const stuck = (by: 'me' | 'ai') => press(by, 'yes', 0, 0, 'bad', '눌러도 0명 그대로');
/** Bug 2, which shows only once bug 1 is fixed: 불참 adds to 참석. */
const crossed = (by: 'me' | 'ai') => press(by, 'no', 2, 0, 'bad', '불참인데 참석이 오름');

const writeFile = { kind: 'tool', tokens: 900, tool: '파일', page: fresh } as const;

export const harnessBefore: Scenario = {
  tabs: TABS,
  contextLimit: CONTEXT_LIMIT,
  page: PAGE,
  mode: MODE,
  model: MODEL,
  steps: [
    { kind: 'user', tokens: 90, text: REQUEST },
    { ...writeFile, action: `'${FILE}' 만들기`, result: '파일 1개 만듦' },
    {
      kind: 'assistant',
      tokens: 120,
      latency: 2.2,
      content: [{ text: `완성했습니다. ${FILE}을 열어서 버튼을 누르면 숫자가 올라갑니다.` }],
    },
    { kind: 'press', tokens: 0, button: 'yes', page: stuck('me') },
    { kind: 'user', tokens: 50, reports: true, text: '참석을 눌러도 숫자가 안 올라가.' },
    { ...writeFile, tokens: 400, action: `'${FILE}' 고치기`, result: '4줄 바꿈' },
    {
      kind: 'assistant',
      tokens: 90,
      latency: 1.6,
      content: [{ text: '고쳤습니다. 이제 누르면 숫자가 올라갑니다.' }],
    },
    { kind: 'press', tokens: 0, button: 'yes', page: press('me', 'yes', 1, 0, 'good', '참석 1명') },
    { kind: 'press', tokens: 0, button: 'no', page: crossed('me') },
    { kind: 'user', tokens: 50, reports: true, text: '불참을 눌렀는데 참석 숫자가 올라가.' },
    { ...writeFile, tokens: 400, action: `'${FILE}' 고치기`, result: '2줄 바꿈' },
    {
      kind: 'assistant',
      tokens: 90,
      latency: 1.6,
      content: [{ text: '고쳤습니다. 이제 불참을 누르면 불참 숫자가 올라갑니다.' }],
    },
    { kind: 'press', tokens: 0, button: 'yes', page: press('me', 'yes', 1, 0, 'good', '참석 1명') },
    { kind: 'press', tokens: 0, button: 'no', page: press('me', 'no', 1, 1, 'good', '불참 1명') },
    {
      kind: 'press',
      tokens: 0,
      button: 'yes',
      page: press('me', 'yes', 2, 1, 'good', '참석 2명 · 정상 동작'),
    },
  ],
};

const browser = { kind: 'tool', tokens: 300, tool: 'Chrome' } as const;

export const harnessAfter: Scenario = {
  tabs: TABS,
  contextLimit: CONTEXT_LIMIT,
  page: PAGE,
  mode: MODE,
  model: MODEL,
  steps: [
    {
      kind: 'connect',
      tokens: 0,
      service: 'Chrome',
      grants: ['웹 페이지 열고 읽기', '버튼 누르고 글자 입력하기'],
    },
    { kind: 'user', tokens: 130, text: `${REQUEST} ${CHECK_REQUEST}` },
    { ...writeFile, action: `'${FILE}' 만들기`, result: '파일 1개 만듦' },
    { ...browser, action: `'${FILE}' 열기`, result: '참석 0명, 불참 0명', page: fresh },
    { ...browser, action: "'참석' 누르기", result: '참석 0명, 불참 0명', page: stuck('ai') },
    { ...writeFile, tokens: 400, action: `'${FILE}' 고치기`, result: '4줄 바꿈' },
    {
      ...browser,
      action: "'참석' 누르기",
      result: '참석 1명, 불참 0명',
      page: press('ai', 'yes', 1, 0, 'good', '참석 1명'),
    },
    { ...browser, action: "'불참' 누르기", result: '참석 2명, 불참 0명', page: crossed('ai') },
    { ...writeFile, tokens: 400, action: `'${FILE}' 고치기`, result: '2줄 바꿈' },
    {
      ...browser,
      action: "'참석' 누르기",
      result: '참석 1명, 불참 0명',
      page: press('ai', 'yes', 1, 0, 'good', '참석 1명'),
    },
    {
      ...browser,
      action: "'불참' 누르기",
      result: '참석 1명, 불참 1명',
      page: press('ai', 'no', 1, 1, 'good', '불참 1명'),
    },
    {
      ...browser,
      action: "'참석' 누르기",
      result: '참석 2명, 불참 1명',
      page: press('ai', 'yes', 2, 1, 'good', '참석 2명 · 정상 동작'),
    },
    {
      kind: 'assistant',
      tokens: 260,
      latency: 2.4,
      page: fresh,
      content: [
        {
          text: '완성했습니다. 브라우저에서 직접 눌러 보고 확인했습니다.\n\n- 참석을 누르면 참석 숫자가 1명 올라갑니다.\n- 불참을 누르면 불참 숫자가 1명 올라갑니다.\n\n확인하는 과정에서 참석을 눌러도 숫자가 그대로이던 문제와, 불참을 눌렀을 때 참석 숫자가 올라가던 문제를 찾아 고쳤습니다.',
        },
      ],
      checks: ['직접 눌러서 확인함', '문제 2건을 찾아 고침'],
    },
    { kind: 'press', tokens: 0, button: 'yes', page: press('me', 'yes', 1, 0, 'good', '참석 1명') },
    { kind: 'press', tokens: 0, button: 'no', page: press('me', 'no', 1, 1, 'good', '불참 1명') },
  ],
};

/** The two scenarios above as one picture: who the repeating part goes through. */
export const harnessCompare: LoopCompareData = {
  legend: { me: '나', ai: 'AI' },
  sides: [
    {
      title: 'AI가 확인할 방법이 없을 때',
      tone: 'bad',
      verdict: '내가 일일이 확인함',
      note: '되풀이할 때마다 내가 확인합니다',
      before: [{ who: 'me', text: '만들어 달라고 요청' }],
      loop: {
        label: '내가 직접 확인해야 합니다',
        steps: [
          { who: 'ai', text: '코드를 씀' },
          { who: 'ai', text: '"완성했습니다" (짐작)' },
          { who: 'me', text: '열어서 눌러 봄' },
          { who: 'result', tone: 'bad', text: '동작하지 않음' },
          { who: 'me', text: '어디가 안 되는지 알려 줌' },
        ],
      },
      after: [{ who: 'result', tone: 'good', text: '정상 동작 (내가 확인)' }],
      counts: [
        { label: '내가 눌러 본 횟수', value: 6 },
        { label: '안 된다고 알려 준 횟수', value: 2 },
      ],
    },
    {
      title: 'AI가 확인할 방법이 있을 때',
      tone: 'good',
      verdict: 'AI가 스스로 확인함',
      note: 'AI가 확인하고 고치기를 되풀이합니다',
      before: [{ who: 'me', text: '브라우저를 연결하고, 만든 뒤 확인까지 요청' }],
      loop: {
        label: 'AI가 직접 확인합니다',
        steps: [
          { who: 'ai', text: '코드를 씀' },
          { who: 'ai', text: '브라우저에서 열어서 눌러 봄' },
          { who: 'result', tone: 'bad', text: '동작하지 않음' },
          { who: 'ai', text: '결과를 읽고 고침' },
        ],
      },
      after: [
        { who: 'ai', text: '"눌러서 확인했습니다" (직접 확인한 결과)' },
        { who: 'me', text: '마지막에 한 번 눌러 봄' },
        { who: 'result', tone: 'good', text: '정상 동작' },
      ],
      counts: [
        { label: '내가 눌러 본 횟수', value: 2 },
        { label: '안 된다고 알려 준 횟수', value: 0 },
      ],
    },
  ],
};

/** What goes on inside the app during one round of harnessAfter: make, press, read the result. */
export const harnessLoop: AgentLoopData = {
  lanes: {
    me: { name: '나' },
    app: { name: '앱', note: '도구를 대신 실행합니다' },
    model: { name: 'AI', note: '쓸 도구를 고릅니다' },
    service: { name: '브라우저', note: '만든 페이지를 엽니다' },
  },
  steps: [
    { from: 'me', to: 'app', kind: 'ask', text: '투표 페이지를 만들고 직접 확인해 줘' },
    { from: 'app', to: 'model', kind: 'send', text: '요청과 쓸 수 있는 도구 목록' },
    { from: 'model', to: 'app', kind: 'request', text: '이 내용으로 파일을 만들어 줘' },
    { from: 'app', kind: 'file', text: `${FILE} 만들기` },
    { from: 'model', to: 'app', kind: 'request', text: "브라우저에서 '참석'을 눌러 줘" },
    { from: 'app', to: 'service', kind: 'call', text: "페이지를 열고 '참석'을 누름" },
    { from: 'service', to: 'app', kind: 'result', text: '참석 0명 그대로' },
    { from: 'app', to: 'model', kind: 'send', text: '눌러도 숫자가 그대로임' },
    { from: 'model', to: 'app', kind: 'request', text: '파일의 이 부분을 이렇게 고쳐 줘' },
    { from: 'app', kind: 'file', text: `${FILE} 고치기` },
    { from: 'model', to: 'app', kind: 'request', text: "브라우저에서 '참석'을 다시 눌러 줘" },
    { from: 'app', to: 'service', kind: 'call', text: "'참석'을 다시 누름" },
    { from: 'service', to: 'app', kind: 'result', text: '참석 1명' },
    { from: 'app', to: 'model', kind: 'send', text: '숫자가 1명으로 오름' },
    { from: 'model', to: 'app', kind: 'answer', text: '눌러서 확인했습니다.' },
    { from: 'app', to: 'me', kind: 'show', text: '응답을 채팅에 보여 줌' },
  ],
  loop: { first: 2, last: 13, label: '제대로 동작할 때까지 반복' },
};
