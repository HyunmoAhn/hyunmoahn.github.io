import { List, LucideIcon, MessageSquare, Package, Settings2, SquareTerminal } from 'lucide-react';
import { translate } from '@docusaurus/Translate';
import { PromptLayer, PromptLayersData } from '../types';
import { Chip, FigurePanel, Legend, SurfaceTone } from '../ui';
import { PromptLines, PromptPart, PromptStack } from './PromptStack';
import style from './PromptLayers.module.scss';

interface PromptLayersProps {
  data: PromptLayersData;
}

/** How each kind of layer is drawn: a base layer is gray, the reader's is theirs, a skill's is the tool color. */
const LOOK: Record<
  Exclude<PromptLayer['from'], 'empty'>,
  { icon: LucideIcon; tone: SurfaceTone; border: 'none' | 'solid' }
> = {
  base: { icon: Settings2, tone: 'muted', border: 'none' },
  list: { icon: List, tone: 'tool', border: 'solid' },
  me: { icon: MessageSquare, tone: 'primary', border: 'solid' },
  skill: { icon: Package, tone: 'tool', border: 'solid' },
  code: { icon: SquareTerminal, tone: 'good', border: 'solid' },
};

const Layer = ({ layer }: { layer: PromptLayer }) => {
  if (layer.from === 'empty') {
    return (
      <PromptPart border="dashed" empty>
        {layer.title}
      </PromptPart>
    );
  }
  const { icon, tone, border } = LOOK[layer.from];
  return (
    <PromptPart
      tone={tone}
      border={border}
      icon={icon}
      title={layer.title}
      tag={
        layer.tag && (
          <Chip tone="neutral" size="sm">
            {layer.tag}
          </Chip>
        )
      }
    >
      {layer.text && <strong className={style.text}>{layer.text}</strong>}
      {layer.lines && <PromptLines lines={layer.lines} />}
    </PromptPart>
  );
};

/**
 * Everything the AI gets for two requests, side by side: one that has nothing to do with a skill
 * and one that fits it. The top layers are the same on both sides; the skill's steps and its
 * code's result are there only where the AI used the skill. Nothing plays or can be pressed.
 */
export const PromptLayers = ({ data }: PromptLayersProps) => (
  <FigurePanel className={style.layers}>
    <div className={style.sides}>
      {data.sides.map((side) => (
        <section key={side.title} className={style.side} aria-label={side.title}>
          <header className={style.header}>
            <strong>{side.title}</strong>
            <Chip tone={side.loaded ? 'tool' : 'neutral'} size="sm">
              {side.verdict}
            </Chip>
          </header>
          <PromptStack
            label={translate({
              id: 'aiChatSimulator.promptCompare.received',
              message: 'AI가 받는 것',
            })}
            className={style.stack}
          >
            {side.layers.map((layer) => (
              <Layer key={layer.title} layer={layer} />
            ))}
          </PromptStack>
        </section>
      ))}
    </div>
    <Legend
      items={[
        { label: data.legend.base, swatch: style.baseSwatch },
        { label: data.legend.me, swatch: style.meSwatch },
        { label: data.legend.skill, swatch: style.skillSwatch },
        { label: data.legend.code, swatch: style.codeSwatch },
      ]}
    />
  </FigurePanel>
);
