import { MessageSquare } from 'lucide-react';
import { TaskBriefData } from '../types';
import { FigurePanel, IconLabel, Surface } from '../ui';
import style from './TaskBrief.module.scss';

interface TaskBriefProps {
  data: TaskBriefData;
}

/**
 * The work a scenario hands out, one card per chat, to read before playing it. Each card names
 * that chat's work in a few words, or lists it in order when one chat gets several.
 */
export const TaskBrief = ({ data }: TaskBriefProps) => (
  <FigurePanel className={style.brief} note={data.note}>
    <div className={style.cards}>
      {data.chats.map((chat) => (
        <Surface key={chat.label} className={style.card}>
          <IconLabel icon={MessageSquare} size="sm" muted>
            {chat.label}
          </IconLabel>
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
        </Surface>
      ))}
    </div>
  </FigurePanel>
);
