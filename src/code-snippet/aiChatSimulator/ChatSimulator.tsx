import { Composer } from './composer/Composer';
import { ChatHeader } from './header/ChatHeader';
import { MessageList } from './messages/MessageList';
import { usePlayback } from './playback/usePlayback';
import { Sidebar } from './sidebar/Sidebar';
import { TitleBar } from './titlebar/TitleBar';
import { Scenario } from './types';
import style from './ChatSimulator.module.scss';

interface ChatSimulatorProps {
  scenario: Scenario;
}

/**
 * A scripted chat in the layout of a desktop AI app. The reader presses send, opens chats and
 * answers approvals; the AI's side plays on its own.
 */
export const ChatSimulator = ({ scenario }: ChatSimulatorProps) => {
  const playback = usePlayback(scenario);
  const { action, activeTab } = playback;

  return (
    <div className={style.simulator}>
      <div className={style.window}>
        <TitleBar
          title={activeTab.title}
          canGoBack={playback.canGoBack}
          ended={action?.type === 'done'}
          onBack={playback.goBack}
          onRestart={playback.restart}
        />
        <div className={style.body}>
          <Sidebar
            tabs={playback.openTabs}
            activeTabId={activeTab.id}
            tokensOf={playback.tokensOf}
            newChatCalled={action?.type === 'newChat'}
            calledTabId={action?.type === 'switch' ? action.tabId : undefined}
            onNewChat={playback.openNewChat}
            onSelect={playback.selectTab}
          />
          <div className={style.main}>
            <ChatHeader
              usedTokens={playback.tokensOf(activeTab.id)}
              contextLimit={scenario.contextLimit}
            />
            <MessageList
              chatId={activeTab.id}
              steps={playback.activeSteps}
              typing={playback.typing}
            />
            <Composer
              action={action}
              tabs={scenario.tabs}
              mode={scenario.mode}
              model={scenario.model}
              onSend={playback.send}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
