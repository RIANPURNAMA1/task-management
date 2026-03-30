import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FolderKanban, CheckCircle2, Clock, AlertTriangle, Plus, ArrowRight } from 'lucide-react';
import api from '../utils/api';
import { Project, ActivityStat } from '../types';
import Header from '../components/Header/Header';
import NewProjectModal from '../components/Board/NewProjectModal';

export default function Dashboard() {
  const { workspaceId } = useParams<{ workspaceId: string }>();
  const navigate = useNavigate();
  const [projects, setProjects] = useState<Project[]>([]);
  const [stats, setStats] = useState<ActivityStat[]>([]);
  const [loading, setLoading] = useState(true);
  const [showNewProject, setShowNewProject] = useState(false);

  useEffect(() => {
    if (!workspaceId) return;
    Promise.all([
      api.get(`/workspaces/${workspaceId}/projects`),
      api.get(`/workspaces/${workspaceId}/activity`),
    ]).then(([pr, ar]) => {
      setProjects(pr.data.projects);
      setStats(ar.data.stats);
    }).finally(() => setLoading(false));
  }, [workspaceId]);

  const totalTasks = projects.reduce((a, p) => a + (p.task_count || 0), 0);
  const doneTasks = projects.reduce((a, p) => a + (p.done_count || 0), 0);
  const lateTasks = stats.reduce((a, s) => a + (s.late_tasks || 0), 0);

  const statCards = [
    { label: 'Total Proyek', value: projects.length, icon: <FolderKanban size={20} />, color: 'bg-indigo-50 text-indigo-600' },
    { label: 'Total Tugas', value: totalTasks, icon: <CheckCircle2 size={20} />, color: 'bg-emerald-50 text-emerald-600' },
    { label: 'Sudah Selesai', value: doneTasks, icon: <CheckCircle2 size={20} />, color: 'bg-blue-50 text-blue-600' },
    { label: 'Terlambat', value: lateTasks, icon: <AlertTriangle size={20} />, color: 'bg-red-50 text-red-600' },
  ];

  const handleProjectCreated = (project: Project) => {
    setProjects(prev => [project, ...prev]);
    setShowNewProject(false);
    navigate(`/ws/${workspaceId}/projects/${project.id}`);
  };

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <Header title="Dashboard" subtitle="Selamat datang! Pantau semua aktivitas tim Anda." onNewProject={() => setShowNewProject(true)} />

      <div className="flex-1 overflow-y-auto p-6 space-y-6">
        {/* Stat Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {statCards.map((s, i) => (
            <div key={i} className="card p-5">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${s.color} mb-3`}>
                {s.icon}
              </div>
              <p className="text-2xl font-extrabold text-slate-800">{s.value}</p>
              <p className="text-sm text-slate-500 mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Projects Grid */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-slate-800">Proyek Aktif</h2>
            <button onClick={() => setShowNewProject(true)} className="btn-secondary text-xs">
              <Plus size={13} /> Proyek Baru
            </button>
          </div>
          {projects.length === 0 ? (
            <div className="card p-12 text-center">
              <FolderKanban size={40} className="text-slate-300 mx-auto mb-3" />
              <p className="text-slate-500 font-medium mb-2">Belum ada proyek</p>
              <p className="text-sm text-slate-400 mb-5">Buat proyek pertama untuk mulai mengelola tugas tim</p>
              <button onClick={() => setShowNewProject(true)} className="btn-primary mx-auto">
                <Plus size={15} /> Buat Proyek Pertama
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {projects.map(proj => {
                const progress = proj.task_count > 0 ? Math.round((proj.done_count / proj.task_count) * 100) : 0;
                return (
                  <div
                    key={proj.id}
                    className="card p-5 cursor-pointer hover:shadow-md transition-all hover:-translate-y-0.5 group"
                    onClick={() => navigate(`/ws/${workspaceId}/projects/${proj.id}`)}
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ backgroundColor: proj.color + '20' }}>
                          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: proj.color }} />
                        </div>
                        <div>
                          <h3 className="font-semibold text-slate-800 text-sm group-hover:text-indigo-600 transition-colors">{proj.name}</h3>
                          {proj.description && <p className="text-xs text-slate-400 mt-0.5 line-clamp-1">{proj.description}</p>}
                        </div>
                      </div>
                      <ArrowRight size={15} className="text-slate-300 group-hover:text-indigo-400 transition-colors" />
                    </div>

                    <div className="space-y-2">
                      <div className="flex justify-between text-xs text-slate-500">
                        <span>{proj.done_count}/{proj.task_count} selesai</span>
                        <span className="font-semibold text-slate-700">{progress}%</span>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-1.5">
                        <div
                          className="h-1.5 rounded-full transition-all"
                          style={{ width: `${progress}%`, backgroundColor: proj.color }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Team Activity */}
        {stats.length > 0 && (
          <div>
            <h2 className="text-base font-bold text-slate-800 mb-4">Kinerja Tim</h2>
            <div className="card overflow-hidden">
              <table className="w-full">
                <thead className="bg-slate-50 border-b border-slate-100">
                  <tr>
                    <th className="text-left text-xs font-semibold text-slate-500 uppercase px-5 py-3">Anggota</th>
                    <th className="text-center text-xs font-semibold text-slate-500 uppercase px-4 py-3">Total</th>
                    <th className="text-center text-xs font-semibold text-slate-500 uppercase px-4 py-3">Selesai</th>
                    <th className="text-center text-xs font-semibold text-slate-500 uppercase px-4 py-3">Terlambat</th>
                    <th className="text-left text-xs font-semibold text-slate-500 uppercase px-5 py-3">Progress</th>
                  </tr>
                </thead>
                <tbody>
                  {stats.map((s, i) => {
                    const pct = s.total_tasks > 0 ? Math.round((s.done_tasks / s.total_tasks) * 100) : 0;
                    return (
                      <tr key={s.id} className={`${i < stats.length - 1 ? 'border-b border-slate-50' : ''} hover:bg-slate-50 transition-colors`}>
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center">
                              <span className="text-sm font-bold text-indigo-700">{s.name[0]}</span>
                            </div>
                            <span className="text-sm font-medium text-slate-700">{s.name}</span>
                          </div>
                        </td>
                        <td className="text-center text-sm font-medium text-slate-600 px-4 py-3">{s.total_tasks}</td>
                        <td className="text-center px-4 py-3">
                          <span className="text-sm font-medium text-emerald-600">{s.done_tasks}</span>
                        </td>
                        <td className="text-center px-4 py-3">
                          {s.late_tasks > 0 ? (
                            <span className="bg-red-100 text-red-600 text-xs font-semibold px-2 py-0.5 rounded-full">{s.late_tasks}</span>
                          ) : (
                            <span className="text-slate-400 text-sm">-</span>
                          )}
                        </td>
                        <td className="px-5 py-3">
                          <div className="flex items-center gap-2">
                            <div className="flex-1 bg-slate-100 rounded-full h-1.5">
                              <div className="bg-indigo-500 h-1.5 rounded-full" style={{ width: `${pct}%` }} />
                            </div>
                            <span className="text-xs text-slate-500 w-8 text-right">{pct}%</span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {showNewProject && workspaceId && (
        <NewProjectModal
          workspaceId={workspaceId}
          onClose={() => setShowNewProject(false)}
          onCreated={handleProjectCreated}
        />
      )}
    </div>
  );
}
