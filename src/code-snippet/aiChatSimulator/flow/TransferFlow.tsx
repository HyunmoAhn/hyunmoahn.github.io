import clsx from 'clsx';
import { ArrowLeft, ArrowRight, FileText, MessageSquare, Sparkles } from 'lucide-react';
import { translate } from '@docusaurus/Translate';
import { TransferFlowData } from '../types';
import simulator from '../ChatSimulator.module.scss';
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
    <div className={clsx(simulator.simulator, style.flow)}>
      <div
        className={style.grid}
        style={{ gridTemplateRows: `repeat(${data.steps.length + 1}, auto)` }}
      >
        <span className={clsx(style.band, style.fileBand)} />
        <span className={clsx(style.band, style.chatBand)} />
        <span className={clsx(style.lane, style.chatLane)}>
          <MessageSquare size={14} aria-hidden />
          {data.lanes.chat}
        </span>
        <span className={clsx(style.lane, style.fileLane)}>
          <FileText size={14} aria-hidden />
          {data.lanes.file}
        </span>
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
            <div
              key={index}
              className={clsx(
                style.card,
                step.lane === 'file' ? style.fileLane : style.chatLane,
                step.ai && style.ai,
                step.paste && style.paste,
                step.edit && style.edit,
              )}
              style={{ gridRow: row }}
            >
              <span className={style.number}>{index + 1}</span>
              <span className={style.text}>
                {step.ai && (
                  <span className={style.aiTag}>
                    <Sparkles size={12} aria-hidden />
                    AI
                  </span>
                )}
                {step.text}
              </span>
              {step.paste && (
                <span className={style.pasteTag}>
                  {translate(
                    { id: 'aiChatSimulator.flow.paste', message: '직접 옮김 {count}' },
                    { count: pastes },
                  )}
                </span>
              )}
              {step.edit && (
                <span className={style.editTag}>
                  {translate({ id: 'aiChatSimulator.flow.edit', message: '파일 바뀜' })}
                </span>
              )}
            </div>,
          ];
        })}
      </div>
      <div className={style.total}>
        {translate({ id: 'aiChatSimulator.files.transfers', message: '직접 옮긴 횟수' })}{' '}
        <strong className={clsx(pastes > 0 && style.counted)}>{pastes}</strong>
      </div>
    </div>
  );
};
