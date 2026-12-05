import clsx from 'clsx';
import { Check, X } from 'lucide-react';
import { translate } from '@docusaurus/Translate';
import { AssistantStep, Segment } from '../types';
import motion from '../shared/motion.module.scss';
import bubble from './Bubble.module.scss';
import style from './AssistantMessage.module.scss';

const markTitle = (mark: NonNullable<Segment['mark']>) => {
  switch (mark) {
    case 'mixed':
      return translate({
        id: 'aiChatSimulator.message.mark.mixed',
        message: '다른 주제에서 섞여 들어온 내용',
      });
    case 'guess':
      return translate({
        id: 'aiChatSimulator.message.mark.guess',
        message: '자료를 보지 못해 짐작으로 채운 내용',
      });
    case 'drift':
      return translate({
        id: 'aiChatSimulator.message.mark.drift',
        message: '앞에서 정한 것과 달라진 내용',
      });
  }
};

/** An AI reply, with what went wrong marked in the text and summed up in badges under it. */
export const AssistantMessage = ({ step }: { step: AssistantStep }) => (
  <div className={clsx(style.group, motion.enter)}>
    <div className={clsx(bubble.bubble, bubble.assistant)}>
      {step.content.map((segment, i) =>
        segment.mark ? (
          <mark key={i} className={style[segment.mark]} title={markTitle(segment.mark)}>
            {segment.text}
          </mark>
        ) : (
          <span key={i}>{segment.text}</span>
        ),
      )}
    </div>
    <div className={style.meta}>
      <span className={clsx(style.latency, step.latency >= 5 && style.slow)}>
        {translate(
          { id: 'aiChatSimulator.message.latency', message: '응답 {seconds}초' },
          { seconds: step.latency.toFixed(1) },
        )}
      </span>
      {step.checks?.map((check) => (
        <span key={check} className={clsx(style.badge, style.check)}>
          <Check size={12} />
          {check}
        </span>
      ))}
      {step.issues?.map((issue) => (
        <span key={issue} className={clsx(style.badge, style.issue)}>
          <X size={12} />
          {issue}
        </span>
      ))}
    </div>
  </div>
);
