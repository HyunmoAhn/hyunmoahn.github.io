import clsx from 'clsx';
import { translate } from '@docusaurus/Translate';
import { formatTokens } from '../shared/format';
import style from './ChatHeader.module.scss';

interface ChatHeaderProps {
  usedTokens: number;
  contextLimit: number;
}

interface ApprovalHeaderProps {
  /** Approvals the reader pressed. */
  pressed: number;
  /** Actions that ran in auto mode without asking the reader. */
  unasked: number;
}

/** How many approvals the reader has pressed, and how many actions ran without one. */
export const ApprovalHeader = ({ pressed, unasked }: ApprovalHeaderProps) => (
  <div className={style.header}>
    <div className={style.counts}>
      <span>
        {translate({ id: 'aiChatSimulator.header.approvals.pressed', message: '내가 누른 승인' })}{' '}
        <strong className={clsx(pressed > 0 && style.counted)}>{pressed}</strong>
      </span>
      <span>
        {translate({
          id: 'aiChatSimulator.header.approvals.unasked',
          message: '묻지 않고 한 일',
        })}{' '}
        <strong>{unasked}</strong>
      </span>
    </div>
  </div>
);

/** How many things the reader copied into the chat by hand. */
export const PasteHeader = ({ pasted }: { pasted: number }) => (
  <div className={style.header}>
    <div className={style.counts}>
      <span>
        {translate({ id: 'aiChatSimulator.header.pastes', message: '직접 붙여 넣은 횟수' })}{' '}
        <strong className={clsx(pasted > 0 && style.counted)}>{pasted}</strong>
      </span>
    </div>
  </div>
);

const gaugeLevel = (ratio: number) => {
  if (ratio >= 0.75) return style.danger;
  if (ratio >= 0.4) return style.warning;
  return style.safe;
};

/** How much of the conversation the AI has to reread in the chat on screen. */
export const ChatHeader = ({ usedTokens, contextLimit }: ChatHeaderProps) => {
  const ratio = Math.min(usedTokens / contextLimit, 1);

  return (
    <div className={style.header}>
      <div className={style.gauge}>
        <span className={style.label}>
          {translate({ id: 'aiChatSimulator.header.gauge.label', message: '대화 분량' })}
        </span>
        <div
          className={style.track}
          role="meter"
          aria-label={translate({
            id: 'aiChatSimulator.header.gauge.ariaLabel',
            message: '이 채팅에 쌓인 대화 분량',
          })}
          aria-valuemin={0}
          aria-valuemax={contextLimit}
          aria-valuenow={usedTokens}
        >
          <div
            className={clsx(style.fill, gaugeLevel(ratio))}
            style={{ width: `${ratio * 100}%` }}
          />
        </div>
        <span className={style.value}>
          {translate(
            { id: 'aiChatSimulator.header.gauge.value', message: '{tokens} 토큰' },
            { tokens: formatTokens(usedTokens) },
          )}
        </span>
      </div>
    </div>
  );
};
