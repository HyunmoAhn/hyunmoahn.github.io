import { StaticChat } from '../messages/StaticChat';
import { TitleBar } from '../titlebar/TitleBar';
import { Snapshot } from '../types';
import { Window } from '../ui';
import simulator from '../ChatSimulator.module.scss';

interface ChatSnapshotProps {
  snapshot: Snapshot;
}

/**
 * A fixed piece of a chat in the same window as ChatSimulator. Nothing plays and nothing is
 * clickable: it holds still so the post can point at one result.
 */
export const ChatSnapshot = ({ snapshot }: ChatSnapshotProps) => (
  <div className={simulator.simulator}>
    <Window>
      <TitleBar title={snapshot.title} />
      <StaticChat steps={snapshot.steps} />
    </Window>
  </div>
);
