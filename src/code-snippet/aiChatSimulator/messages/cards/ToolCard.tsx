import clsx from 'clsx';
import { Wrench } from 'lucide-react';
import { translate } from '@docusaurus/Translate';
import { ShownStep } from '../../playback/usePlayback';
import { ToolStep } from '../../types';
import motion from '../../shared/motion.module.scss';
import card from './Card.module.scss';
import style from './ToolCard.module.scss';

interface ToolCardProps {
  step: ToolStep;
  approval?: ShownStep['approval'];
}

const choices = () =>
  [
    { value: 'allow', label: translate({ id: 'aiChatSimulator.tool.allow', message: '허락' }) },
    { value: 'deny', label: translate({ id: 'aiChatSimulator.tool.deny', message: '거절' }) },
  ] as const;

/** The AI using a connected tool. A call that changes something outside asks the reader first. */
export const ToolCard = ({ step, approval }: ToolCardProps) => {
  const waiting = approval?.waiting ?? false;

  return (
    <div className={clsx(card.card, waiting && style.waiting, motion.enter)}>
      <div className={card.title}>
        <Wrench size={14} />
        <span>
          {step.tool} · {step.action}
        </span>
      </div>
      {step.approval && (
        <div className={style.approval}>
          <span>{step.approval.question}</span>
          <span className={style.choices}>
            {choices().map(({ value, label }) => {
              // Only the scripted answer moves the scenario on; the other button is shown but inert.
              const scripted = value === step.approval?.answer;
              const pressable = waiting && scripted;
              return (
                <button
                  key={value}
                  type="button"
                  className={clsx(
                    pressable && [style.pressable, motion.attention],
                    !waiting && scripted && style.chosen,
                  )}
                  onClick={pressable ? approval?.onAnswer : undefined}
                  aria-disabled={!pressable}
                  aria-pressed={!waiting && scripted}
                >
                  {label}
                </button>
              );
            })}
          </span>
        </div>
      )}
      <div className={card.body}>
        {waiting
          ? translate({ id: 'aiChatSimulator.tool.waiting', message: '허락을 기다리는 중…' })
          : `→ ${step.result}`}
      </div>
    </div>
  );
};
