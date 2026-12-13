import { Globe, Mail, Wrench } from 'lucide-react';
import { ToolPairData, ToolPairPane } from '../types';
import { ChatPair } from './ChatPair';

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
  <ChatPair
    panes={data.panes.map((pane) => ({
      title: pane.title,
      icon: REACH_ICON[pane.reach],
      chip: { text: pane.origin, tone: pane.connected ? ('good' as const) : ('neutral' as const) },
      steps: paneSteps(pane),
    }))}
    note={data.note}
    noteIcon={Wrench}
  />
);
