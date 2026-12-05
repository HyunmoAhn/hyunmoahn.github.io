import clsx from 'clsx';
import { RotateCcw, Undo2 } from 'lucide-react';
import { translate } from '@docusaurus/Translate';
import motion from '../shared/motion.module.scss';
import style from './TitleBar.module.scss';

interface TitleBarProps {
  title: string;
  /** False before the reader has done anything; both controls are off then. */
  canGoBack: boolean;
  /** Lights up the restart button once the scenario has ended. */
  ended: boolean;
  onBack: () => void;
  onRestart: () => void;
}

/**
 * A desktop app's title bar. The window buttons are decoration; going back a step and restarting
 * sit at the right end.
 */
export const TitleBar = ({ title, canGoBack, ended, onBack, onRestart }: TitleBarProps) => {
  const backLabel = translate({ id: 'aiChatSimulator.titleBar.back', message: '이전 단계' });
  const restartLabel = translate({
    id: 'aiChatSimulator.titleBar.restart',
    message: '처음부터 다시 보기',
  });

  return (
    <div className={style.titleBar}>
      <span className={style.lights} aria-hidden="true">
        <span className={style.close} />
        <span className={style.minimize} />
        <span className={style.zoom} />
      </span>
      <span className={style.title}>{title}</span>
      <span className={style.controls}>
        <button
          type="button"
          className={style.control}
          onClick={onBack}
          disabled={!canGoBack}
          aria-label={backLabel}
          title={backLabel}
        >
          <Undo2 size={13} />
        </button>
        <button
          type="button"
          className={clsx(style.control, ended && [motion.attention, style.called])}
          onClick={onRestart}
          disabled={!canGoBack}
          aria-label={restartLabel}
          title={restartLabel}
        >
          <RotateCcw size={13} />
        </button>
      </span>
    </div>
  );
};
