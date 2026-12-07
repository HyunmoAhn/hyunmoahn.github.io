import clsx from 'clsx';
import { ArrowUp, ClipboardPaste, Folder, Paperclip, Plug } from 'lucide-react';
import { translate } from '@docusaurus/Translate';
import { ReaderAction } from '../playback/readerAction';
import { commandText, pastedItems } from '../playback/steps';
import { ChatTab } from '../types';
import motion from '../shared/motion.module.scss';
import style from './Composer.module.scss';

interface ComposerProps {
  action: ReaderAction | undefined;
  tabs: ChatTab[];
  /** Permission mode, e.g. auto mode. The reader presses it when the next step switches it. */
  mode?: string;
  model?: string;
  /** A web chat shows an attach button; a desktop app shows the folder it works in. */
  surface?: 'desktop' | 'web';
  folder?: string;
  /**
   * Outside services the reader has connected. Set, even when empty, for scenarios where the reader
   * connects one: the toolbar then shows the connect button.
   */
  connected?: string[];
  /** Sends, and also pastes into the message or switches the mode when that is the next step. */
  onSend: () => void;
}

const hintFor = (action: ReaderAction | undefined, tabs: ChatTab[], mode?: string) => {
  switch (action?.type) {
    case 'newChat':
      return translate({
        id: 'aiChatSimulator.composer.hint.newChat',
        message: '왼쪽의 "새 채팅"을 눌러 주세요',
      });
    case 'approve':
      return action.consent
        ? translate({
            id: 'aiChatSimulator.composer.hint.consent',
            message: '위의 연결 요청에서 "허용"을 눌러 주세요',
          })
        : translate({
            id: 'aiChatSimulator.composer.hint.approve',
            message: '위의 승인 요청에 답해 주세요',
          });
    case 'connect':
      return translate(
        {
          id: 'aiChatSimulator.composer.hint.connect',
          message: '아래의 "도구 연결" 버튼을 눌러 {service}을 연결해 주세요',
        },
        { service: action.step.service },
      );
    case 'switch': {
      const title = tabs.find((tab) => tab.id === action.tabId)?.title ?? '';
      return action.look
        ? translate(
            {
              id: 'aiChatSimulator.composer.hint.look',
              message: '왼쪽에서 "{title}" 채팅을 눌러 결과를 확인해 주세요',
            },
            { title },
          )
        : translate(
            {
              id: 'aiChatSimulator.composer.hint.switch',
              message: '왼쪽에서 "{title}" 채팅을 눌러 주세요',
            },
            { title },
          );
    }
    case 'copy':
      return 'file' in action.step.from
        ? translate({
            id: 'aiChatSimulator.composer.hint.copyFile',
            message: '파일 창에서 "전체 복사"를 눌러 주세요',
          })
        : translate(
            {
              id: 'aiChatSimulator.composer.hint.copyBlock',
              message: '답의 {file} 코드에서 "복사"를 눌러 주세요',
            },
            { file: action.step.from.block },
          );
    case 'copyMail':
      return translate(
        {
          id: 'aiChatSimulator.composer.hint.copyMail',
          message: '오른쪽 메일 앱에서 빛나는 "복사"를 눌러 주세요 ({pasted}/{total})',
        },
        { pasted: action.pasted.length, total: action.total },
      );
    case 'paste':
      return translate({
        id: 'aiChatSimulator.composer.hint.pasteFile',
        message: '파일 창에서 "붙여넣기"를 눌러 주세요',
      });
    case 'check':
      return translate(
        {
          id: 'aiChatSimulator.composer.hint.check',
          message: '파일 창에서 "{button}" 버튼을 눌러 주세요',
        },
        { button: action.step.button },
      );
    case 'press':
      return translate({
        id: 'aiChatSimulator.composer.hint.press',
        message: '오른쪽 페이지에서 빛나는 버튼을 눌러 주세요',
      });
    case 'mode':
      return translate(
        {
          id: 'aiChatSimulator.composer.hint.mode',
          message: '아래의 "{from}" 버튼을 눌러 "{to}"로 바꿔 주세요',
        },
        { from: mode ?? '', to: action.step.label },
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

const connectLabel = () =>
  translate({ id: 'aiChatSimulator.composer.connect', message: '도구 연결' });

/**
 * The message box. It already holds the scripted message, so the reader only presses send.
 * When the next move is elsewhere, it says where. Its height never changes: the text area keeps
 * three lines, and the toolbar keeps the mode and model slots even when they are empty.
 */
export const Composer = ({
  action,
  tabs,
  mode,
  model,
  surface,
  folder,
  connected,
  onSend,
}: ComposerProps) => {
  const canSend = action?.type === 'send';
  const canPaste =
    (action?.type === 'paste' && action.step.into === 'chat') || action?.type === 'pasteMail';
  // Mails already carried into the message while the reader is still bringing the rest.
  const carried = action?.type === 'copyMail' || action?.type === 'pasteMail' ? action.pasted : [];
  const canSwitchMode = action?.type === 'mode';
  const canConnect = action?.type === 'connect';
  const pasted = canSend ? pastedItems(action.step) : [];
  const thought = canSend && action.step.kind === 'user' ? action.step.thought : undefined;

  const text = () => {
    const chips = carried.map((item) => (
      <span key={item} className={style.pasted}>
        <ClipboardPaste size={12} />
        {item}
      </span>
    ));
    if (canPaste) {
      return (
        // The button comes first: the box shows three lines, and the chips would push it out of view.
        <>
          <button type="button" className={clsx(style.paste, motion.attention)} onClick={onSend}>
            <ClipboardPaste size={14} />
            {translate({ id: 'aiChatSimulator.composer.paste', message: '복사한 내용 붙여넣기' })}
          </button>
          {chips}
        </>
      );
    }
    if (!canSend) {
      return (
        <>
          {hintFor(action, tabs, mode)}
          {chips}
        </>
      );
    }
    return (
      <>
        {thought && <span className={style.thought}>{thought}</span>}
        {pasted.map((item) => (
          <span key={item} className={style.pasted}>
            <ClipboardPaste size={12} />
            {item}
          </span>
        ))}
        {commandText(action.step)}
      </>
    );
  };

  return (
    <div className={clsx(style.composer, (canSend || canPaste) && style.ready)}>
      <div className={clsx(style.text, !canSend && !canPaste && style.hint)}>{text()}</div>
      <div className={style.toolbar}>
        <div className={style.slot}>
          {surface === 'web' && (
            <span
              className={style.attach}
              title={translate({ id: 'aiChatSimulator.composer.attach', message: '파일 첨부' })}
            >
              <Paperclip size={15} aria-hidden="true" />
            </span>
          )}
          {surface !== 'web' && folder && (
            <span className={clsx(style.chip, style.folder)}>
              <Folder size={12} aria-hidden="true" />
              {folder}
            </span>
          )}
          {connected &&
            (canConnect ? (
              <button
                type="button"
                className={clsx(style.chip, style.folder, style.modeSwitch, motion.attention)}
                onClick={onSend}
              >
                <Plug size={12} aria-hidden="true" />
                {connectLabel()}
              </button>
            ) : (
              <span className={clsx(style.chip, style.folder)}>
                <Plug size={12} aria-hidden="true" />
                {connected.length > 0 ? connected.join(', ') : connectLabel()}
              </span>
            ))}
          {mode &&
            (canSwitchMode ? (
              <button
                type="button"
                className={clsx(style.chip, style.modeSwitch, motion.attention)}
                onClick={onSend}
              >
                {mode}
              </button>
            ) : (
              <span className={style.chip}>{mode}</span>
            ))}
        </div>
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
