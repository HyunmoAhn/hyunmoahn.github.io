import clsx from 'clsx';
import { ShieldCheck, ShieldX, Wrench } from 'lucide-react';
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

const autoLabel = (auto: NonNullable<ToolStep['auto']>) => {
  switch (auto) {
    case 'unchecked':
      return translate({
        id: 'aiChatSimulator.tool.auto.unchecked',
        message: '허락 건너뛰기 · 확인 없이 실행',
      });
    case 'free':
      return translate({
        id: 'aiChatSimulator.tool.auto.free',
        message: '작업 폴더 안의 일 · 묻지 않고 실행',
      });
    case 'allowed':
      return translate({
        id: 'aiChatSimulator.tool.auto.allowed',
        message: '자동 모드가 확인하고 실행',
      });
    case 'blocked':
      return translate({ id: 'aiChatSimulator.tool.auto.blocked', message: '자동 모드가 막음' });
  }
};

/**
 * The AI using a connected tool. A call that changes something outside asks the reader first, or in
 * auto mode shows whether auto mode let it run.
 */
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
              const pressable = waiting && scripted && (approval?.canAnswer ?? false);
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
      {step.auto && (
        <div
          className={clsx(
            style.auto,
            step.auto === 'blocked' && style.blocked,
            step.auto === 'unchecked' && style.unchecked,
          )}
        >
          {step.auto === 'blocked' ? (
            <ShieldX size={13} aria-hidden="true" />
          ) : (
            <ShieldCheck size={13} aria-hidden="true" />
          )}
          {autoLabel(step.auto)}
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
