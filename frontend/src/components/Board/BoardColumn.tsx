import React, { useState } from 'react';
import { useDroppable } from '@dnd-kit/core';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { Plus, MoreHorizontal } from 'lucide-react';
import { Board, Task } from '../../types';
import TaskCard from '../Task/TaskCard';

interface BoardColumnProps {
  board: Board;
  onTaskClick: (task: Task) => void;
  onAddTask: (boardId: string, title: string) => void;
}

export default function BoardColumn({ board, onTaskClick, onAddTask }: BoardColumnProps) {
  const [addingTask, setAddingTask] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState('');

  const { setNodeRef, isOver } = useDroppable({ id: board.id, data: { type: 'board', boardId: board.id } });

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    await onAddTask(board.id, newTaskTitle.trim());
    setNewTaskTitle('');
    setAddingTask(false);
  };

  return (
    <div className={`board-col flex flex-col w-72 shrink-0 bg-slate-50 rounded-xl border ${isOver ? 'border-indigo-400 ring-2 ring-indigo-200' : 'border-slate-200'} transition-all`}>
      {/* Column Header */}
      <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200">
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: board.color }} />
          <span className="font-semibold text-sm text-slate-700">{board.name}</span>
          <span className="bg-slate-200 text-slate-600 text-xs font-medium px-1.5 py-0.5 rounded-full">
            {board.tasks.length}
          </span>
        </div>
        <button className="text-slate-400 hover:text-slate-600 w-7 h-7 rounded-lg hover:bg-slate-200 flex items-center justify-center transition-colors">
          <MoreHorizontal size={15} />
        </button>
      </div>

      {/* Tasks */}
      <div ref={setNodeRef} className="flex-1 overflow-y-auto p-3 space-y-2.5 min-h-[100px]">
        <SortableContext items={board.tasks.map(t => t.id)} strategy={verticalListSortingStrategy}>
          {board.tasks.map(task => (
            <TaskCard key={task.id} task={task} onClick={onTaskClick} />
          ))}
        </SortableContext>

        {/* Add Task Form */}
        {addingTask ? (
          <form onSubmit={handleAddTask} className="card p-3 space-y-2">
            <textarea
              autoFocus
              value={newTaskTitle}
              onChange={e => setNewTaskTitle(e.target.value)}
              placeholder="Judul tugas..."
              rows={2}
              className="w-full text-sm resize-none focus:outline-none text-slate-800 placeholder-slate-400"
              onKeyDown={e => {
                if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleAddTask(e); }
                if (e.key === 'Escape') setAddingTask(false);
              }}
            />
            <div className="flex gap-2">
              <button type="submit" className="btn-primary text-xs px-3 py-1.5">Tambah</button>
              <button type="button" onClick={() => setAddingTask(false)} className="btn-secondary text-xs px-3 py-1.5">Batal</button>
            </div>
          </form>
        ) : null}
      </div>

      {/* Add Task Button */}
      <div className="p-3 pt-1">
        <button
          onClick={() => setAddingTask(true)}
          className="w-full flex items-center gap-2 text-slate-500 hover:text-indigo-600 hover:bg-white text-sm py-2 px-3 rounded-lg transition-colors font-medium border border-dashed border-slate-300 hover:border-indigo-400"
        >
          <Plus size={14} />
          Tambah Tugas
        </button>
      </div>
    </div>
  );
}
