import clsx from 'clsx';
import { ArrowUp } from 'lucide-react';
import { ReaderAction } from '../playback/readerAction';
import { commandText } from '../playback/steps';
import { ChatTab } from '../types';
import motion from '../shared/motion.module.scss';
import style from './Composer.module.scss';

interface ComposerProps {
  action: ReaderAction | undefined;
  tabs: ChatTab[];
  onSend: () => void;
}

const hintFor = (action: ReaderAction | undefined, tabs: ChatTab[]) => {
  switch (action?.type) {
    case 'newChat':
      return '왼쪽의 "새 채팅"을 눌러 주세요';
    case 'approve':
      return '위의 허락 요청에 답해 주세요';
    case 'switch':
      return `왼쪽에서 "${tabs.find((tab) => tab.id === action.tabId)?.title}" 채팅을 눌러 주세요`;
    case 'done':
      return '끝까지 봤어요. 오른쪽 위 ↺ 버튼으로 처음부터 다시 볼 수 있어요';
    default:
      return '메시지를 입력하세요';
  }
};

/**
 * The message box. It already holds the scripted message, so the reader only presses send.
 * When the next move is elsewhere, it says where.
 */
export const Composer = ({ action, tabs, onSend }: ComposerProps) => {
  const canSend = action?.type === 'send';

  return (
    <div className={clsx(style.composer, canSend && style.ready)}>
      <span className={clsx(style.text, !canSend && style.hint)}>
        {canSend ? commandText(action.step) : hintFor(action, tabs)}
      </span>
      <button
        type="button"
        className={clsx(style.send, canSend && motion.attention)}
        onClick={onSend}
        disabled={!canSend}
        aria-label="보내기"
      >
        <ArrowUp size={16} />
      </button>
    </div>
  );
};
