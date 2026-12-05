import clsx from 'clsx';
import { Message } from '../messages/Message';
import { Snapshot } from '../types';
import simulator from '../ChatSimulator.module.scss';
import titleBar from '../titlebar/TitleBar.module.scss';
import style from './ChatSnapshot.module.scss';

interface ChatSnapshotProps {
  snapshot: Snapshot;
}

/**
 * A fixed piece of a chat in the same window as ChatSimulator. Nothing plays and nothing is
 * clickable: it holds still so the post can point at one result.
 */
export const ChatSnapshot = ({ snapshot }: ChatSnapshotProps) => (
  <div className={clsx(simulator.simulator, style.snapshot)}>
    <div className={simulator.window}>
      <div className={titleBar.titleBar}>
        <span className={titleBar.lights} aria-hidden="true">
          <span className={titleBar.close} />
          <span className={titleBar.minimize} />
          <span className={titleBar.zoom} />
        </span>
        <span className={titleBar.title}>{snapshot.title}</span>
      </div>
      <div className={style.list}>
        {snapshot.steps.map((step, index) => (
          <Message key={index} step={step} />
        ))}
      </div>
    </div>
  </div>
);
