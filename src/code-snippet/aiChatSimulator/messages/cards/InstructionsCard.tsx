import clsx from 'clsx';
import { FileText } from 'lucide-react';
import { translate } from '@docusaurus/Translate';
import { InstructionsStep } from '../../types';
import motion from '../../shared/motion.module.scss';
import card from './Card.module.scss';
import style from './InstructionsCard.module.scss';

/** An instruction file the AI reads when a chat starts. */
export const InstructionsCard = ({ step }: { step: InstructionsStep }) => (
  <div className={clsx(card.card, card.wide, style.instructions, motion.enter)}>
    <div className={card.title}>
      <FileText size={14} />
      <span>
        {translate(
          { id: 'aiChatSimulator.instructions.title', message: '{fileName}을 읽었습니다' },
          { fileName: step.fileName },
        )}
      </span>
    </div>
    <ul className={card.list}>
      {step.lines.map((line) => (
        <li key={line}>{line}</li>
      ))}
    </ul>
  </div>
);
