import { ShieldCheck, ShieldX, Wrench } from 'lucide-react';
import { translate } from '@docusaurus/Translate';
import { ShownStep } from '../../playback/usePlayback';
import { ToolStep } from '../../types';
import { Card, CardBody, CardStatus, Chip, ChipTone } from '../../ui';
import { ApprovalRow } from './ApprovalRow';

interface ToolCardProps {
  step: ToolStep;
  approval?: ShownStep['approval'];
}

const choices = () =>
  [
    { value: 'allow', label: translate({ id: 'aiChatSimulator.tool.allow', message: '승인' }) },
    { value: 'deny', label: translate({ id: 'aiChatSimulator.tool.deny', message: '거절' }) },
  ] as const;

const AUTO_TONE: Record<NonNullable<ToolStep['auto']>, ChipTone> = {
  free: 'good',
  allowed: 'good',
  blocked: 'bad',
};

const autoLabel = (auto: NonNullable<ToolStep['auto']>) => {
  switch (auto) {
    case 'free':
      return translate({
        id: 'aiChatSimulator.tool.auto.free',
        message: '작업 폴더 안의 일 · 승인 없이 실행',
      });
    case 'allowed':
      return translate({
        id: 'aiChatSimulator.tool.auto.allowed',
        message: '자동 모드에서 확인 후 실행',
      });
    case 'blocked':
      return translate({
        id: 'aiChatSimulator.tool.auto.blocked',
        message: '자동 모드에서 차단함',
      });
  }
};

/**
 * The AI using a connected tool. A call that changes something outside asks the reader first, or in
 * auto mode shows whether auto mode let it run.
 */
export const ToolCard = ({ step, approval }: ToolCardProps) => {
  const waiting = approval?.waiting ?? false;

  return (
    <Card
      icon={Wrench}
      title={`${step.tool} · ${step.action}`}
      tone={step.highlight ? 'tool' : waiting ? 'primary' : 'plain'}
    >
      {step.approval && (
        <ApprovalRow
          question={step.approval.question}
          choices={choices().map(({ value, label }) => ({
            label,
            scripted: value === step.approval?.answer,
          }))}
          waiting={waiting}
          canAnswer={approval?.canAnswer ?? false}
          onAnswer={approval?.onAnswer}
          done={
            step.approval.answer === 'allow'
              ? translate({ id: 'aiChatSimulator.tool.allowed', message: '승인함' })
              : translate({ id: 'aiChatSimulator.tool.denied', message: '거절함' })
          }
          refused={step.approval.answer === 'deny'}
        />
      )}
      {step.auto && (
        <CardStatus>
          <Chip
            tone={AUTO_TONE[step.auto]}
            icon={
              step.auto === 'blocked' ? (
                <ShieldX size={13} aria-hidden="true" />
              ) : (
                <ShieldCheck size={13} aria-hidden="true" />
              )
            }
          >
            {autoLabel(step.auto)}
          </Chip>
        </CardStatus>
      )}
      {step.load && (
        <CardStatus>
          <Chip tone={step.load.rows > 0 ? 'bad' : 'good'}>{step.load.note}</Chip>
        </CardStatus>
      )}
      {step.page?.note?.tone === 'bad' && !waiting && (
        <CardStatus>
          <Chip tone="bad" icon>
            {step.page.note.text}
          </Chip>
        </CardStatus>
      )}
      <CardBody>
        {waiting
          ? translate({ id: 'aiChatSimulator.tool.waiting', message: '승인을 기다리는 중…' })
          : `→ ${step.result}`}
      </CardBody>
    </Card>
  );
};
