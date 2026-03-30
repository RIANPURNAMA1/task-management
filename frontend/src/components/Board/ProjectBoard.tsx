import React, { useState, useEffect, useCallback } from 'react';
import { useParams } from 'react-router-dom';
import {
  DndContext, DragEndEvent, DragOverEvent, DragStartEvent,
  PointerSensor, useSensor, useSensors, closestCorners, DragOverlay
} from '@dnd-kit/core';
import { arrayMove } from '@dnd-kit/sortable';
import { LayoutGrid, List, Calendar as CalIcon } from 'lucide-react';
import { Board, Task } from '../../types';
import api from '../../utils/api';
import BoardColumn from './BoardColumn';
import TaskDetail from '../Task/TaskDetail';
import Header from '../Header/Header';

type ViewMode = 'kanban' | 'list';

export default function ProjectBoard() {
  const { projectId, workspaceId } = useParams<{ projectId: string; workspaceId: string }>();
  const [boards, setBoards] = useState<Board[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const [members, setMembers] = useState<{ id: string; name: string }[]>([]);
  const [viewMode, setViewMode] = useState<ViewMode>('kanban');
  const [projectName, setProjectName] = useState('Proyek');

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

  const fetchBoards = useCallback(async () => {
    if (!projectId) return;
    setLoading(true);
    try {
      const res = await api.get(`/projects/${projectId}/boards`);
      setBoards(res.data.boards);
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  useEffect(() => {
    fetchBoards();
    if (workspaceId) {
      api.get(`/workspaces/${workspaceId}/members`).then(r => setMembers(r.data.members));
      api.get(`/workspaces/${workspaceId}/projects`).then(r => {
        const p = r.data.projects.find((p: any) => p.id === projectId);
        if (p) setProjectName(p.name);
      });
    }
  }, [fetchBoards, workspaceId, projectId]);

  const findBoardByTaskId = (taskId: string) =>
    boards.find(b => b.tasks.some(t => t.id === taskId));

  const handleDragStart = (event: DragStartEvent) => {
    const { data } = event.active;
    if (data.current?.type === 'task') setActiveTask(data.current.task);
  };

  const handleDragOver = (event: DragOverEvent) => {
    const { active, over } = event;
    if (!over) return;

    const activeId = active.id as string;
    const overId = over.id as string;
    const activeBoard = findBoardByTaskId(activeId);
    if (!activeBoard) return;

    // Check if over a board column
    const overBoard = boards.find(b => b.id === overId);
    if (overBoard && overBoard.id !== activeBoard.id) {
      setBoards(prev => {
        const newBoards = prev.map(b => ({ ...b, tasks: [...b.tasks] }));
        const srcBoard = newBoards.find(b => b.id === activeBoard.id)!;
        const dstBoard = newBoards.find(b => b.id === overBoard.id)!;
        const taskIdx = srcBoard.tasks.findIndex(t => t.id === activeId);
        const [movedTask] = srcBoard.tasks.splice(taskIdx, 1);
        movedTask.board_id = overBoard.id;
        dstBoard.tasks.push(movedTask);
        return newBoards;
      });
    }

    // Check if over a task in another column
    const overTaskBoard = findBoardByTaskId(overId);
    if (overTaskBoard && overTaskBoard.id !== activeBoard.id) {
      setBoards(prev => {
        const newBoards = prev.map(b => ({ ...b, tasks: [...b.tasks] }));
        const srcBoard = newBoards.find(b => b.id === activeBoard.id)!;
        const dstBoard = newBoards.find(b => b.id === overTaskBoard.id)!;
        const taskIdx = srcBoard.tasks.findIndex(t => t.id === activeId);
        const overIdx = dstBoard.tasks.findIndex(t => t.id === overId);
        const [movedTask] = srcBoard.tasks.splice(taskIdx, 1);
        movedTask.board_id = overTaskBoard.id;
        dstBoard.tasks.splice(overIdx, 0, movedTask);
        return newBoards;
      });
    }
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveTask(null);
    if (!over) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    // Reorder in same column
    const activeBoard = findBoardByTaskId(activeId);
    const overBoard = findBoardByTaskId(overId) || boards.find(b => b.id === overId);
    if (!activeBoard || !overBoard) return;

    if (activeBoard.id === overBoard.id) {
      const oldIdx = activeBoard.tasks.findIndex(t => t.id === activeId);
      const newIdx = activeBoard.tasks.findIndex(t => t.id === overId);
      if (oldIdx !== newIdx) {
        setBoards(prev =>
          prev.map(b =>
            b.id === activeBoard.id
              ? { ...b, tasks: arrayMove(b.tasks, oldIdx, newIdx) }
              : b
          )
        );
      }
    }

    // Persist to backend
    const newBoard = findBoardByTaskId(activeId);
    if (newBoard) {
      const newPos = newBoard.tasks.findIndex(t => t.id === activeId);
      try {
        await api.put(`/tasks/${activeId}/move`, {
          newBoardId: newBoard.id,
          newPosition: newPos,
          oldBoardId: activeBoard.id,
        });
      } catch (e) {
        fetchBoards(); // revert on error
      }
    }
  };

  const handleAddTask = async (boardId: string, title: string) => {
    try {
      const res = await api.post('/tasks', { boardId, projectId, title, priority: 'medium' });
      const newTask = res.data.task;
      setBoards(prev =>
        prev.map(b => b.id === boardId ? { ...b, tasks: [...b.tasks, newTask] } : b)
      );
    } catch (e) { console.error(e); }
  };

  const handleTaskUpdate = (updated: Task) => {
    setBoards(prev =>
      prev.map(b => ({
        ...b,
        tasks: b.tasks.map(t => t.id === updated.id ? { ...t, ...updated } : t),
      }))
    );
    setSelectedTask(updated);
  };

  const handleTaskDelete = async (taskId: string) => {
    await api.delete(`/tasks/${taskId}`);
    setBoards(prev => prev.map(b => ({ ...b, tasks: b.tasks.filter(t => t.id !== taskId) })));
    setSelectedTask(null);
  };

  const allTasks = boards.flatMap(b => b.tasks);

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <div className="w-10 h-10 border-3 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-sm text-slate-500">Memuat board...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col h-screen overflow-hidden">
      <Header
        title={projectName}
        subtitle={`${allTasks.length} tugas · ${boards.find(b => b.name === 'Selesai')?.tasks.length || 0} selesai`}
      />

      {/* Toolbar */}
      <div className="flex items-center gap-3 px-6 py-3 border-b border-slate-200 bg-white">
        <div className="flex bg-slate-100 rounded-lg p-0.5">
          <button
            onClick={() => setViewMode('kanban')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${viewMode === 'kanban' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >
            <LayoutGrid size={13} /> Kanban
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${viewMode === 'list' ? 'bg-white text-indigo-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
          >
            <List size={13} /> List
          </button>
        </div>
        <div className="flex items-center gap-2 ml-auto">
          {members.slice(0, 4).map((m, i) => (
            <div key={m.id} className="w-7 h-7 rounded-full bg-indigo-100 border-2 border-white flex items-center justify-center -ml-2 first:ml-0" style={{ zIndex: 10 - i }}>
              <span className="text-xs font-bold text-indigo-700">{m.name[0]}</span>
            </div>
          ))}
          {members.length > 4 && (
            <div className="w-7 h-7 rounded-full bg-slate-200 border-2 border-white flex items-center justify-center -ml-2 text-xs font-bold text-slate-500">
              +{members.length - 4}
            </div>
          )}
        </div>
      </div>

      {/* Board View */}
      {viewMode === 'kanban' ? (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDragEnd={handleDragEnd}
        >
          <div className="flex-1 overflow-x-auto">
            <div className="flex gap-4 p-6 h-full min-h-0">
              {boards.map(board => (
                <BoardColumn
                  key={board.id}
                  board={board}
                  onTaskClick={setSelectedTask}
                  onAddTask={handleAddTask}
                />
              ))}
            </div>
          </div>
          <DragOverlay>
            {activeTask && (
              <div className="task-card card p-3.5 w-72 rotate-2 shadow-2xl opacity-95">
                <p className="text-sm font-semibold text-slate-800">{activeTask.title}</p>
              </div>
            )}
          </DragOverlay>
        </DndContext>
      ) : (
        /* List View */
        <div className="flex-1 overflow-y-auto p-6">
          {boards.map(b => (
            <div key={b.id} className="mb-6">
              <div className="flex items-center gap-2 mb-3">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: b.color }} />
                <h3 className="font-semibold text-sm text-slate-700">{b.name}</h3>
                <span className="text-xs text-slate-400">({b.tasks.length})</span>
              </div>
              <div className="card overflow-hidden">
                {b.tasks.length === 0 ? (
                  <p className="text-sm text-slate-400 text-center py-6">Tidak ada tugas</p>
                ) : (
                  b.tasks.map((t, i) => (
                    <div
                      key={t.id}
                      onClick={() => setSelectedTask(t)}
                      className={`flex items-center gap-4 px-4 py-3 cursor-pointer hover:bg-slate-50 transition-colors ${i < b.tasks.length - 1 ? 'border-b border-slate-100' : ''}`}
                    >
                      <div className={`w-2 h-2 rounded-full shrink-0 ${t.priority === 'urgent' ? 'bg-red-500' : t.priority === 'high' ? 'bg-orange-500' : t.priority === 'medium' ? 'bg-amber-400' : 'bg-slate-300'}`} />
                      <p className="flex-1 text-sm font-medium text-slate-700">{t.title}</p>
                      {t.assigned_to_name && (
                        <span className="text-xs text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full">{t.assigned_to_name}</span>
                      )}
                      {t.due_date && (
                        <span className="text-xs text-slate-400">{new Date(t.due_date).toLocaleDateString('id-ID')}</span>
                      )}
                    </div>
                  ))
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Task Detail Modal */}
      {selectedTask && (
        <TaskDetail
          task={selectedTask}
          onClose={() => setSelectedTask(null)}
          onUpdate={handleTaskUpdate}
          onDelete={handleTaskDelete}
          members={members}
        />
      )}
    </div>
  );
}
