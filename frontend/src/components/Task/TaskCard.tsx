import React from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Calendar, MessageSquare, GripVertical, Clock } from 'lucide-react';
import { Task } from '../../types';
import { format, isPast, parseISO } from 'date-fns';
import { id as idLocale } from 'date-fns/locale';

const PRIORITY_MAP = {
  low:    { label: 'Rendah',  cls: 'badge-priority-low' },
  medium: { label: 'Sedang', cls: 'badge-priority-medium' },
  high:   { label: 'Tinggi', cls: 'badge-priority-high' },
  urgent: { label: 'Urgent', cls: 'badge-priority-urgent' },
};

interface TaskCardProps {
  task: Task;
  onClick: (task: Task) => void;
}

export default function TaskCard({ task, onClick }: TaskCardProps) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: task.id,
    data: { type: 'task', task },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.4 : 1,
  };

  const isOverdue = task.due_date && isPast(parseISO(task.due_date)) && task.status !== 'done';
  const priority = PRIORITY_MAP[task.priority];

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="task-card card p-3.5 cursor-pointer group"
      onClick={() => onClick(task)}
    >
      {/* Drag handle */}
      <div
        {...attributes}
        {...listeners}
        className="absolute -left-1 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity cursor-grab active:cursor-grabbing p-1 text-slate-300 hover:text-slate-500"
        onClick={(e) => e.stopPropagation()}
      >
        <GripVertical size={14} />
      </div>

      {/* Priority badge */}
      <div className="flex items-center justify-between mb-2">
        <span className={priority.cls}>{priority.label}</span>
        {task.due_date && (
          <div className={`flex items-center gap-1 text-xs ${isOverdue ? 'text-red-500 font-medium' : 'text-slate-400'}`}>
            <Clock size={11} />
            {format(parseISO(task.due_date), 'd MMM', { locale: idLocale })}
          </div>
        )}
      </div>

      {/* Title */}
      <p className="text-sm font-semibold text-slate-800 leading-snug mb-3 line-clamp-2">{task.title}</p>

      {/* Footer */}
      <div className="flex items-center justify-between">
        {task.assigned_to_name ? (
          <div className="flex items-center gap-1.5">
            <div className="w-6 h-6 rounded-full bg-indigo-100 flex items-center justify-center">
              <span className="text-indigo-700 font-bold text-xs">{task.assigned_to_name[0]}</span>
            </div>
            <span className="text-xs text-slate-500 truncate max-w-[90px]">{task.assigned_to_name}</span>
          </div>
        ) : (
          <span className="text-xs text-slate-300">Belum ditugaskan</span>
        )}
      </div>
    </div>
  );
}
