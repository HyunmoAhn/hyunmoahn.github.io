import { RotateCcw } from 'lucide-react';
import style from './Caption.module.scss';

interface CaptionProps {
  text: string;
  canRestart: boolean;
  onRestart: () => void;
}

/** What the current stop shows, under the chat window. */
export const Caption = ({ text, canRestart, onRestart }: CaptionProps) => (
  <div className={style.row}>
    <p className={style.caption} aria-live="polite">
      {text}
    </p>
    <button
      type="button"
      className={style.restart}
      onClick={onRestart}
      disabled={!canRestart}
      aria-label="처음부터"
      title="처음부터"
    >
      <RotateCcw size={14} />
    </button>
  </div>
);
