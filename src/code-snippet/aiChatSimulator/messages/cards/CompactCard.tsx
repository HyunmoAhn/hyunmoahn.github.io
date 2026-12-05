import clsx from 'clsx';
import { Minimize2 } from 'lucide-react';
import { translate } from '@docusaurus/Translate';
import { CompactStep } from '../../types';
import motion from '../../shared/motion.module.scss';
import bubble from '../Bubble.module.scss';
import card from './Card.module.scss';
import style from './CompactCard.module.scss';

/** The reader's `/compact` and the summary that replaces the conversation before it. */
export const CompactCard = ({ step }: { step: CompactStep }) => (
  <>
    <div className={clsx(bubble.bubble, bubble.user, bubble.command, motion.enter)}>/compact</div>
    <div className={clsx(card.card, card.wide, style.compact, motion.enter)}>
      <div className={card.title}>
        <Minimize2 size={14} />
        <span>
          {translate({
            id: 'aiChatSimulator.compact.title',
            message: '위 대화를 요약해서 이어갑니다 (compact)',
          })}
        </span>
      </div>
      <ul className={card.list}>
        {step.kept.map((item) => (
          <li key={item}>{item}</li>
        ))}
        {step.lost.map((item) => (
          <li key={item} className={style.lost}>
            {item}
          </li>
        ))}
      </ul>
    </div>
  </>
);
