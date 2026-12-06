import { useEffect, useState } from 'react';
import clsx from 'clsx';
import { Check, ClipboardPaste, Copy, Mail } from 'lucide-react';
import { translate } from '@docusaurus/Translate';
import { MAIL_READ_MS } from '../playback/steps';
import { Inbox } from '../types';
import { Chip, Counter, CueButton, a11y } from '../ui';
import { SideWindow } from '../titlebar/SideWindow';
import style from './InboxPane.module.scss';

interface InboxPaneProps {
  inbox: Inbox;
  /** Mails the AI has read through a tool, by id. New ones are checked off one at a time. */
  read: Set<string>;
  /** Mails the reader pasted into the chat. The AI saw their text, but never opened the inbox. */
  pasted: Set<string>;
  /** Mails a reply has gone out to. Their tag turns from asking for a reply to replied. */
  replied: Set<string>;
  /**
   * Set when the reader carries mails over by hand: every mail gets a copy button. Only `next`, the
   * mail the scenario copies next, can be pressed; `copied` are the ones already on the clipboard.
   */
  copy?: { next?: string; copied: string[]; onCopy: () => void };
}

/**
 * The reader's mail app, next to the chat. A mail the AI read through a connected tool gets a green
 * check and counts as read. A mail the reader pasted into the chat only gets a paste mark: the AI
 * saw its text, but it never read the inbox, so the count stays where it was.
 */
export const InboxPane = ({ inbox, read, pasted, replied, copy }: InboxPaneProps) => {
  // Checks go on one by one, in the order of the list, so reading looks like it takes time.
  const target = inbox.mails.filter(({ id }) => read.has(id)).map(({ id }) => id);
  const [checked, setChecked] = useState(0);
  const total = target.length;
  useEffect(() => {
    // Fewer than before means the scenario went back or restarted: follow it at once.
    if (checked > total) setChecked(total);
    if (checked >= total) return undefined;
    const timer = setTimeout(() => setChecked((count) => count + 1), MAIL_READ_MS);
    return () => clearTimeout(timer);
  }, [checked, total]);
  const shown = new Set(target.slice(0, checked));
  const seen = shown.size;

  return (
    <SideWindow
      title={inbox.title}
      ariaLabel={translate({ id: 'aiChatSimulator.inbox.ariaLabel', message: '내 메일함' })}
    >
      <ul className={style.mails}>
        {inbox.mails.map((mail) => {
          const isRead = shown.has(mail.id);
          const isNext = copy?.next === mail.id;
          const isPasted = pasted.has(mail.id);
          const isCopied = isPasted || (copy?.copied.includes(mail.id) ?? false);
          return (
            <li
              key={mail.id}
              className={clsx(style.mail, isRead && style.read, isPasted && style.pasted)}
            >
              <span className={style.mark} aria-hidden="true">
                {isRead && <Check size={12} />}
                {!isRead && isPasted && <ClipboardPaste size={11} />}
                {!isRead && !isPasted && <Mail size={11} />}
              </span>
              <span className={style.text}>
                <span className={style.subject}>{mail.subject}</span>
                <span className={style.from}>{mail.from}</span>
              </span>
              {replied.has(mail.id) ? (
                <Chip
                  tone="good"
                  variant="solid"
                  size="sm"
                  icon={<Check size={11} aria-hidden="true" />}
                >
                  {translate({ id: 'aiChatSimulator.inbox.replied', message: '답장 완료' })}
                </Chip>
              ) : (
                mail.reply && (
                  <Chip tone="warn" size="sm">
                    {translate({ id: 'aiChatSimulator.inbox.reply', message: '답장 요청' })}
                  </Chip>
                )
              )}
              {copy && (
                <CueButton cued={isNext} onPress={copy.onCopy} className={style.copy}>
                  {isCopied ? (
                    <Check size={11} aria-hidden="true" />
                  ) : (
                    <Copy size={11} aria-hidden="true" />
                  )}
                  {isCopied
                    ? translate({ id: 'aiChatSimulator.inbox.copied', message: '복사함' })
                    : translate({ id: 'aiChatSimulator.inbox.copy', message: '복사' })}
                </CueButton>
              )}
              {isRead && (
                <span className={a11y.visuallyHidden}>
                  {translate({ id: 'aiChatSimulator.inbox.readMark', message: 'AI가 읽음' })}
                </span>
              )}
            </li>
          );
        })}
      </ul>
      <div className={style.count}>
        <Counter
          label={translate({ id: 'aiChatSimulator.inbox.count', message: 'AI가 직접 읽은 메일' })}
          value={`${seen} / ${inbox.mails.length}`}
          tone="good"
          counted={seen > 0}
        />
      </div>
    </SideWindow>
  );
};
