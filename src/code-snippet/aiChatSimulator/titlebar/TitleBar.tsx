import { ReactNode } from 'react';
import clsx from 'clsx';
import { Lock, RotateCcw, Undo2 } from 'lucide-react';
import { translate } from '@docusaurus/Translate';
import motion from '../shared/motion.module.scss';
import style from './TitleBar.module.scss';

interface TitleBarProps {
  title: ReactNode;
  /** False before the reader has done anything; both controls are off then. */
  canGoBack?: boolean;
  /** Lights up the restart button once the scenario has ended. */
  ended?: boolean;
  /** Leave out both handlers for a window that does not play, such as a snapshot or a side pane. */
  onBack?: () => void;
  onRestart?: () => void;
  /** Set for a web chat: the title becomes a browser tab and an address bar shows this. */
  url?: string;
  /** start: the title follows the window buttons, for a narrow side pane. Centered by default. */
  align?: 'center' | 'start';
}

/**
 * A desktop app's title bar, or a browser's tab strip and address bar for a web chat. The window
 * buttons are decoration; going back a step and restarting sit at the right end when the window
 * plays a scenario. Every window in the simulator, side panes included, draws its bar with this.
 */
export const TitleBar = ({
  title,
  canGoBack = false,
  ended = false,
  onBack,
  onRestart,
  url,
  align = 'center',
}: TitleBarProps) => {
  const backLabel = translate({ id: 'aiChatSimulator.titleBar.back', message: '이전 단계' });
  const restartLabel = translate({
    id: 'aiChatSimulator.titleBar.restart',
    message: '처음부터 다시 보기',
  });

  const bar = (
    <div className={clsx(style.titleBar, url && style.browser, align === 'start' && style.start)}>
      <span className={style.lights} aria-hidden="true">
        <span className={style.close} />
        <span className={style.minimize} />
        <span className={style.zoom} />
      </span>
      <span className={clsx(style.title, url && style.tab)}>{title}</span>
      {onBack && onRestart && (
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
      )}
    </div>
  );

  if (!url) return bar;
  return (
    <>
      {bar}
      <div className={style.address}>
        <span className={style.url}>
          <Lock size={11} aria-hidden="true" />
          {url}
        </span>
      </div>
    </>
  );
};
