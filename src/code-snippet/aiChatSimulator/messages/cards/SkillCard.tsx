import { FilePlus, Package } from 'lucide-react';
import { translate } from '@docusaurus/Translate';
import { SkillStep } from '../../types';
import { Card, CardBody, CardList, CardStatus, Chip } from '../../ui';

const howLabel = (how: Exclude<SkillStep['how'], 'wrote'>) =>
  how === 'called'
    ? translate({ id: 'aiChatSimulator.skill.called', message: '내가 직접 호출했습니다' })
    : translate({ id: 'aiChatSimulator.skill.picked', message: 'AI가 스스로 골랐습니다' });

/**
 * A skill in the chat. While the AI makes one, each file it puts into the skill's folder is a card
 * that says what the file holds. Later, the skill the AI uses for the work and the steps it lists, with
 * who brought the skill in: the reader or the AI.
 */
export const SkillCard = ({ step }: { step: SkillStep }) => {
  if (step.how === 'wrote') {
    return (
      <Card
        icon={FilePlus}
        title={translate(
          { id: 'aiChatSimulator.skill.wrote', message: '{file} 파일을 만들었습니다' },
          { file: `${step.name}/${step.file?.name ?? ''}` },
        )}
        tone="primary"
        wide
      >
        {step.file && (
          <CardStatus>
            <Chip tone="neutral">{step.file.kind}</Chip>
          </CardStatus>
        )}
        {step.when && (
          <CardBody>
            {translate({ id: 'aiChatSimulator.skill.when', message: '언제 쓰는지' })} · {step.when}
          </CardBody>
        )}
        <CardList ordered={step.when !== undefined}>
          {step.lines.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </CardList>
      </Card>
    );
  }

  return (
    <Card
      icon={Package}
      title={translate(
        { id: 'aiChatSimulator.skill.used', message: '{name} 스킬을 사용합니다' },
        { name: step.name },
      )}
      tone="primary"
      wide
    >
      <CardStatus>
        <Chip tone={step.how === 'picked' ? 'tool' : 'neutral'}>{howLabel(step.how)}</Chip>
      </CardStatus>
      <CardList ordered>
        {step.lines.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </CardList>
    </Card>
  );
};
