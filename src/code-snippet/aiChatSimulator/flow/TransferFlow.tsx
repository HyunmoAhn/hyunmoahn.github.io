import clsx from 'clsx';
import { ArrowLeft, ArrowRight, FileText, MessageSquare, Sparkles } from 'lucide-react';
import { translate } from '@docusaurus/Translate';
import { TransferFlowData } from '../types';
import { Chip, Counter, FigurePanel, IconLabel, StepNumber, Surface } from '../ui';
import style from './TransferFlow.module.scss';

interface TransferFlowProps {
  data: TransferFlowData;
}

/**
 * The steps of one workflow on two lanes, the chat on the left and the file on the right, as in
 * the simulator. Each paste by hand gets a red arrow toward where it lands and a running count;
 * each edit the AI makes itself gets a green arrow into the file.
 */
export const TransferFlow = ({ data }: TransferFlowProps) => {
  let pastes = 0;

  return (
    <FigurePanel>
      <div
        className={style.grid}
        style={{ gridTemplateRows: `repeat(${data.steps.length + 1}, auto)` }}
      >
        <Surface as="span" className={clsx(style.band, style.fileBand)} />
        <Surface as="span" className={clsx(style.band, style.chatBand)} />
        <IconLabel icon={MessageSquare} muted className={clsx(style.lane, style.chatLane)}>
          {data.lanes.chat}
        </IconLabel>
        <IconLabel icon={FileText} muted className={clsx(style.lane, style.fileLane)}>
          {data.lanes.file}
        </IconLabel>
        {data.steps.map((step, index) => {
          if (step.paste) pastes++;
          const row = index + 2;
          const Arrow = step.lane === 'chat' ? ArrowLeft : ArrowRight;
          return [
            (step.paste || step.edit) && (
              <span
                key={`arrow-${index}`}
                className={clsx(style.arrow, step.edit && style.editArrow)}
                style={{ gridRow: row }}
              >
                <Arrow size={16} aria-hidden />
              </span>
            ),
            <Surface
              key={index}
              tone={step.paste ? 'bad' : step.edit ? 'good' : 'plain'}
              border={step.ai && !step.edit ? 'dashed' : 'solid'}
              className={clsx(style.card, step.lane === 'file' ? style.fileLane : style.chatLane)}
              style={{ gridRow: row }}
            >
              <StepNumber number={index + 1} tone={step.paste ? 'red' : 'neutral'} />
              <span className={style.text}>
                {step.ai && (
                  <Chip
                    tone="tool"
                    variant="text"
                    size="sm"
                    icon={<Sparkles size={12} aria-hidden />}
                    className={style.aiTag}
                  >
                    AI
                  </Chip>
                )}
                {step.text}
              </span>
              {step.paste && (
                <Chip tone="bad" variant="text" size="sm" className={style.tag}>
                  {translate(
                    { id: 'aiChatSimulator.flow.paste', message: '직접 옮김 {count}' },
                    { count: pastes },
                  )}
                </Chip>
              )}
              {step.edit && (
                <Chip tone="good" variant="text" size="sm" className={style.tag}>
                  {translate({ id: 'aiChatSimulator.flow.edit', message: '파일 바뀜' })}
                </Chip>
              )}
            </Surface>,
          ];
        })}
      </div>
      <div className={style.total}>
        <Counter
          label={translate({ id: 'aiChatSimulator.files.transfers', message: '직접 옮긴 횟수' })}
          value={pastes}
        />
      </div>
    </FigurePanel>
  );
};
