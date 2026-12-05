import clsx from 'clsx';
import { formatTokens } from '../shared/format';
import style from './ChatHeader.module.scss';

interface ChatHeaderProps {
  title: string;
  usedTokens: number;
  contextLimit: number;
}

const gaugeLevel = (ratio: number) => {
  if (ratio >= 0.75) return style.danger;
  if (ratio >= 0.4) return style.warning;
  return style.safe;
};

/** Chat title and how much of the conversation the AI has to reread. */
export const ChatHeader = ({ title, usedTokens, contextLimit }: ChatHeaderProps) => {
  const ratio = Math.min(usedTokens / contextLimit, 1);

  return (
    <div className={style.header}>
      <span className={style.title}>{title}</span>
      <div className={style.gauge}>
        <span className={style.label}>대화 분량</span>
        <div
          className={style.track}
          role="meter"
          aria-label="이 채팅에 쌓인 대화 분량"
          aria-valuemin={0}
          aria-valuemax={contextLimit}
          aria-valuenow={usedTokens}
        >
          <div
            className={clsx(style.fill, gaugeLevel(ratio))}
            style={{ width: `${ratio * 100}%` }}
          />
        </div>
        <span className={style.value}>{formatTokens(usedTokens)} 토큰</span>
      </div>
    </div>
  );
};
