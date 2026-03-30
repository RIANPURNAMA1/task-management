import React, { useState, useEffect } from 'react';
import { X, Calendar, User, Flag, Trash2, Send, MessageSquare } from 'lucide-react';
import { Task, Comment } from '../../types';
import api from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import { format, parseISO } from 'date-fns';
import { id as idLocale } from 'date-fns/locale';

interface TaskDetailProps {
  task: Task;
  onClose: () => void;
  onUpdate: (updated: Task) => void;
  onDelete: (taskId: string) => void;
  members: { id: string; name: string }[];
}

const PRIORITIES = ['low', 'medium', 'high', 'urgent'] as const;
const PRIORITY_LABELS = { low: 'Rendah', medium: 'Sedang', high: 'Tinggi', urgent: 'Urgent' };

export default function TaskDetail({ task, onClose, onUpdate, onDelete, members }: TaskDetailProps) {
  const { user } = useAuth();
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(task.title);
  const [description, setDescription] = useState(task.description || '');
  const [priority, setPriority] = useState(task.priority);
  const [dueDate, setDueDate] = useState(task.due_date || '');
  const [assignedTo, setAssignedTo] = useState(task.assigned_to || '');
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get(`/tasks/${task.id}/comments`).then(r => setComments(r.data.comments));
  }, [task.id]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await api.put(`/tasks/${task.id}`, {
        title, description, priority,
        due_date: dueDate || null,
        assigned_to: assignedTo || null,
      });
      onUpdate(res.data.task);
      setEditing(false);
    } finally {
      setSaving(false);
    }
  };

  const handleComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    const res = await api.post(`/tasks/${task.id}/comments`, { content: newComment });
    setComments([...comments, res.data.comment]);
    setNewComment('');
  };

  const PRIORITY_STYLES: Record<string, string> = {
    low: 'bg-slate-100 text-slate-600', medium: 'bg-amber-100 text-amber-700',
    high: 'bg-orange-100 text-orange-700', urgent: 'bg-red-100 text-red-700',
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="flex items-start justify-between p-6 border-b border-slate-100">
          <div className="flex-1 pr-4">
            {editing ? (
              <input
                value={title}
                onChange={e => setTitle(e.target.value)}
                className="input-field text-base font-semibold"
                autoFocus
              />
            ) : (
              <h2 className="text-lg font-bold text-slate-800 cursor-pointer hover:text-indigo-600" onClick={() => setEditing(true)}>
                {task.title}
              </h2>
            )}
            <span className={`inline-block mt-2 text-xs px-2.5 py-0.5 rounded-full font-medium ${PRIORITY_STYLES[priority]}`}>
              {PRIORITY_LABELS[priority]}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => onDelete(task.id)} className="text-slate-400 hover:text-red-500 transition-colors w-8 h-8 rounded-lg hover:bg-red-50 flex items-center justify-center">
              <Trash2 size={16} />
            </button>
            <button onClick={onClose} className="text-slate-400 hover:text-slate-600 transition-colors w-8 h-8 rounded-lg hover:bg-slate-100 flex items-center justify-center">
              <X size={18} />
            </button>
          </div>
        </div>

        <div className="flex flex-1 overflow-hidden">
          {/* Main Content */}
          <div className="flex-1 overflow-y-auto p-6 space-y-5">
            <div>
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-2">Deskripsi</label>
              {editing ? (
                <textarea
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  rows={4}
                  className="input-field resize-none"
                  placeholder="Tambahkan deskripsi tugas..."
                />
              ) : (
                <p className="text-sm text-slate-600 cursor-pointer hover:bg-slate-50 rounded-lg p-2 -mx-2 min-h-[60px]" onClick={() => setEditing(true)}>
                  {description || <span className="text-slate-300 italic">Klik untuk tambah deskripsi...</span>}
                </p>
              )}
            </div>

            {/* Comments */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <MessageSquare size={14} className="text-slate-400" />
                <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Komentar ({comments.length})</label>
              </div>
              <div className="space-y-3 mb-3">
                {comments.map(c => (
                  <div key={c.id} className="flex gap-3">
                    <div className="w-7 h-7 rounded-full bg-indigo-100 flex items-center justify-center shrink-0">
                      <span className="text-indigo-700 font-bold text-xs">{c.user_name[0]}</span>
                    </div>
                    <div className="flex-1 bg-slate-50 rounded-xl p-3">
                      <p className="text-xs font-semibold text-slate-700 mb-1">{c.user_name}</p>
                      <p className="text-sm text-slate-600">{c.content}</p>
                      <p className="text-xs text-slate-400 mt-1">
                        {format(new Date(c.created_at), 'd MMM HH:mm', { locale: idLocale })}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
              <form onSubmit={handleComment} className="flex gap-2">
                <input
                  value={newComment}
                  onChange={e => setNewComment(e.target.value)}
                  placeholder="Tulis komentar..."
                  className="input-field flex-1"
                />
                <button type="submit" className="btn-primary px-3">
                  <Send size={14} />
                </button>
              </form>
            </div>
          </div>

          {/* Sidebar */}
          <div className="w-52 bg-slate-50 p-5 border-l border-slate-100 space-y-5 overflow-y-auto rounded-br-2xl">
            <div>
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-2 flex items-center gap-1">
                <Flag size={11} /> Prioritas
              </label>
              <select
                value={priority}
                onChange={e => { setPriority(e.target.value as any); setEditing(true); }}
                className="w-full text-sm border border-slate-200 rounded-lg px-2.5 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                {PRIORITIES.map(p => <option key={p} value={p}>{PRIORITY_LABELS[p]}</option>)}
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-2 flex items-center gap-1">
                <User size={11} /> Ditugaskan ke
              </label>
              <select
                value={assignedTo}
                onChange={e => { setAssignedTo(e.target.value); setEditing(true); }}
                className="w-full text-sm border border-slate-200 rounded-lg px-2.5 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="">Belum ditugaskan</option>
                {members.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-2 flex items-center gap-1">
                <Calendar size={11} /> Deadline
              </label>
              <input
                type="date"
                value={dueDate}
                onChange={e => { setDueDate(e.target.value); setEditing(true); }}
                className="w-full text-sm border border-slate-200 rounded-lg px-2.5 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="text-xs text-slate-400 pt-2">
              <p>Dibuat: {format(new Date(task.created_at), 'd MMM yyyy', { locale: idLocale })}</p>
            </div>
          </div>
        </div>

        {/* Save/Cancel buttons */}
        {editing && (
          <div className="flex justify-end gap-2 p-4 border-t border-slate-100">
            <button onClick={() => setEditing(false)} className="btn-secondary">Batal</button>
            <button onClick={handleSave} disabled={saving} className="btn-primary">
              {saving ? 'Menyimpan...' : 'Simpan Perubahan'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
