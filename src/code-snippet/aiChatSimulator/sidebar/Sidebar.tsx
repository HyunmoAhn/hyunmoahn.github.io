import clsx from 'clsx';
import { SquarePen } from 'lucide-react';
import { translate } from '@docusaurus/Translate';
import { ChatTab } from '../types';
import { formatTokens } from '../shared/format';
import motion from '../shared/motion.module.scss';
import style from './Sidebar.module.scss';

interface SidebarProps {
  tabs: ChatTab[];
  activeTabId: string;
  tokensOf: (tabId: string) => number;
  /** Lights up "새 채팅" when the scenario needs a new chat. */
  newChatCalled: boolean;
  /** The chat the reader should go back to, if any. */
  calledTabId?: string;
  onNewChat: () => void;
  onSelect: (tabId: string) => void;
}

/** The chat list of a desktop AI app. Each row shows how much that chat has piled up. */
export const Sidebar = ({
  tabs,
  activeTabId,
  tokensOf,
  newChatCalled,
  calledTabId,
  onNewChat,
  onSelect,
}: SidebarProps) => (
  <nav
    className={style.sidebar}
    aria-label={translate({ id: 'aiChatSimulator.sidebar.ariaLabel', message: '채팅 목록' })}
  >
    <button
      type="button"
      className={clsx(style.newChat, newChatCalled && [motion.attention, style.called])}
      onClick={onNewChat}
      aria-disabled={!newChatCalled}
    >
      <SquarePen size={14} />
      {translate({ id: 'aiChatSimulator.sidebar.newChat', message: '새 채팅' })}
    </button>
    <span className={style.label}>
      {translate({ id: 'aiChatSimulator.sidebar.chats', message: '채팅' })}
    </span>
    <div className={style.sessions} role="tablist" aria-orientation="vertical">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          type="button"
          role="tab"
          aria-selected={tab.id === activeTabId}
          className={clsx(
            style.session,
            tab.id === activeTabId && style.active,
            tab.id === calledTabId && [motion.attention, style.called],
          )}
          onClick={() => onSelect(tab.id)}
        >
          <span className={style.title}>{tab.title}</span>
          <span className={style.tokens}>{formatTokens(tokensOf(tab.id))}</span>
        </button>
      ))}
    </div>
  </nav>
);
