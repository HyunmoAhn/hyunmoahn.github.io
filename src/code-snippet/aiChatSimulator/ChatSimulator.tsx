import { useEffect, useState } from 'react';
import clsx from 'clsx';
import { Composer } from './composer/Composer';
import { getFilePaneState } from './files/fileState';
import { FilePane } from './files/FilePane';
import {
  ApprovalHeader,
  ChatHeader,
  PasteHeader,
  ProcedureHeader,
  RulesHeader,
} from './header/ChatHeader';
import { InboxPane } from './inbox/InboxPane';
import { MessageList } from './messages/MessageList';
import { PagePane } from './page/PagePane';
import {
  connectedServices,
  contextTokens,
  currentMode,
  isFileStep,
  pageProgress,
  pastedItems,
  procedureProgress,
  readMailIds,
  ruleProgress,
  subagentTokens,
} from './playback/steps';
import { ReaderAction } from './playback/readerAction';
import { usePlayback } from './playback/usePlayback';
import { Sidebar } from './sidebar/Sidebar';
import { TitleBar } from './titlebar/TitleBar';
import { Scenario } from './types';
import style from './ChatSimulator.module.scss';

interface ChatSimulatorProps {
  scenario: Scenario;
}

/** A made-up address, so the web chat is not mistaken for a real service. */
const WEB_CHAT_URL = 'chat.example.com';

/**
 * A scripted chat in the layout of a desktop AI app, or of a web chat. The reader presses send,
 * opens chats and answers approvals; the AI's side plays on its own. With files, a file pane sits
 * next to the chat, and the reader copies and pastes between the two or checks what the AI changed.
 */
export const ChatSimulator = ({ scenario }: ChatSimulatorProps) => {
  const playback = usePlayback(scenario);
  const { activeTab } = playback;
  // Mails the reader has to copy out of the inbox before the next message can be sent.
  const toCopy =
    scenario.inbox && playback.action?.type === 'send' && Array.isArray(playback.action.step.reads)
      ? playback.action.step.reads
      : undefined;
  // How far the reader is: each mail is copied in the inbox, then pasted into the message.
  const [carried, setCarried] = useState({ copied: 0, pasted: 0 });
  const copying = toCopy !== undefined;
  useEffect(() => {
    if (!copying) setCarried({ copied: 0, pasted: 0 });
  }, [copying]);
  const carrying = toCopy !== undefined && carried.pasted < toCopy.length;
  const pastedSoFar =
    playback.action?.type === 'send'
      ? pastedItems(playback.action.step).slice(0, carried.pasted)
      : [];
  const action: ReaderAction | undefined =
    toCopy && carrying
      ? {
          type: carried.copied > carried.pasted ? 'pasteMail' : 'copyMail',
          pasted: pastedSoFar,
          total: toCopy.length,
        }
      : playback.action;
  const { files, surface } = scenario;
  const countsApprovals = scenario.header === 'approvals';
  const delegates = scenario.steps.some((step) => step.kind === 'subagent');
  const header = () => {
    if (countsApprovals) {
      return (
        <ApprovalHeader
          pressed={playback.approvalCount}
          unasked={
            playback.shownSteps.filter(
              ({ step }) => step.kind === 'tool' && step.auto && step.auto !== 'blocked',
            ).length
          }
        />
      );
    }
    if (scenario.header === 'pastes') {
      return (
        <PasteHeader
          pasted={playback.shownSteps.reduce((sum, { step }) => sum + pastedItems(step).length, 0)}
        />
      );
    }
    if (scenario.header === 'rules') {
      return <RulesHeader {...ruleProgress(playback.shownSteps)} />;
    }
    if (scenario.header === 'procedure' && scenario.load) {
      return <ProcedureHeader {...procedureProgress(playback.shownSteps)} load={scenario.load} />;
    }
    return (
      <ChatHeader
        usedTokens={playback.tokensOf(activeTab.id)}
        contextLimit={scenario.contextLimit}
        autoCompactAt={scenario.autoCompactAt}
        label={scenario.gaugeLabel}
        subagentTokens={delegates ? subagentTokens(playback.shownSteps) : undefined}
      />
    );
  };

  // The reply whose code block the reader copies next: the latest one that has it.
  const copyBlock =
    action?.type === 'copy' && 'block' in action.step.from && action.step.from.block;
  const copyFrom = copyBlock
    ? [...playback.shownSteps]
        .reverse()
        .find(
          ({ step }) => step.kind === 'assistant' && step.code?.some((c) => c.file === copyBlock),
        )
    : undefined;
  const copy =
    copyBlock && copyFrom
      ? { index: copyFrom.index, block: copyBlock, onCopy: playback.send }
      : undefined;

  // What the AI reread before each reply in the chat on screen, when the scenario shows it.
  const rereadOf =
    scenario.replyMeta === 'reread'
      ? (index: number) => {
          const position = playback.activeSteps.findIndex((shown) => shown.index === index);
          if (position === -1) return undefined;
          return contextTokens(playback.activeSteps.slice(0, position).map(({ step }) => step));
        }
      : undefined;

  const titleBar = (
    <TitleBar
      title={activeTab.title}
      canGoBack={playback.canGoBack}
      ended={action?.type === 'done'}
      onBack={playback.goBack}
      onRestart={playback.restart}
      url={surface === 'web' ? WEB_CHAT_URL : undefined}
    />
  );
  const chat = (
    <>
      <MessageList
        chatId={activeTab.id}
        steps={playback.activeSteps.filter(({ step }) => !isFileStep(step))}
        typing={
          playback.typing || (countsApprovals && playback.workingTabIds.includes(activeTab.id))
        }
        copy={copy}
        summarizing={playback.summarizing}
        rereadOf={rereadOf}
      />
      <Composer
        action={action}
        tabs={scenario.tabs}
        mode={currentMode(playback.shownSteps.map(({ step }) => step)) ?? scenario.mode}
        model={scenario.model}
        surface={surface}
        folder={scenario.folder}
        connected={
          scenario.steps.some((step) => step.kind === 'connect')
            ? connectedServices(playback.shownSteps)
            : undefined
        }
        onSend={
          action?.type === 'pasteMail'
            ? () => setCarried(({ copied }) => ({ copied, pasted: copied }))
            : playback.send
        }
      />
    </>
  );

  if (files) {
    const checkStep = scenario.steps.find((step) => step.kind === 'check');
    return (
      <div className={clsx(style.simulator, style.withFiles)}>
        <div className={style.workspace}>
          <div className={clsx(style.window, style.chatWindow)}>
            {titleBar}
            {chat}
          </div>
          <FilePane
            folder={scenario.folder}
            state={getFilePaneState(files, playback.shownSteps)}
            action={action}
            canTransfer={scenario.steps.some((step) => step.kind === 'copy')}
            checkButton={checkStep?.kind === 'check' ? checkStep.button : undefined}
            onAct={playback.send}
          />
        </div>
      </div>
    );
  }

  if (scenario.inbox) {
    return (
      <div className={clsx(style.simulator, style.withInbox)}>
        <div className={style.workspace}>
          <div className={clsx(style.window, style.chatWindow)}>
            {titleBar}
            {header()}
            {chat}
          </div>
          <InboxPane
            inbox={scenario.inbox}
            {...readMailIds(scenario.inbox, playback.shownSteps)}
            copy={
              scenario.steps.some((step) => Array.isArray(step.reads))
                ? {
                    next: action?.type === 'copyMail' ? toCopy?.[carried.copied] : undefined,
                    copied: toCopy?.slice(0, carried.copied) ?? [],
                    onCopy: () =>
                      setCarried(({ copied, pasted }) => ({ copied: copied + 1, pasted })),
                  }
                : undefined
            }
          />
        </div>
      </div>
    );
  }

  if (scenario.page) {
    return (
      <div className={clsx(style.simulator, style.withInbox)}>
        <div className={style.workspace}>
          <div className={clsx(style.window, style.chatWindow)}>
            {titleBar}
            {chat}
          </div>
          <PagePane
            page={scenario.page}
            {...pageProgress(playback.shownSteps)}
            next={action?.type === 'press' ? action.step.button : undefined}
            onPress={playback.send}
          />
        </div>
      </div>
    );
  }

  return (
    <div className={style.simulator}>
      <div className={style.window}>
        {titleBar}
        <div className={style.body}>
          <Sidebar
            tabs={playback.openTabs}
            activeTabId={activeTab.id}
            tokensOf={playback.tokensOf}
            waitingTabIds={countsApprovals ? playback.waitingTabIds : undefined}
            workingTabIds={countsApprovals ? playback.workingTabIds : undefined}
            newChatCalled={action?.type === 'newChat'}
            calledTabId={action?.type === 'switch' ? action.tabId : undefined}
            onNewChat={playback.openNewChat}
            onSelect={playback.selectTab}
          />
          <div className={style.main}>
            {header()}
            {chat}
          </div>
        </div>
      </div>
    </div>
  );
};
