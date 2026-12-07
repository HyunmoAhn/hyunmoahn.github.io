import { Plug } from 'lucide-react';
import { translate } from '@docusaurus/Translate';
import { ShownStep } from '../../playback/usePlayback';
import { ConnectStep } from '../../types';
import { Card, CardBody, CardList } from '../../ui';
import { ApprovalRow } from './ApprovalRow';

interface ConnectCardProps {
  step: ConnectStep;
  approval?: ShownStep['approval'];
}

/**
 * A service asking to be connected: the account the reader signs in with and what the AI may do
 * there. It waits until the reader allows it, like the consent screen of a real connection, and then
 * shows that it is connected in place of the button.
 */
export const ConnectCard = ({ step, approval }: ConnectCardProps) => {
  const waiting = approval?.waiting ?? false;

  return (
    <Card
      icon={Plug}
      title={translate(
        { id: 'aiChatSimulator.connect.title', message: '{service} 연결' },
        { service: step.service },
      )}
      tone={waiting ? 'primary' : 'plain'}
    >
      {step.account && (
        <CardBody>
          {translate(
            { id: 'aiChatSimulator.connect.account', message: '{account} 계정으로 로그인' },
            { account: step.account },
          )}
        </CardBody>
      )}
      <CardList>
        {step.grants.map((grant) => (
          <li key={grant}>{grant}</li>
        ))}
      </CardList>
      <ApprovalRow
        question={translate({
          id: 'aiChatSimulator.connect.question',
          message: 'AI가 이 일을 하도록 허용할까요?',
        })}
        choices={[
          {
            label: translate({ id: 'aiChatSimulator.connect.allow', message: '허용' }),
            scripted: true,
          },
        ]}
        waiting={waiting}
        canAnswer={approval?.canAnswer ?? false}
        onAnswer={approval?.onAnswer}
        done={translate({ id: 'aiChatSimulator.connect.done', message: '연결했습니다' })}
      />
    </Card>
  );
};
