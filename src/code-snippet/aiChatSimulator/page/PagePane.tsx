import { useLayoutEffect, useRef, useState } from 'react';
import clsx from 'clsx';
import { Globe, MousePointer2, MousePointerClick } from 'lucide-react';
import { translate } from '@docusaurus/Translate';
import { Page, PageState } from '../types';
import { Chip, Counter, Counters, CueButton, IconLabel } from '../ui';
import { SideWindow } from '../titlebar/SideWindow';
import style from './PagePane.module.scss';

/** From a row's corner to the middle of its button, where the cursor's tip lands. */
const CURSOR_INSET = { left: 34, top: 14 };
/** How long the AI cursor travels to a button. Matches the transition in PagePane.module.scss. */
const CURSOR_TRAVEL_MS = 600;

interface PagePaneProps {
  page: Page;
  /** What the page shows now. Undefined until the AI has made it. */
  state?: PageState;
  /** How often the reader pressed a button on the page to try it. */
  presses: number;
  /** How often the reader told the AI that the page does not work. */
  reports: number;
  /** The button the scenario waits for the reader to press, by id. */
  next?: string;
  onPress: () => void;
}

/**
 * The web page the AI makes, in a browser window next to the chat. Each button has a number beside
 * it. The reader presses the button the scenario waits for; a press by the AI through a browser
 * tool is tagged on the button it pressed. Under the page it counts the checking the reader did by
 * hand.
 *
 * While the AI presses a button, a cursor tagged AI glides from the middle of the page to that
 * button, clicks it, and only then does the page show what the press did. It shows only after the
 * reader has started the scenario, so the first render has none.
 */
export const PagePane = ({ page, state, presses, reports, next, onPress }: PagePaneProps) => {
  const rows = useRef<Record<string, HTMLLIElement | null>>({});
  const aiButton = state?.pressed?.by === 'ai' ? state.pressed.button : undefined;
  /**
   * What the page shows. It lags behind `state` while the AI cursor is on its way, so the number
   * changes when the cursor clicks, not before.
   */
  const [shown, setShown] = useState(state);
  const clicked = shown === state;
  /** Where the AI cursor points, inside the page. */
  const [point, setPoint] = useState<{ left: number; top: number }>();

  // Before paint, so the cursor shows up already aimed and its way from the middle is a CSS animation.
  useLayoutEffect(() => {
    const row = aiButton === undefined ? null : rows.current[aiButton];
    setPoint(
      row
        ? { left: row.offsetLeft + CURSOR_INSET.left, top: row.offsetTop + CURSOR_INSET.top }
        : undefined,
    );
  }, [aiButton]);

  useLayoutEffect(() => {
    if (state?.pressed?.by !== 'ai') {
      setShown(state);
      return undefined;
    }
    const timer = window.setTimeout(() => setShown(state), CURSOR_TRAVEL_MS);
    return () => window.clearTimeout(timer);
  }, [state]);

  return (
    <SideWindow
      title={
        <IconLabel icon={Globe} muted>
          {page.title}
        </IconLabel>
      }
      ariaLabel={translate({
        id: 'aiChatSimulator.page.ariaLabel',
        message: 'AI가 만든 웹 페이지',
      })}
    >
      <div className={style.page}>
        {shown ? (
          <>
            <strong className={style.heading}>{page.heading}</strong>
            <ul className={style.buttons}>
              {page.buttons.map(({ id, label }) => (
                <li
                  key={id}
                  className={style.row}
                  ref={(row) => {
                    rows.current[id] = row;
                  }}
                >
                  <CueButton cued={next === id} onPress={onPress} className={style.button}>
                    {label}
                  </CueButton>
                  <span className={style.count}>
                    {shown.counts[id] ?? 0}
                    {page.unit}
                  </span>
                  {shown.pressed?.button === id && (
                    <Chip
                      tone={shown.pressed.by === 'ai' ? 'tool' : 'neutral'}
                      size="sm"
                      icon={<MousePointerClick size={11} aria-hidden="true" />}
                    >
                      {shown.pressed.by === 'ai'
                        ? translate({
                            id: 'aiChatSimulator.page.pressedByAi',
                            message: 'AI가 누름',
                          })
                        : translate({
                            id: 'aiChatSimulator.page.pressedByMe',
                            message: '내가 누름',
                          })}
                    </Chip>
                  )}
                </li>
              ))}
            </ul>
            <div className={style.note} aria-live="polite">
              {shown.note && (
                <Chip tone={shown.note.tone} icon>
                  {shown.note.text}
                </Chip>
              )}
            </div>
            {point && (
              <span
                className={clsx(style.cursor, clicked && style.clicked)}
                style={point}
                aria-hidden="true"
              >
                {clicked && <span className={style.click} />}
                <MousePointer2 size={18} />
                <span className={style.cursorTag}>AI</span>
              </span>
            )}
          </>
        ) : (
          <p className={style.empty}>{page.empty}</p>
        )}
      </div>
      <Counters className={style.counts}>
        <Counter
          label={translate({ id: 'aiChatSimulator.page.presses', message: '내가 눌러 본 횟수' })}
          value={presses}
        />
        <Counter
          label={translate({
            id: 'aiChatSimulator.page.reports',
            message: '안 된다고 알려 준 횟수',
          })}
          value={reports}
        />
      </Counters>
    </SideWindow>
  );
};
