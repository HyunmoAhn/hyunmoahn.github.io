import clsx from 'clsx';
import { MessageSquare } from 'lucide-react';
import { TaskBriefData } from '../types';
import simulator from '../ChatSimulator.module.scss';
import style from './TaskBrief.module.scss';

interface TaskBriefProps {
  data: TaskBriefData;
}

/**
 * The work a scenario hands out, one card per chat, to read before playing it. Each card names
 * that chat's work in a few words, or lists it in order when one chat gets several.
 */
export const TaskBrief = ({ data }: TaskBriefProps) => (
  <div className={clsx(simulator.simulator, style.brief)}>
    <div className={style.cards}>
      {data.chats.map((chat) => (
        <div key={chat.label} className={style.card}>
          <span className={style.label}>
            <MessageSquare size={13} aria-hidden />
            {chat.label}
          </span>
          {typeof chat.task === 'string' ? (
            <strong className={style.task}>{chat.task}</strong>
          ) : (
            <ol className={style.tasks}>
              {chat.task.map((task) => (
                <li key={task} className={style.task}>
                  {task}
                </li>
              ))}
            </ol>
          )}
        </div>
      ))}
    </div>
    {data.note && <p className={style.note}>{data.note}</p>}
  </div>
);
