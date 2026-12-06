import { CircleCheck, CircleX } from 'lucide-react';
import { CardStatus, Chip, CueButton, Surface } from '../../ui';
import style from './ApprovalRow.module.scss';

interface ApprovalChoice {
  label: string;
  /** The answer the scenario gives. Only this button can be pressed. */
  scripted: boolean;
}

interface ApprovalRowProps {
  question: string;
  choices: ApprovalChoice[];
  /** The reader has not answered yet. */
  waiting: boolean;
  /** The reader can answer now: the request is in the chat they are looking at. */
  canAnswer: boolean;
  onAnswer?: () => void;
  /** What the row says once answered, e.g. "승인함". */
  done: string;
  /** The answer turned the request down, so the status is drawn as a refusal. */
  refused?: boolean;
}

/**
 * A request waiting for the reader's answer, shared by every card that asks one. While it waits it
 * shows the question and the buttons. Once answered the buttons go away and a status takes their
 * place, so nothing on the card looks like it still needs a press.
 */
export const ApprovalRow = ({
  question,
  choices,
  waiting,
  canAnswer,
  onAnswer,
  done,
  refused,
}: ApprovalRowProps) => {
  if (!waiting) {
    return (
      <CardStatus>
        <Chip
          tone={refused ? 'bad' : 'good'}
          icon={
            refused ? (
              <CircleX size={13} aria-hidden="true" />
            ) : (
              <CircleCheck size={13} aria-hidden="true" />
            )
          }
        >
          {done}
        </Chip>
      </CardStatus>
    );
  }

  return (
    <Surface className={style.approval}>
      <span>{question}</span>
      <span className={style.choices}>
        {/* Only the scripted answer moves the scenario on; the other button is shown but inert. */}
        {choices.map(({ label, scripted }) => (
          <CueButton
            key={label}
            cued={scripted && canAnswer}
            onPress={onAnswer}
            className={style.choice}
          >
            {label}
          </CueButton>
        ))}
      </span>
    </Surface>
  );
};
