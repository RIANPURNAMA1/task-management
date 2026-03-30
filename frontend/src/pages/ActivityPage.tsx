import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { TrendingUp, CheckCircle2, Clock, AlertTriangle } from 'lucide-react';
import api from '../utils/api';
import { ActivityStat } from '../types';
import Header from '../components/Header/Header';

export default function ActivityPage() {
  const { workspaceId } = useParams<{ workspaceId: string }>();
  const [stats, setStats] = useState<ActivityStat[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!workspaceId) return;
    api.get(`/workspaces/${workspaceId}/activity`)
      .then(r => setStats(r.data.stats))
      .finally(() => setLoading(false));
  }, [workspaceId]);

  const totalTasks = stats.reduce((a, s) => a + s.total_tasks, 0);
  const doneTasks = stats.reduce((a, s) => a + s.done_tasks, 0);
  const lateTasks = stats.reduce((a, s) => a + s.late_tasks, 0);
  const overallPct = totalTasks > 0 ? Math.round((doneTasks / totalTasks) * 100) : 0;

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <Header title="Laporan Aktivitas" subtitle="Pantau kinerja semua anggota tim" />
      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {/* Summary */}
        <div className="grid grid-cols-3 gap-4">
          {[
            { label: 'Total Tugas', value: totalTasks, icon: <TrendingUp size={18} />, color: 'bg-indigo-50 text-indigo-600' },
            { label: 'Selesai', value: `${doneTasks} (${overallPct}%)`, icon: <CheckCircle2 size={18} />, color: 'bg-emerald-50 text-emerald-600' },
            { label: 'Terlambat', value: lateTasks, icon: <AlertTriangle size={18} />, color: 'bg-red-50 text-red-600' },
          ].map((s, i) => (
            <div key={i} className="card p-5 flex items-center gap-4">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${s.color}`}>{s.icon}</div>
              <div>
                <p className="text-xl font-extrabold text-slate-800">{s.value}</p>
                <p className="text-xs text-slate-500">{s.label}</p>
              </div>
            </div>
          ))}
        </div>

        {/* Individual Performance */}
        <div className="card overflow-hidden">
          <div className="bg-slate-50 border-b border-slate-100 px-5 py-3">
            <h3 className="text-sm font-bold text-slate-700">Kinerja Per Anggota</h3>
          </div>
          {loading ? (
            <div className="flex justify-center py-12">
              <div className="w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
            </div>
          ) : stats.length === 0 ? (
            <p className="text-center text-slate-400 py-12">Belum ada data aktivitas</p>
          ) : (
            stats.map((s, i) => {
              const pct = s.total_tasks > 0 ? Math.round((s.done_tasks / s.total_tasks) * 100) : 0;
              return (
                <div key={s.id} className={`flex items-center gap-5 px-5 py-4 hover:bg-slate-50 transition-colors ${i < stats.length - 1 ? 'border-b border-slate-100' : ''}`}>
                  <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center shrink-0">
                    <span className="text-indigo-700 font-bold">{s.name[0]}</span>
                  </div>
                  <div className="w-40 shrink-0">
                    <p className="text-sm font-semibold text-slate-800">{s.name}</p>
                    <p className="text-xs text-slate-400">{s.total_tasks} total tugas</p>
                  </div>
                  <div className="flex-1">
                    <div className="flex justify-between text-xs text-slate-500 mb-1.5">
                      <span>{s.done_tasks} selesai</span>
                      <span className="font-semibold">{pct}%</span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full transition-all ${pct >= 80 ? 'bg-emerald-500' : pct >= 50 ? 'bg-indigo-500' : 'bg-amber-500'}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                  <div className="shrink-0 text-center w-20">
                    {s.late_tasks > 0 ? (
                      <div className="flex items-center gap-1 text-red-500">
                        <AlertTriangle size={13} />
                        <span className="text-xs font-semibold">{s.late_tasks} telat</span>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1 text-emerald-500">
                        <CheckCircle2 size={13} />
                        <span className="text-xs font-semibold">On track</span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
