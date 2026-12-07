import { LegendItem, SurfaceTone } from '../aiChatSimulator/ui';
import { CacheState, StateLabels } from './types';
import style from './states.module.scss';

/** The Surface tone each cache state is drawn in, in every figure of the post. */
export const STATE_TONE: Record<CacheState, SurfaceTone> = {
  read: 'good',
  write: 'warn',
  plain: 'muted',
};

/** The tone of the tokens the model writes, where a figure shows them beside the input. */
export const OUTPUT_TONE: SurfaceTone = 'tool';

export const outputSwatch = style.output;

export const stateLegend = (labels: StateLabels, states: CacheState[]): LegendItem[] =>
  states.map((state) => ({ label: labels[state], swatch: style[state] }));
