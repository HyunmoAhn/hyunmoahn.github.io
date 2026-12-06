import clsx from 'clsx';
import { Plug } from 'lucide-react';
import { translate } from '@docusaurus/Translate';
import { ShownStep } from '../../playback/usePlayback';
import { ConnectStep } from '../../types';
import motion from '../../shared/motion.module.scss';
import card from './Card.module.scss';
import tool from './ToolCard.module.scss';

interface ConnectCardProps {
  step: ConnectStep;
  approval?: ShownStep['approval'];
}

/**
 * A service asking to be connected: the account the reader signs in with and what the AI may do
 * there. It waits until the reader allows it, like the consent screen of a real connection.
 */
export const ConnectCard = ({ step, approval }: ConnectCardProps) => {
  const waiting = approval?.waiting ?? false;
  const pressable = waiting && (approval?.canAnswer ?? false);

  return (
    <div className={clsx(card.card, waiting && tool.waiting, motion.enter)}>
      <div className={card.title}>
        <Plug size={14} />
        <span>
          {translate(
            { id: 'aiChatSimulator.connect.title', message: '{service} 연결' },
            { service: step.service },
          )}
        </span>
      </div>
      <div className={card.body}>
        {translate(
          { id: 'aiChatSimulator.connect.account', message: '{account} 계정으로 로그인' },
          { account: step.account },
        )}
      </div>
      <ul className={card.list}>
        {step.grants.map((grant) => (
          <li key={grant}>{grant}</li>
        ))}
      </ul>
      <div className={tool.approval}>
        <span>
          {waiting
            ? translate({
                id: 'aiChatSimulator.connect.question',
                message: 'AI가 이 일을 하도록 허용할까요?',
              })
            : translate({ id: 'aiChatSimulator.connect.done', message: '연결했습니다' })}
        </span>
        <span className={tool.choices}>
          <button
            type="button"
            className={clsx(
              pressable && [tool.pressable, motion.attention],
              !waiting && tool.chosen,
            )}
            onClick={pressable ? approval?.onAnswer : undefined}
            aria-disabled={!pressable}
            aria-pressed={!waiting}
          >
            {translate({ id: 'aiChatSimulator.connect.allow', message: '허용' })}
          </button>
        </span>
      </div>
    </div>
  );
};
