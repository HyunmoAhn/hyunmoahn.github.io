import { RotateCcw, Send } from 'lucide-react';
import { CueButton, Surface } from '../aiChatSimulator/ui';
import { SendLabels } from './types';
import style from './SendBar.module.scss';

interface SendBarProps {
  /** The message the next press sends. Leave out once every message has been sent. */
  next?: string;
  labels: SendLabels;
  /** False while the figure is still playing the last press. */
  ready?: boolean;
  onSend: () => void;
  onRestart: () => void;
}

/**
 * The row under a figure the reader plays: the message the next press sends and the send button,
 * or a restart button once every message has gone out.
 */
export const SendBar = ({ next, labels, ready = true, onSend, onRestart }: SendBarProps) => {
  const ended = next === undefined;
  return (
    <Surface className={style.bar}>
      <span className={style.next}>
        {ended ? (
          labels.done
        ) : (
          <>
            <span className={style.label}>{labels.next}</span>
            {next}
          </>
        )}
      </span>
      <CueButton cued={ready} onPress={ended ? onRestart : onSend}>
        {ended ? <RotateCcw size={12} aria-hidden="true" /> : <Send size={12} aria-hidden="true" />}
        {ended ? labels.restart : labels.send}
      </CueButton>
    </Surface>
  );
};
