import clsx from 'clsx';
import { Minimize2 } from 'lucide-react';
import { translate } from '@docusaurus/Translate';
import { commandText } from '../../playback/steps';
import { CompactStep, SummaryStep } from '../../types';
import motion from '../../shared/motion.module.scss';
import { Card, CardBody, CardList, CardStatus, Chip } from '../../ui';
import bubble from '../Bubble.module.scss';
import style from './CompactCard.module.scss';

/** The reader's `/compact`, with what they asked the summary to keep. */
export const CompactCommand = ({ step }: { step: CompactStep }) => (
  <div className={clsx(bubble.bubble, bubble.user, bubble.command, motion.enter)}>
    {commandText(step)}
  </div>
);

const title = (step: SummaryStep) => {
  if (step.by === 'app')
    return translate({
      id: 'aiChatSimulator.summary.title.app',
      message: '컨텍스트가 자동 compact 기준에 닿아 앱이 대화를 요약했습니다',
    });
  return translate({
    id: 'aiChatSimulator.summary.title.me',
    message: '내가 요청해서 대화를 요약했습니다',
  });
};

interface SectionProps {
  label: string;
  items: string[] | undefined;
  className?: string;
}

/** One labeled list in the card, so what was kept, lost or shortened reads in words, not color only. */
const Section = ({ label, items, className }: SectionProps) =>
  items && items.length > 0 ? (
    <>
      <div className={style.label}>{label}</div>
      <CardList>
        {items.map((item) => (
          <li key={item} className={className}>
            {item}
          </li>
        ))}
      </CardList>
    </>
  ) : null;

/**
 * The summary that replaces the conversation before it: who asked for it, what the AI was doing
 * when the app stepped in, and what the summary kept, lost and shortened.
 */
export const SummaryCard = ({ step }: { step: SummaryStep }) => (
  <Card icon={Minimize2} title={title(step)} tone="warn" wide>
    <CardStatus>
      <Chip tone="neutral" size="sm">
        {step.by === 'app'
          ? translate({ id: 'aiChatSimulator.summary.by.app', message: '자동 compact' })
          : translate({ id: 'aiChatSimulator.summary.by.me', message: '내가 한 compact' })}
      </Chip>
    </CardStatus>
    {step.during && (
      <CardBody>
        {translate(
          { id: 'aiChatSimulator.summary.during', message: '하던 일: {during}' },
          { during: step.during },
        )}
      </CardBody>
    )}
    <Section
      label={translate({ id: 'aiChatSimulator.summary.kept', message: '남은 것' })}
      items={step.kept}
    />
    <Section
      label={translate({ id: 'aiChatSimulator.summary.lost', message: '빠진 것' })}
      items={step.lost}
      className={style.lost}
    />
    <Section
      label={translate({ id: 'aiChatSimulator.summary.dropped', message: '줄인 것' })}
      items={step.dropped}
      className={style.dropped}
    />
  </Card>
);
