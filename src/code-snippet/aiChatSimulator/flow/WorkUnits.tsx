import clsx from 'clsx';
import { ArrowRight } from 'lucide-react';
import { WorkUnit, WorkUnitAutoCompact, WorkUnitsData, WorkUnitStep } from '../types';
import { Chip, FigurePanel, Legend, StepNumber, Surface } from '../ui';
import style from './WorkUnits.module.scss';

interface WorkUnitsProps {
  data: WorkUnitsData;
}

const isAutoCompact = (step: WorkUnitStep | WorkUnitAutoCompact): step is WorkUnitAutoCompact =>
  'autoCompact' in step;

const Unit = ({ unit, number }: { unit: WorkUnit; number: number }) => (
  <Surface as="section" className={style.unit} aria-label={unit.title}>
    <header className={style.title}>
      <StepNumber number={number} tone="strong" />
      <strong>{unit.title}</strong>
    </header>
    <ol className={style.steps}>
      {unit.steps.map((step, index) =>
        isAutoCompact(step) ? (
          <li key={index} className={style.autoCompact}>
            <span>{step.autoCompact}</span>
          </li>
        ) : (
          <Surface
            key={index}
            as="li"
            tone={step.by === 'me' ? 'primary' : 'plain'}
            border="solid"
            className={style.step}
          >
            {step.text}
          </Surface>
        ),
      )}
    </ol>
    {unit.sections.map((section) => (
      <div key={section.label} className={style.section}>
        <span className={style.label}>{section.label}</span>
        <ul className={style.items}>
          {section.items.map((item) => (
            <li key={item} className={clsx(style[section.tone])}>
              {section.tone === 'keep' ? (
                <Chip tone="good" variant="text" icon>
                  {item}
                </Chip>
              ) : (
                item
              )}
            </li>
          ))}
        </ul>
      </div>
    ))}
  </Surface>
);

/**
 * A long job in two pieces of work side by side, with the place between them where the reader
 * compacts. What the first piece leaves for the second is listed under it, so it shows why the
 * place between the two is where a summary loses least; a dashed line inside the second piece marks
 * where the app compacted on its own instead.
 */
export const WorkUnits = ({ data }: WorkUnitsProps) => (
  <FigurePanel className={style.figure}>
    <Legend
      items={[
        { label: data.legend.me, swatch: style.meSwatch },
        { label: data.legend.ai, swatch: style.aiSwatch },
        { label: data.legend.gate, swatch: style.gateSwatch },
        { label: data.legend.auto, swatch: style.autoSwatch },
      ]}
    />
    <div className={style.flow}>
      <Unit unit={data.units[0]} number={1} />
      <Surface tone="good" border="solid" className={style.gate}>
        <ArrowRight size={18} className={style.arrow} aria-hidden="true" />
        <strong className={style.gateTitle}>{data.gate.title}</strong>
        <span className={style.gateNote}>{data.gate.note}</span>
        <code className={style.command}>{data.gate.command}</code>
      </Surface>
      <Unit unit={data.units[1]} number={2} />
    </div>
  </FigurePanel>
);
