import { useEffect, useState } from 'react';
import { ChatTab, Scenario, Step } from '../types';
import { getReaderAction, ReaderAction } from './readerAction';
import {
  autoDelay,
  contextTokens,
  initialRevealedCount,
  isAwaitingApproval,
  isReaderStep,
  needsApproval,
} from './steps';

/** A step on screen, with its position in the scenario. */
export interface ShownStep {
  step: Step;
  index: number;
  /** Set for tool calls that ask for approval. */
  approval?: { waiting: boolean; onAnswer: () => void };
}

export interface Playback {
  openTabs: ChatTab[];
  activeTab: ChatTab;
  selectTab: (tabId: string) => void;
  /** Steps of the chat on screen. */
  activeSteps: ShownStep[];
  /** Every step on screen, in all chats. The file pane reads them. */
  shownSteps: ShownStep[];
  tokensOf: (tabId: string) => number;
  /** True while the AI writes a reply in the chat on screen. */
  typing: boolean;
  action: ReaderAction | undefined;
  /** True once the reader has done something, so there is a stop to go back to. */
  canGoBack: boolean;
  /** Does the reader step the scenario is waiting for: send, copy, paste or check. */
  send: () => void;
  openNewChat: () => void;
  /** Undoes the reader's last action and returns to the stop before it. */
  goBack: () => void;
  restart: () => void;
}

/** Where the scenario stood when it last waited for the reader. */
interface Stop {
  revealed: number;
  openedTabIds: string[];
  answered: number[];
  activeTabId: string;
}

/**
 * Plays a scenario. Steps the reader triggers (send, new chat, switching chats, approvals) wait for
 * a click; the AI's side plays on its own until the next one.
 */
export const usePlayback = ({ tabs, steps }: Scenario): Playback => {
  const defaultTabId = tabs[0].id;
  const tabOf = (step: Step) => step.tabId ?? defaultTabId;
  const initialRevealed = initialRevealedCount(steps);
  const firstStop: Stop = {
    revealed: initialRevealed,
    openedTabIds: [],
    answered: [],
    activeTabId: defaultTabId,
  };

  const [revealed, setRevealed] = useState(initialRevealed);
  const [playing, setPlaying] = useState(false);
  const [openedTabIds, setOpenedTabIds] = useState<string[]>([]);
  const [answered, setAnswered] = useState<number[]>([]);
  const [activeTabId, setActiveTabId] = useState(defaultTabId);
  // Stops before each reader action, newest last.
  const [history, setHistory] = useState<Stop[]>([]);

  const shown = steps.slice(0, revealed);
  const next: Step | undefined = steps[revealed];
  const isOpen = (tabId: string) =>
    tabId === defaultTabId ||
    openedTabIds.includes(tabId) ||
    shown.some((step) => tabOf(step) === tabId);
  const stepsIn = (tabId: string) => shown.filter((step) => tabOf(step) === tabId);

  const action = getReaderAction({
    steps,
    revealed,
    playing,
    answered,
    activeTabId,
    tabOf,
    isOpen,
  });

  useEffect(() => {
    if (!playing) return;
    if (
      isAwaitingApproval(steps, revealed, answered) ||
      !next ||
      isReaderStep(next) ||
      !isOpen(tabOf(next))
    ) {
      setPlaying(false);
      return;
    }
    const timer = setTimeout(() => setRevealed((count) => count + 1), autoDelay(next));
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, revealed, openedTabIds]);

  /** Remembers the current stop before the reader acts on it. */
  const record = () => setHistory([...history, { revealed, openedTabIds, answered, activeTabId }]);

  const restore = (stop: Stop) => {
    setPlaying(false);
    setRevealed(stop.revealed);
    setOpenedTabIds(stop.openedTabIds);
    setAnswered(stop.answered);
    setActiveTabId(stop.activeTabId);
  };

  const play = () => setPlaying(true);

  const send = () => {
    if (!action || !['send', 'copy', 'paste', 'check'].includes(action.type)) return;
    record();
    setRevealed(revealed + 1);
    play();
  };

  const openNewChat = () => {
    if (action?.type !== 'newChat' || !next) return;
    record();
    const tabId = tabOf(next);
    setOpenedTabIds([...openedTabIds, tabId]);
    setActiveTabId(tabId);
    if (!isReaderStep(next)) play();
  };

  const approve = (index: number) => {
    if (action?.type !== 'approve' || action.index !== index) return;
    record();
    setAnswered([...answered, index]);
    play();
  };

  const goBack = () => {
    if (history.length === 0) return;
    const previous = history[history.length - 1];
    setHistory(history.slice(0, -1));
    restore(previous);
  };

  const restart = () => {
    setHistory([]);
    restore(firstStop);
  };

  const shownSteps = shown.map((step, index): ShownStep => ({
    step,
    index,
    approval: needsApproval(step)
      ? { waiting: !answered.includes(index), onAnswer: () => approve(index) }
      : undefined,
  }));
  const activeSteps = shownSteps.filter(({ step }) => tabOf(step) === activeTabId);

  return {
    openTabs: tabs.filter((tab) => isOpen(tab.id)),
    activeTab: tabs.find((tab) => tab.id === activeTabId) ?? tabs[0],
    selectTab: setActiveTabId,
    activeSteps,
    shownSteps,
    tokensOf: (tabId) => contextTokens(stepsIn(tabId)),
    typing: playing && next?.kind === 'assistant' && tabOf(next) === activeTabId,
    action,
    canGoBack: history.length > 0,
    send,
    openNewChat,
    goBack,
    restart,
  };
};
