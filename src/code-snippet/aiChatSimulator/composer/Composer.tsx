import clsx from 'clsx';
import { ArrowUp } from 'lucide-react';
import { translate } from '@docusaurus/Translate';
import { ReaderAction } from '../playback/readerAction';
import { commandText } from '../playback/steps';
import { ChatTab } from '../types';
import motion from '../shared/motion.module.scss';
import style from './Composer.module.scss';

interface ComposerProps {
  action: ReaderAction | undefined;
  tabs: ChatTab[];
  /** Permission mode, e.g. auto mode. */
  mode?: string;
  model?: string;
  onSend: () => void;
}

const hintFor = (action: ReaderAction | undefined, tabs: ChatTab[]) => {
  switch (action?.type) {
    case 'newChat':
      return translate({
        id: 'aiChatSimulator.composer.hint.newChat',
        message: '왼쪽의 "새 채팅"을 눌러 주세요',
      });
    case 'approve':
      return translate({
        id: 'aiChatSimulator.composer.hint.approve',
        message: '위의 허락 요청에 답해 주세요',
      });
    case 'switch':
      return translate(
        {
          id: 'aiChatSimulator.composer.hint.switch',
          message: '왼쪽에서 "{title}" 채팅을 눌러 주세요',
        },
        { title: tabs.find((tab) => tab.id === action.tabId)?.title ?? '' },
      );
    case 'done':
      return translate({
        id: 'aiChatSimulator.composer.hint.done',
        message: '끝까지 봤어요. 오른쪽 위 ↺ 버튼으로 처음부터 다시 볼 수 있어요',
      });
    default:
      return translate({
        id: 'aiChatSimulator.composer.placeholder',
        message: '메시지를 입력하세요',
      });
  }
};

/**
 * The message box. It already holds the scripted message, so the reader only presses send.
 * When the next move is elsewhere, it says where. Its height never changes: the text area keeps
 * three lines, and the toolbar keeps the mode and model slots even when they are empty.
 */
export const Composer = ({ action, tabs, mode, model, onSend }: ComposerProps) => {
  const canSend = action?.type === 'send';

  return (
    <div className={clsx(style.composer, canSend && style.ready)}>
      <div className={clsx(style.text, !canSend && style.hint)}>
        {canSend ? commandText(action.step) : hintFor(action, tabs)}
      </div>
      <div className={style.toolbar}>
        <div className={style.slot}>{mode && <span className={style.chip}>{mode}</span>}</div>
        <div className={clsx(style.slot, style.end)}>
          {model && <span className={style.chip}>{model}</span>}
        </div>
        <button
          type="button"
          className={clsx(style.send, canSend && motion.attention)}
          onClick={onSend}
          disabled={!canSend}
          aria-label={translate({ id: 'aiChatSimulator.composer.send', message: '보내기' })}
        >
          <ArrowUp size={16} />
        </button>
      </div>
    </div>
  );
};
