import clsx from 'clsx';
import { Globe, Mail, Wrench } from 'lucide-react';
import { StaticChat } from '../messages/StaticChat';
import { Chip, IconLabel, Surface, Window } from '../ui';
import { ToolPairData, ToolPairPane } from '../types';
import simulator from '../ChatSimulator.module.scss';
import style from './ToolPair.module.scss';

interface ToolPairProps {
  data: ToolPairData;
}

const REACH_ICON = { web: Globe, mail: Mail };

/** One pane's exchange as chat steps, drawn by the same messages and tool card as the simulator. */
const paneSteps = (pane: ToolPairPane) => [
  { kind: 'user' as const, tokens: 0, text: pane.ask },
  {
    kind: 'tool' as const,
    tokens: 0,
    tool: pane.tool,
    action: pane.action,
    result: pane.result,
    highlight: true,
  },
  { kind: 'assistant' as const, tokens: 0, content: [{ text: pane.answer }] },
];

/**
 * Two short chats side by side, each with one request, one tool call and the answer, to show that
 * both go outside through a tool: one the app ships with, one the reader connected. Nothing plays;
 * the whole exchange is on screen from the start.
 */
export const ToolPair = ({ data }: ToolPairProps) => (
  <div className={clsx(simulator.simulator, style.pair)}>
    <div className={style.panes}>
      {data.panes.map((pane) => {
        const Icon = REACH_ICON[pane.reach];
        return (
          <Window key={pane.title} ariaLabel={pane.title}>
            <header className={style.header}>
              <IconLabel icon={Icon} strong>
                {pane.title}
              </IconLabel>
              <Chip tone={pane.connected ? 'good' : 'neutral'} size="sm">
                {pane.origin}
              </Chip>
            </header>
            <StaticChat steps={paneSteps(pane)} className={style.chat} />
          </Window>
        );
      })}
    </div>
    <Surface as="p" tone="tool" border="solid" className={style.note}>
      <Wrench size={13} aria-hidden />
      {data.note}
    </Surface>
  </div>
);
