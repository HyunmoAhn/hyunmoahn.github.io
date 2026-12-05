import { useEffect, useState } from 'react';
import { ChatTab, Scenario, Step } from '../types';
import { getReaderAction, ReaderAction } from './readerAction';
import {
  autoDelay,
  contextTokens,
  initialRevealedCount,
  isAwaitingApproval,
  isReaderStep,
  latestNote,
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
  tokensOf: (tabId: string) => number;
  /** True while the AI writes a reply in the chat on screen. */
  typing: boolean;
  action: ReaderAction | undefined;
  caption: string;
  canRestart: boolean;
  send: () => void;
  openNewChat: () => void;
  restart: () => void;
}

/**
 * Plays a scenario. Steps the reader triggers (send, new chat, switching chats, approvals) wait for
 * a click; the AI's side plays on its own until the next one.
 */
export const usePlayback = ({ tabs, steps, intro }: Scenario): Playback => {
  const defaultTabId = tabs[0].id;
  const tabOf = (step: Step) => step.tabId ?? defaultTabId;
  const initialRevealed = initialRevealedCount(steps);

  const [revealed, setRevealed] = useState(initialRevealed);
  const [playing, setPlaying] = useState(false);
  // While steps play, the caption stays on the last stop so it does not flicker past the reader.
  const [captionUpTo, setCaptionUpTo] = useState(initialRevealed);
  const [openedTabIds, setOpenedTabIds] = useState<string[]>([]);
  const [answered, setAnswered] = useState<number[]>([]);
  const [activeTabId, setActiveTabId] = useState(defaultTabId);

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

  const play = (from: number) => {
    setCaptionUpTo(from);
    setPlaying(true);
  };

  const send = () => {
    if (action?.type !== 'send') return;
    setRevealed(revealed + 1);
    play(revealed);
  };

  const openNewChat = () => {
    if (action?.type !== 'newChat' || !next) return;
    const tabId = tabOf(next);
    setOpenedTabIds([...openedTabIds, tabId]);
    setActiveTabId(tabId);
    if (!isReaderStep(next)) play(revealed);
  };

  const approve = (index: number) => {
    if (action?.type !== 'approve' || action.index !== index) return;
    setAnswered([...answered, index]);
    play(revealed);
  };

  const restart = () => {
    setPlaying(false);
    setAnswered([]);
    setRevealed(initialRevealed);
    setCaptionUpTo(initialRevealed);
    setOpenedTabIds([]);
    setActiveTabId(defaultTabId);
  };

  const activeSteps = shown
    .map((step, index): ShownStep => ({
      step,
      index,
      approval: needsApproval(step)
        ? { waiting: !answered.includes(index), onAnswer: () => approve(index) }
        : undefined,
    }))
    .filter(({ step }) => tabOf(step) === activeTabId);

  return {
    openTabs: tabs.filter((tab) => isOpen(tab.id)),
    activeTab: tabs.find((tab) => tab.id === activeTabId) ?? tabs[0],
    selectTab: setActiveTabId,
    activeSteps,
    tokensOf: (tabId) => contextTokens(stepsIn(tabId)),
    typing: playing && next?.kind === 'assistant' && tabOf(next) === activeTabId,
    action,
    caption: latestNote(steps.slice(0, playing ? captionUpTo : revealed), intro),
    canRestart: playing || revealed !== initialRevealed,
    send,
    openNewChat,
    restart,
  };
};
