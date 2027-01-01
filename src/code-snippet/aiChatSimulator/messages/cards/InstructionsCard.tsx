import { FileText } from 'lucide-react';
import { translate } from '@docusaurus/Translate';
import { InstructionsStep } from '../../types';
import { Card, CardList } from '../../ui';

/** An instruction file the AI reads when a chat starts. */
export const InstructionsCard = ({ step }: { step: InstructionsStep }) => (
  <Card
    icon={FileText}
    title={translate(
      { id: 'aiChatSimulator.instructions.title', message: '{fileName} 파일을 읽었습니다' },
      { fileName: step.fileName },
    )}
    tone="primary"
    wide
  >
    <CardList>
      {step.lines.map((line) => (
        <li key={line}>{line}</li>
      ))}
    </CardList>
  </Card>
);
