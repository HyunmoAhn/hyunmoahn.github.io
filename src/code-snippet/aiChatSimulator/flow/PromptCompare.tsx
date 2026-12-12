import { useState } from 'react';
import clsx from 'clsx';
import { ArrowDown, FileText, MessageSquare, Settings2 } from 'lucide-react';
import { translate } from '@docusaurus/Translate';
import { PromptCompareData } from '../types';
import { Chip, FigurePanel, IconLabel, Legend, Surface } from '../ui';
import style from './PromptCompare.module.scss';

interface PromptCompareProps {
  data: PromptCompareData;
}

/**
 * The same request sent in a chat without an instruction file and in one with it, side by side.
 * Each side shows what the reader typed on top and what the AI gets below: without the file the AI
 * gets the request alone, and with it the app adds the file's rules in front of the message. The
 * reader picks which chat to look at; the first one is on screen from the start, and nothing moves
 * until a button is pressed.
 */
export const PromptCompare = ({ data }: PromptCompareProps) => {
  const [picked, setPicked] = useState(0);
  const chat = data.chats[picked];
  const { none, file } = data.sides;

  const pickLabel = translate({ id: 'aiChatSimulator.promptCompare.pick', message: '보낼 채팅' });
  const typedLabel = translate({
    id: 'aiChatSimulator.promptCompare.typed',
    message: '내가 적은 것',
  });
  const receivedLabel = translate({
    id: 'aiChatSimulator.promptCompare.received',
    message: 'AI가 받는 것',
  });

  /** What the reader typed: the request alone, on both sides. */
  const typed = (
    <div className={style.block}>
      <span className={style.label}>{typedLabel}</span>
      <Surface tone="primary" border="solid" className={style.part}>
        <strong className={style.request}>{chat.request}</strong>
      </Surface>
    </div>
  );

  const base = (
    <Surface className={style.part}>
      <IconLabel icon={Settings2} size="sm" muted>
        {data.base}
      </IconLabel>
    </Surface>
  );

  /** The reader's message as the AI gets it. */
  const message = (
    <Surface tone="primary" border="solid" className={style.part}>
      <span className={style.partHead}>
        <IconLabel icon={MessageSquare} size="sm" muted>
          {translate({ id: 'aiChatSimulator.promptCompare.message', message: '내 메시지' })}
        </IconLabel>
        <Chip tone="neutral" size="sm">
          {translate({ id: 'aiChatSimulator.promptCompare.byMe', message: '내가 적음' })}
        </Chip>
      </span>
      <strong className={style.request}>{chat.request}</strong>
    </Surface>
  );

  const pass = (text: string) => (
    <p className={style.pass}>
      <ArrowDown size={14} aria-hidden="true" />
      {text}
    </p>
  );

  return (
    <FigurePanel className={style.compare}>
      <div className={style.picker} role="group" aria-label={pickLabel}>
        <span className={style.pickLabel}>{pickLabel}</span>
        {data.chats.map(({ label }, index) => (
          <button
            key={label}
            type="button"
            className={clsx(style.pick, index === picked && style.picked)}
            aria-pressed={index === picked}
            onClick={() => setPicked(index)}
          >
            {label}
          </button>
        ))}
      </div>
      <div className={style.sides}>
        <section className={style.side} aria-label={none.title}>
          <header className={style.header}>
            <strong>{none.title}</strong>
            <Chip tone="bad" size="sm" icon>
              {none.verdict}
            </Chip>
          </header>
          {typed}
          {pass(none.pass)}
          <div className={style.block}>
            <span className={style.label}>{receivedLabel}</span>
            {base}
            <Surface border="dashed" className={clsx(style.part, style.empty)}>
              {none.empty}
            </Surface>
            {message}
          </div>
        </section>
        <section className={style.side} aria-label={file.title}>
          <header className={style.header}>
            <strong>{file.title}</strong>
            <Chip tone="good" size="sm" icon>
              {file.verdict}
            </Chip>
          </header>
          {typed}
          {pass(file.pass)}
          <div className={style.block}>
            <span className={style.label}>{receivedLabel}</span>
            {base}
            <Surface tone="tool" border="solid" className={style.part}>
              <span className={style.partHead}>
                <IconLabel icon={FileText} size="sm" muted>
                  {data.fileName}
                </IconLabel>
                <Chip tone="tool" size="sm">
                  {translate({ id: 'aiChatSimulator.promptCompare.byApp', message: '앱이 붙임' })}
                </Chip>
              </span>
              <ul className={style.rules}>
                {data.rules.map((rule) => (
                  <li key={rule}>{rule}</li>
                ))}
              </ul>
            </Surface>
            {message}
          </div>
        </section>
      </div>
      <Legend
        items={[
          { label: data.legend.me, swatch: style.meSwatch },
          { label: data.legend.app, swatch: style.appSwatch },
          { label: data.legend.base, swatch: style.baseSwatch },
        ]}
      />
    </FigurePanel>
  );
};
