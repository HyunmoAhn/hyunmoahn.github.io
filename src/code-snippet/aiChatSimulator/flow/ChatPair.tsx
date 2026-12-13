import clsx from 'clsx';
import { LucideIcon } from 'lucide-react';
import { StaticChat } from '../messages/StaticChat';
import { Chip, Counter, Counters, IconLabel, Surface, Window } from '../ui';
import { ChatPairData, ChatPairPane } from '../types';
import simulator from '../ChatSimulator.module.scss';
import style from './ChatPair.module.scss';

interface ChatPairProps {
  /** The two pieces of chat. An icon goes in front of a pane's title. */
  panes: (ChatPairPane & { icon?: LucideIcon })[];
  note: ChatPairData['note'];
  noteIcon?: LucideIcon;
}

/**
 * Two pieces of chat side by side, drawn by the same messages and cards as the simulator, to
 * compare one thing between them. Nothing plays; both are on screen from the start.
 */
export const ChatPair = ({ panes, note, noteIcon: NoteIcon }: ChatPairProps) => (
  <div className={clsx(simulator.simulator, style.pair)}>
    <div className={style.panes}>
      {panes.map((pane) => (
        <Window key={pane.title} ariaLabel={pane.title}>
          <header className={style.header}>
            {pane.icon ? (
              <IconLabel icon={pane.icon} strong>
                {pane.title}
              </IconLabel>
            ) : (
              <strong className={style.title}>{pane.title}</strong>
            )}
            {pane.chip && (
              <Chip tone={pane.chip.tone} size="sm">
                {pane.chip.text}
              </Chip>
            )}
          </header>
          <StaticChat steps={pane.steps} className={style.chat} />
          {pane.counts && (
            <Counters className={style.counts}>
              {pane.counts.map(({ label, value, tone }) => (
                <Counter key={label} label={label} value={value} tone={tone} counted />
              ))}
            </Counters>
          )}
        </Window>
      ))}
    </div>
    <Surface as="p" tone="tool" border="solid" className={style.note}>
      {NoteIcon && <NoteIcon size={13} aria-hidden />}
      {note}
    </Surface>
  </div>
);

/** ChatPair from scenario data alone, for a post that needs no icons. */
export const ChatPairFigure = ({ data }: { data: ChatPairData }) => (
  <ChatPair panes={data.panes} note={data.note} />
);
