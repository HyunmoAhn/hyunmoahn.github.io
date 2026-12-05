import { useEffect, useState } from 'react';
import clsx from 'clsx';
import { Check, ChevronLeft, ClipboardPaste, Copy, FileText, Folder, X } from 'lucide-react';
import { translate } from '@docusaurus/Translate';
import { ReaderAction } from '../playback/readerAction';
import { FileLine } from '../types';
import badge from '../messages/AssistantMessage.module.scss';
import motion from '../shared/motion.module.scss';
import titleBar from '../titlebar/TitleBar.module.scss';
import {
  DiffRow,
  Entry,
  FolderEntry,
  FilePaneState,
  FileView,
  folderOf,
  groupEntries,
  isDocument,
  nameOf,
} from './fileState';
import style from './FilePane.module.scss';

interface FilePaneProps {
  folder?: string;
  state: FilePaneState;
  action: ReaderAction | undefined;
  /** Shows the copy and paste buttons. Only the web chat needs them. */
  canTransfer: boolean;
  /** Label of the check button, if the scenario has one. */
  checkButton?: string;
  onAct: () => void;
}

/** The file the reader's next step is about, if it is in the file pane. */
const calledPath = (action: ReaderAction | undefined) => {
  if (action?.type === 'copy' && 'file' in action.step.from) return action.step.from.file;
  if (action?.type === 'paste' && action.step.into !== 'chat') return action.step.into.path;
  return undefined;
};

/** Prose wraps like in a notes app; code keeps its lines, like in an editor. */
const isProse = (path: string) => /\.(md|txt)$/.test(path) || isDocument(path);

/** What the body shows: one file, or the list of the files in a folder. */
type View = { path: string } | { folder: string };

const viewKey = (view: View) => ('path' in view ? view.path : `${view.folder}/`);

/** The tab a view belongs to: a file stays under its folder's tab. */
const tabOf = (view: View) => ('folder' in view ? view.folder : (folderOf(view.path) ?? view.path));

const entryTab = (entry: Entry) => (entry.kind === 'folder' ? entry.name : entry.file.path);

const entryView = (entry: Entry): View =>
  entry.kind === 'folder' ? { folder: entry.name } : { path: entry.file.path };

const LineText = ({ line }: { line: FileLine }) => {
  if (typeof line === 'string') return <>{line || ' '}</>;
  return (
    <>
      {line.map(({ text, mark }, i) => (
        <span key={i} className={mark && style[mark]}>
          {text}
        </span>
      ))}
    </>
  );
};

const Lines = ({ file }: { file: FileView }) => {
  const rows: DiffRow[] = file.diff ?? file.lines.map((line) => ({ line }));
  let number = 0;
  return (
    <ol className={clsx(style.lines, isProse(file.path) ? style.prose : style.code)}>
      {rows.map((row, i) => {
        if (row.change !== 'removed') number++;
        return (
          <li key={i} className={row.change && style[row.change]}>
            <span className={style.number} aria-hidden="true">
              {row.change === 'removed' ? '−' : number}
            </span>
            <span className={style.text}>
              <LineText line={row.line} />
            </span>
          </li>
        );
      })}
    </ol>
  );
};

const FileList = ({
  folder,
  files,
  onOpen,
}: {
  folder: string;
  files: FileView[];
  onOpen: (path: string) => void;
}) => (
  <ul className={style.fileList} aria-label={folder}>
    {files.map(({ path, diff }) => (
      <li key={path}>
        <button type="button" className={style.fileItem} onClick={() => onOpen(path)}>
          <FileText size={14} aria-hidden="true" />
          <span className={style.fileName}>{nameOf(path)}</span>
          {diff && <span className={style.dot} aria-hidden="true" />}
        </button>
      </li>
    ))}
  </ul>
);

/**
 * The reader's own files, next to the chat. In a web chat the reader carries text between the two
 * by hand; a desktop app rewrites the files itself and marks what it changed.
 */
export const FilePane = ({
  folder,
  state,
  action,
  canTransfer,
  checkButton,
  onAct,
}: FilePaneProps) => {
  const called = calledPath(action);
  // A paste into a file that is not there yet goes into a new, empty file.
  const files =
    called && !state.files.some(({ path }) => path === called)
      ? [...state.files, { path: called, lines: [''] }]
      : state.files;
  const entries = groupEntries(files);
  const path = called ?? state.lastPath;
  const focus: View | undefined = path ? { path } : entries[0] && entryView(entries[0]);
  // The reader can open another tab; the pane follows the scenario again when its focus moves.
  const [picked, setPicked] = useState<View>();
  const focusKey = focus && viewKey(focus);
  useEffect(() => setPicked(undefined), [focusKey]);
  const shown = picked ?? focus;
  const file = shown && 'path' in shown ? files.find((f) => f.path === shown.path) : undefined;
  const tab = shown && tabOf(shown);
  const group = entries.find(
    (entry): entry is FolderEntry => entry.kind === 'folder' && entry.name === tab,
  );
  const edited = files.filter(({ diff }) => diff).length;

  const copyLabel = translate({ id: 'aiChatSimulator.files.copy', message: '전체 복사' });
  const pasteLabel = translate({ id: 'aiChatSimulator.files.paste', message: '붙여넣기' });

  return (
    <section
      className={style.pane}
      aria-label={translate({ id: 'aiChatSimulator.files.ariaLabel', message: '내 파일' })}
    >
      <div className={clsx(titleBar.titleBar, style.titleBar)}>
        <span className={titleBar.lights} aria-hidden="true">
          <span className={titleBar.close} />
          <span className={titleBar.minimize} />
          <span className={titleBar.zoom} />
        </span>
        <span className={titleBar.title}>
          {folder ?? translate({ id: 'aiChatSimulator.files.ariaLabel', message: '내 파일' })}
        </span>
      </div>
      <div className={style.tabs} role="tablist">
        {entries.map((entry) => {
          const key = entryTab(entry);
          const active = key === tab;
          const changed =
            entry.kind === 'folder' ? entry.files.some(({ diff }) => diff) : entry.file.diff;
          return (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={active}
              aria-label={
                entry.kind === 'folder'
                  ? translate(
                      {
                        id: 'aiChatSimulator.files.folderTab',
                        message: '{folder} 폴더, 파일 {count}개',
                      },
                      { folder: entry.name, count: entry.files.length },
                    )
                  : undefined
              }
              className={clsx(style.tab, active && style.active)}
              onClick={() => setPicked(entryView(entry))}
            >
              {entry.kind === 'folder' && <Folder size={13} aria-hidden="true" />}
              {key}
              {entry.kind === 'folder' && (
                <span className={style.tabCount} aria-hidden="true">
                  {entry.files.length}
                </span>
              )}
              {changed && <span className={style.dot} aria-hidden="true" />}
            </button>
          );
        })}
      </div>
      {group && file && (
        <div className={style.breadcrumb}>
          <button
            type="button"
            className={style.back}
            aria-label={translate(
              { id: 'aiChatSimulator.files.back', message: '{folder} 목록으로' },
              { folder: group.name },
            )}
            onClick={() => setPicked({ folder: group.name })}
          >
            <ChevronLeft size={13} aria-hidden="true" />
            {group.name}
          </button>
          <span aria-hidden="true">›</span>
          <span className={style.crumbName}>{nameOf(file.path)}</span>
        </div>
      )}
      {(canTransfer || checkButton) && (
        <div className={style.toolbar}>
          {canTransfer && (
            <>
              <button
                type="button"
                className={clsx(
                  style.tool,
                  action?.type === 'copy' && called && [motion.attention, style.called],
                )}
                onClick={action?.type === 'copy' && called ? onAct : undefined}
                aria-disabled={!(action?.type === 'copy' && called)}
              >
                <Copy size={13} />
                {copyLabel}
              </button>
              <button
                type="button"
                className={clsx(
                  style.tool,
                  action?.type === 'paste' && called && [motion.attention, style.called],
                )}
                onClick={action?.type === 'paste' && called ? onAct : undefined}
                aria-disabled={!(action?.type === 'paste' && called)}
              >
                <ClipboardPaste size={13} />
                {pasteLabel}
              </button>
            </>
          )}
          {checkButton && (
            <button
              type="button"
              className={clsx(
                style.tool,
                style.end,
                action?.type === 'check' && [motion.attention, style.called],
              )}
              onClick={action?.type === 'check' ? onAct : undefined}
              aria-disabled={action?.type !== 'check'}
            >
              <Check size={13} />
              {checkButton}
            </button>
          )}
        </div>
      )}
      <div className={style.body}>
        {group && shown && 'folder' in shown && (
          <FileList
            folder={group.name}
            files={group.files}
            onOpen={(path) => setPicked({ path })}
          />
        )}
        {file && <Lines file={file} />}
      </div>
      <div className={style.footer}>
        <span className={style.counts}>
          <span>
            {translate({ id: 'aiChatSimulator.files.transfers', message: '직접 옮긴 횟수' })}{' '}
            <strong className={clsx(style.count, state.transfers > 0 && style.counted)}>
              {state.transfers}
            </strong>
          </span>
          {edited > 0 && (
            <span>
              {translate({ id: 'aiChatSimulator.files.edited', message: 'AI가 고친 파일' })}{' '}
              <strong className={clsx(style.count, style.edited)}>{edited}</strong>
            </span>
          )}
        </span>
        <span className={style.results}>
          {state.checked?.checks?.map((text) => (
            <span key={text} className={clsx(badge.badge, badge.check, motion.enter)}>
              <Check size={12} />
              {text}
            </span>
          ))}
          {state.checked?.issues?.map((text) => (
            <span key={text} className={clsx(badge.badge, badge.issue, motion.enter)}>
              <X size={12} />
              {text}
            </span>
          ))}
        </span>
      </div>
    </section>
  );
};
