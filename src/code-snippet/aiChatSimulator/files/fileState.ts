import { ShownStep } from '../playback/usePlayback';
import { CheckStep, FileContent, FileLine, FileSegment } from '../types';

/** A line of a file against the file before the AI's edit. `changed` is a word-processor edit: only the new line shows. */
export interface DiffRow {
  line: FileLine;
  change?: 'added' | 'removed' | 'changed';
}

export interface FileView {
  path: string;
  lines: FileLine[];
  /** Set once the AI has rewritten the file: the lines against the file before its edit. */
  diff?: DiffRow[];
}

/** What a tab in the file pane stands for: a file at the top level, or a folder and its files. */
export interface FolderEntry {
  kind: 'folder';
  name: string;
  files: FileView[];
}
export type Entry = { kind: 'file'; file: FileView } | FolderEntry;

export interface FilePaneState {
  files: FileView[];
  /** Pastes the reader has done by hand. Copying alone moves nothing. */
  transfers: number;
  /** The last check the reader did, with its result. Cleared once a file changes after it. */
  checked?: CheckStep;
  /** The file the last step touched; the pane shows it unless the reader picks another. */
  lastPath?: string;
}

/** The folder a path is in, if any. Folders are one level deep. */
export const folderOf = (path: string) => (path.includes('/') ? path.split('/')[0] : undefined);

/** The file's name without its folder. */
export const nameOf = (path: string) => path.slice(path.indexOf('/') + 1);

/** Files with a folder in their path are grouped under it, at the place the folder's first file has. */
export const groupEntries = (files: FileView[]): Entry[] => {
  const entries: Entry[] = [];
  files.forEach((file) => {
    const folder = folderOf(file.path);
    if (!folder) return entries.push({ kind: 'file', file });
    const existing = entries.find((entry) => entry.kind === 'folder' && entry.name === folder);
    if (existing?.kind === 'folder') existing.files.push(file);
    else entries.push({ kind: 'folder', name: folder, files: [file] });
  });
  return entries;
};

const segmentsOf = (line: FileLine): FileSegment[] =>
  typeof line === 'string' ? [{ text: line }] : line;

/** Lines are equal when their text and their highlights are. */
const lineKey = (line: FileLine) =>
  segmentsOf(line)
    .map(({ text, mark }) => `${mark ?? ''}\u0000${text}`)
    .join('\u0001');

/** Line diff by longest common subsequence. The files are a few lines long. */
export const diffLines = (before: FileLine[], after: FileLine[]): DiffRow[] => {
  const a = before.map(lineKey);
  const b = after.map(lineKey);
  const n = a.length;
  const m = b.length;
  const common = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      common[i][j] =
        a[i] === b[j] ? common[i + 1][j + 1] + 1 : Math.max(common[i + 1][j], common[i][j + 1]);
    }
  }

  const result: DiffRow[] = [];
  let i = 0;
  let j = 0;
  while (i < n || j < m) {
    if (i < n && j < m && a[i] === b[j]) {
      result.push({ line: after[j] });
      i++;
      j++;
    } else if (i < n && (j === m || common[i + 1][j] >= common[i][j + 1])) {
      // Removed lines go first, so a changed line reads old then new.
      result.push({ line: before[i], change: 'removed' });
      i++;
    } else {
      result.push({ line: after[j], change: 'added' });
      j++;
    }
  }
  return result;
};

/**
 * For documents: a run of removed lines right before a run of added lines is the same lines
 * edited, so each pair becomes one `changed` row with the new line. Lines left over stay as they are.
 */
export const pairChanges = (rows: DiffRow[]): DiffRow[] => {
  const result: DiffRow[] = [];
  let i = 0;
  while (i < rows.length) {
    if (rows[i].change !== 'removed') {
      result.push(rows[i++]);
      continue;
    }
    let removedEnd = i;
    while (rows[removedEnd]?.change === 'removed') removedEnd++;
    let addedEnd = removedEnd;
    while (rows[addedEnd]?.change === 'added') addedEnd++;
    const removed = rows.slice(i, removedEnd);
    const added = rows.slice(removedEnd, addedEnd);
    const paired = Math.min(removed.length, added.length);
    result.push(
      ...added.slice(0, paired).map(({ line }): DiffRow => ({ line, change: 'changed' })),
      ...removed.slice(paired),
      ...added.slice(paired),
    );
    i = addedEnd;
  }
  return result;
};

/** Word documents show edits in place, like a word processor; text files show them as a diff. */
export const isDocument = (path: string) => path.endsWith('.docx');

/**
 * What the file pane shows after the steps on screen. A file marked absent shows up once a paste
 * or an AI edit writes it. Pastes replace a file without marking it,
 * the way an editor does; the AI's edits are marked against the file before them, the way an AI
 * app shows its changes. An edit that waits for approval changes nothing until it is allowed.
 * Documents mark only the AI's last edit, the way a word processor shows the latest revision.
 */
export const getFilePaneState = (files: FileContent[], shown: ShownStep[]): FilePaneState => {
  const current = new Map(files.map((file) => [file.path, file.lines]));
  const present = new Set(files.filter((file) => !file.absent).map((file) => file.path));
  const beforeAi = new Map<string, FileLine[]>();
  let transfers = 0;
  let checked: CheckStep | undefined;
  let lastPath: string | undefined;
  const change = (path: string, lines: FileLine[]) => {
    current.set(path, lines);
    present.add(path);
    lastPath = path;
    checked = undefined;
  };

  shown.forEach(({ step, approval }) => {
    switch (step.kind) {
      case 'copy':
        if ('file' in step.from) lastPath = step.from.file;
        break;
      case 'paste':
        transfers++;
        if (step.into !== 'chat') change(step.into.path, step.into.lines);
        break;
      case 'tool':
        if (approval?.waiting) break;
        step.edits?.forEach(({ path, lines }) => {
          if (!beforeAi.has(path) || isDocument(path)) beforeAi.set(path, current.get(path) ?? []);
          change(path, lines);
        });
        break;
      case 'check':
        checked = step;
        break;
    }
  });

  return {
    files: files
      .filter(({ path }) => present.has(path))
      .map(({ path }) => {
        const lines = current.get(path) ?? [];
        const before = beforeAi.get(path);
        const diff = before && diffLines(before, lines);
        return { path, lines, diff: diff && isDocument(path) ? pairChanges(diff) : diff };
      }),
    transfers,
    checked,
    lastPath,
  };
};
