import clsx from 'clsx';
import { LoaderCircle, SquarePen } from 'lucide-react';
import { translate } from '@docusaurus/Translate';
import { ChatTab } from '../types';
import { formatTokens } from '../shared/format';
import motion from '../shared/motion.module.scss';
import { Chip } from '../ui';
import style from './Sidebar.module.scss';

interface SidebarProps {
  tabs: ChatTab[];
  activeTabId: string;
  tokensOf: (tabId: string) => number;
  /** Set when the chat list shows which chats wait for an approval, not how much they piled up. */
  waitingTabIds?: string[];
  /** Chats where the AI is still working, shown with a spinner. */
  workingTabIds?: string[];
  /** Lights up "새 채팅" when the scenario needs a new chat. */
  newChatCalled: boolean;
  /** The chat the reader should go back to, if any. */
  calledTabId?: string;
  onNewChat: () => void;
  onSelect: (tabId: string) => void;
}

/**
 * The chat list of a desktop AI app. Each row shows how much that chat has piled up, or whether it
 * waits for an approval.
 */
export const Sidebar = ({
  tabs,
  activeTabId,
  tokensOf,
  waitingTabIds,
  workingTabIds,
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
          {!waitingTabIds && <span className={style.tokens}>{formatTokens(tokensOf(tab.id))}</span>}
          {workingTabIds?.includes(tab.id) && (
            <LoaderCircle
              size={13}
              className={style.working}
              aria-label={translate({
                id: 'aiChatSimulator.sidebar.working',
                message: '일하는 중',
              })}
            />
          )}
          {waitingTabIds?.includes(tab.id) && (
            <Chip tone="warn" size="sm">
              {translate({ id: 'aiChatSimulator.sidebar.waiting', message: '승인 대기' })}
            </Chip>
          )}
        </button>
      ))}
    </div>
  </nav>
);
