import React, { useState } from 'react';
import { X } from 'lucide-react';
import api from '../../utils/api';
import { Project } from '../../types';

const COLORS = ['#4F46E5','#059669','#DC2626','#D97706','#7C3AED','#0891B2','#DB2777','#65A30D'];

interface NewProjectModalProps {
  workspaceId: string;
  onClose: () => void;
  onCreated: (project: Project) => void;
}

export default function NewProjectModal({ workspaceId, onClose, onCreated }: NewProjectModalProps) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [color, setColor] = useState(COLORS[0]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) { setError('Nama proyek wajib diisi'); return; }
    setLoading(true);
    try {
      const res = await api.post(`/workspaces/${workspaceId}/projects`, { name, description, color });
      onCreated(res.data.project);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Gagal membuat proyek');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4" onClick={onClose}>
      <div className="card w-full max-w-md p-6" onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-5">
          <h2 className="text-lg font-bold text-slate-800">Buat Proyek Baru</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600"><X size={18} /></button>
        </div>
        {error && <div className="bg-red-50 text-red-600 text-sm rounded-lg px-4 py-2 mb-4">{error}</div>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Nama Proyek *</label>
            <input type="text" value={name} onChange={e => setName(e.target.value)} className="input-field" placeholder="Contoh: Website Redesign" />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Deskripsi</label>
            <textarea value={description} onChange={e => setDescription(e.target.value)} rows={3} className="input-field resize-none" placeholder="Deskripsi singkat proyek..." />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Warna Proyek</label>
            <div className="flex gap-2 flex-wrap">
              {COLORS.map(c => (
                <button key={c} type="button" onClick={() => setColor(c)}
                  className={`w-8 h-8 rounded-full transition-all ${color === c ? 'ring-2 ring-offset-2 ring-slate-600 scale-110' : 'hover:scale-105'}`}
                  style={{ backgroundColor: c }} />
              ))}
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={onClose} className="btn-secondary flex-1 justify-center">Batal</button>
            <button type="submit" disabled={loading} className="btn-primary flex-1 justify-center">
              {loading ? 'Membuat...' : 'Buat Proyek'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
