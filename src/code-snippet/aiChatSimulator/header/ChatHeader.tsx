import clsx from 'clsx';
import { translate } from '@docusaurus/Translate';
import { Counter, Counters } from '../ui';
import { formatTokens } from '../shared/format';
import style from './ChatHeader.module.scss';

interface ChatHeaderProps {
  usedTokens: number;
  contextLimit: number;
  /** Share of the limit at which the app compacts on its own, drawn as a line on the gauge. */
  autoCompactAt?: number;
  /**
   * context names the gauge "컨텍스트", for a post that has explained the word. main names it
   * "메인 채팅의 컨텍스트", for a chat that hands work to subagents.
   */
  label?: 'context' | 'main';
  /** Tokens subagents read in their own contexts, counted next to the gauge. */
  subagentTokens?: number;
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
    <Counters>
      <Counter
        label={translate({
          id: 'aiChatSimulator.header.approvals.pressed',
          message: '내가 누른 승인',
        })}
        value={pressed}
      />
      <Counter
        label={translate({
          id: 'aiChatSimulator.header.approvals.unasked',
          message: 'AI가 승인 없이 한 일',
        })}
        value={unasked}
        counted={false}
      />
    </Counters>
  </div>
);

/** How many things the reader copied into the chat by hand. */
export const PasteHeader = ({ pasted }: { pasted: number }) => (
  <div className={style.header}>
    <Counter
      label={translate({ id: 'aiChatSimulator.header.pastes', message: '직접 붙여 넣은 횟수' })}
      value={pasted}
    />
  </div>
);

interface ProcedureHeaderProps {
  /** Messages in which the reader spelled out the steps of the work. */
  typed: number;
  /** Rows of the scenario's big file the AI read itself. */
  rows: number;
  /** What the file is called in the header, and the unit after the number. */
  load: { label: string; unit: string };
}

/** How often the reader typed the steps of the work, and how much of the big file the AI read. */
export const ProcedureHeader = ({ typed, rows, load }: ProcedureHeaderProps) => (
  <div className={style.header}>
    <Counters>
      <Counter
        label={translate({
          id: 'aiChatSimulator.header.procedure.typed',
          message: '순서를 적은 횟수',
        })}
        value={typed}
      />
      <Counter
        label={load.label}
        value={`${rows.toLocaleString('en-US')}${load.unit}`}
        counted={rows > 0}
      />
    </Counters>
  </div>
);

interface RulesHeaderProps {
  /** Messages in which the reader spelled out the rules. */
  typed: number;
  /** Messages in which the reader asked the AI to redo a reply that broke a rule. */
  corrected: number;
}

/** How often the reader typed the rules, and how often a reply had to be fixed for breaking one. */
export const RulesHeader = ({ typed, corrected }: RulesHeaderProps) => (
  <div className={style.header}>
    <Counters>
      <Counter
        label={translate({ id: 'aiChatSimulator.header.rules.typed', message: '규칙을 적은 횟수' })}
        value={typed}
      />
      <Counter
        label={translate({
          id: 'aiChatSimulator.header.rules.corrected',
          message: '고쳐 달라고 한 횟수',
        })}
        value={corrected}
      />
    </Counters>
  </div>
);

const gaugeLevel = (ratio: number) => {
  if (ratio >= 0.75) return style.danger;
  if (ratio >= 0.4) return style.warning;
  return style.safe;
};

const gaugeLabel = (label: ChatHeaderProps['label']) => {
  if (label === 'main')
    return translate({
      id: 'aiChatSimulator.header.gauge.mainLabel',
      message: '메인 채팅의 컨텍스트',
    });
  return label === 'context'
    ? translate({ id: 'aiChatSimulator.header.gauge.contextLabel', message: '컨텍스트' })
    : translate({ id: 'aiChatSimulator.header.gauge.label', message: '대화 분량' });
};

const gaugeAriaLabel = (label: ChatHeaderProps['label']) =>
  label === 'context' || label === 'main'
    ? translate({
        id: 'aiChatSimulator.header.gauge.contextAriaLabel',
        message: '이 채팅의 컨텍스트',
      })
    : translate({
        id: 'aiChatSimulator.header.gauge.ariaLabel',
        message: '이 채팅에 쌓인 대화 분량',
      });

/** How much of the conversation the AI has to reread in the chat on screen. */
export const ChatHeader = ({
  usedTokens,
  contextLimit,
  autoCompactAt,
  label,
  subagentTokens,
}: ChatHeaderProps) => {
  const ratio = Math.min(usedTokens / contextLimit, 1);
  const autoCompactLabel = translate({
    id: 'aiChatSimulator.header.gauge.autoCompact',
    message: '자동 compact',
  });

  return (
    <div className={clsx(style.header, autoCompactAt !== undefined && style.withLine)}>
      <div className={style.gauge}>
        <span className={style.label}>{gaugeLabel(label)}</span>
        <div className={style.trackWrap}>
          <div
            className={style.track}
            role="meter"
            aria-label={gaugeAriaLabel(label)}
            aria-valuemin={0}
            aria-valuemax={contextLimit}
            aria-valuenow={Math.min(usedTokens, contextLimit)}
          >
            <div
              className={clsx(style.fill, gaugeLevel(ratio))}
              style={{ width: `${ratio * 100}%` }}
            />
          </div>
          {autoCompactAt !== undefined && (
            <>
              <span
                className={style.line}
                style={{ left: `${autoCompactAt * 100}%` }}
                aria-hidden="true"
              />
              <span
                className={style.lineLabel}
                style={{ left: `${autoCompactAt * 100}%` }}
                aria-hidden="true"
              >
                {autoCompactLabel}
              </span>
            </>
          )}
        </div>
        <span className={style.value}>
          {translate(
            { id: 'aiChatSimulator.header.gauge.value', message: '{tokens} 토큰' },
            { tokens: formatTokens(usedTokens) },
          )}
        </span>
      </div>
      {subagentTokens !== undefined && (
        <Counters className={style.aside}>
          <Counter
            label={translate({
              id: 'aiChatSimulator.header.subagents.read',
              message: 'subagent가 따로 읽은 양',
            })}
            value={translate(
              { id: 'aiChatSimulator.header.gauge.value', message: '{tokens} 토큰' },
              { tokens: formatTokens(subagentTokens) },
            )}
            tone="good"
            counted={subagentTokens > 0}
          />
        </Counters>
      )}
    </div>
  );
};
