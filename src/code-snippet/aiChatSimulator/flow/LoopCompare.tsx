import { Fragment } from 'react';
import clsx from 'clsx';
import { ArrowDown, Repeat, Sparkles, User } from 'lucide-react';
import { translate } from '@docusaurus/Translate';
import { LoopCompareData, LoopCompareStep } from '../types';
import { Chip, Counter, Counters, FigurePanel, IconLabel, Legend, Surface } from '../ui';
import style from './LoopCompare.module.scss';

interface LoopCompareProps {
  data: LoopCompareData;
}

const Box = ({ step, legend }: { step: LoopCompareStep; legend: LoopCompareData['legend'] }) => {
  if (step.who === 'result') {
    return (
      <Surface tone={step.tone ?? 'good'} border="solid" className={style.result}>
        <Chip tone={step.tone ?? 'good'} variant="text" icon>
          {step.text}
        </Chip>
      </Surface>
    );
  }
  const mine = step.who === 'me';
  return (
    <Surface
      tone={mine ? 'primary' : 'muted'}
      border={mine ? 'solid' : 'none'}
      className={style.box}
    >
      <IconLabel icon={mine ? User : Sparkles} size="sm" muted>
        {mine ? legend.me : legend.ai}
      </IconLabel>
      <span className={style.text}>{step.text}</span>
    </Surface>
  );
};

const Boxes = ({
  steps,
  legend,
}: {
  steps: LoopCompareStep[];
  legend: LoopCompareData['legend'];
}) => (
  <>
    {steps.map((step, index) => (
      <Fragment key={index}>
        {index > 0 && <ArrowDown size={14} className={style.arrow} aria-hidden="true" />}
        <Box step={step} legend={legend} />
      </Fragment>
    ))}
  </>
);

/**
 * Two ways of doing the same work, each top to bottom: who asks, what repeats, how it ends. The
 * repeating steps sit in a dashed frame, and the reader's own steps are tinted, so it shows at a
 * glance whether the loop goes through the reader or stays with the AI. Each side is tagged and
 * framed in its tone, so the side that leaves the checking with the reader reads as the worse one.
 */
export const LoopCompare = ({ data }: LoopCompareProps) => (
  <FigurePanel className={style.compare}>
    <Legend
      items={[
        { label: data.legend.me, swatch: style.meSwatch },
        { label: data.legend.ai, swatch: style.aiSwatch },
      ]}
    />
    <div className={style.sides}>
      {data.sides.map((side) => (
        <section key={side.title} className={style.side} aria-label={side.title}>
          <header className={style.header}>
            <span className={style.title}>
              <strong>{side.title}</strong>
              <Chip tone={side.tone} size="sm" icon>
                {side.verdict}
              </Chip>
            </span>
            <span className={style.note}>{side.note}</span>
          </header>
          <Boxes steps={side.before} legend={data.legend} />
          <ArrowDown size={14} className={style.arrow} aria-hidden="true" />
          <div className={clsx(style.loop, style[side.tone])}>
            <IconLabel icon={Repeat} size="sm" muted>
              {translate({ id: 'aiChatSimulator.loopCompare.loop', message: '반복' })} ·{' '}
              {side.loop.label}
            </IconLabel>
            <Boxes steps={side.loop.steps} legend={data.legend} />
          </div>
          <ArrowDown size={14} className={style.arrow} aria-hidden="true" />
          <Boxes steps={side.after} legend={data.legend} />
          <Counters className={style.counts}>
            {side.counts.map(({ label, value }) => (
              <Counter key={label} label={label} value={value} tone={side.tone} />
            ))}
          </Counters>
        </section>
      ))}
    </div>
  </FigurePanel>
);
