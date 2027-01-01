import { useState } from 'react';
import clsx from 'clsx';
import { ArrowDown, FileText, MessageSquare, Settings2 } from 'lucide-react';
import { translate } from '@docusaurus/Translate';
import { PromptCompareData } from '../types';
import { Chip, FigurePanel, Legend } from '../ui';
import { PromptLines, PromptPart, PromptStack } from './PromptStack';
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

  const pickLabel = translate({ id: 'aiChatSimulator.promptCompare.pick', message: '살펴볼 채팅' });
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
    <PromptStack label={typedLabel}>
      <PromptPart tone="primary" border="solid">
        <strong className={style.request}>{chat.request}</strong>
      </PromptPart>
    </PromptStack>
  );

  const base = <PromptPart icon={Settings2} title={data.base} />;

  /** The reader's message as the AI gets it. */
  const message = (
    <PromptPart
      tone="primary"
      border="solid"
      icon={MessageSquare}
      title={translate({ id: 'aiChatSimulator.promptCompare.message', message: '내 메시지' })}
      tag={
        <Chip tone="neutral" size="sm">
          {translate({ id: 'aiChatSimulator.promptCompare.byMe', message: '내가 적음' })}
        </Chip>
      }
    >
      <strong className={style.request}>{chat.request}</strong>
    </PromptPart>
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
          <PromptStack label={receivedLabel}>
            {base}
            <PromptPart border="dashed" empty>
              {none.empty}
            </PromptPart>
            {message}
          </PromptStack>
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
          <PromptStack label={receivedLabel}>
            {base}
            <PromptPart
              tone="tool"
              border="solid"
              icon={FileText}
              title={data.fileName}
              tag={
                <Chip tone="tool" size="sm">
                  {translate({ id: 'aiChatSimulator.promptCompare.byApp', message: '앱이 붙임' })}
                </Chip>
              }
            >
              <PromptLines lines={data.rules} />
            </PromptPart>
            {message}
          </PromptStack>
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
