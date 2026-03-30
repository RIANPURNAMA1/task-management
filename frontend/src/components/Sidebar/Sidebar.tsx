import React, { useEffect, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, FolderKanban, MessageSquare, Users,
  BarChart3, ChevronDown, Plus, LogOut, Settings, Bell
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import api from '../../utils/api';
import { Workspace, Project } from '../../types';

interface SidebarProps {
  workspaceId: string;
  onWorkspaceChange: (id: string) => void;
}

export default function Sidebar({ workspaceId, onWorkspaceChange }: SidebarProps) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [showWsList, setShowWsList] = useState(false);

  useEffect(() => {
    api.get('/workspaces').then(r => {
      setWorkspaces(r.data.workspaces);
      if (!workspaceId && r.data.workspaces.length > 0) {
        onWorkspaceChange(r.data.workspaces[0].id);
      }
    });
  }, []);

  useEffect(() => {
    if (workspaceId) {
      api.get(`/workspaces/${workspaceId}/projects`).then(r => setProjects(r.data.projects));
    }
  }, [workspaceId]);

  const currentWs = workspaces.find(w => w.id === workspaceId);

  const navItems = [
    { to: `/ws/${workspaceId}`, icon: <LayoutDashboard size={17} />, label: 'Dashboard', end: true },
    { to: `/ws/${workspaceId}/activity`, icon: <BarChart3 size={17} />, label: 'Aktivitas' },
    { to: `/ws/${workspaceId}/members`, icon: <Users size={17} />, label: 'Anggota Tim' },
    { to: `/ws/${workspaceId}/chat`, icon: <MessageSquare size={17} />, label: 'Chat' },
  ];

  return (
    <aside className="w-60 bg-white border-r border-slate-200 flex flex-col h-screen sticky top-0 shrink-0">
      {/* Logo + Workspace Switcher */}
      <div className="p-4 border-b border-slate-100">
        <button
          onClick={() => setShowWsList(!showWsList)}
          className="w-full flex items-center gap-3 hover:bg-slate-50 rounded-lg p-2 transition-colors group"
        >
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center shrink-0">
            <span className="text-white font-black text-sm">C</span>
          </div>
          <div className="flex-1 text-left min-w-0">
            <p className="text-slate-800 font-bold text-sm truncate">{currentWs?.name || 'Cicle'}</p>
            <p className="text-slate-400 text-xs">{currentWs?.member_count || 0} anggota</p>
          </div>
          <ChevronDown size={14} className={`text-slate-400 transition-transform ${showWsList ? 'rotate-180' : ''}`} />
        </button>

        {showWsList && (
          <div className="mt-2 space-y-1">
            {workspaces.map(ws => (
              <button
                key={ws.id}
                onClick={() => { onWorkspaceChange(ws.id); setShowWsList(false); navigate(`/ws/${ws.id}`); }}
                className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${ws.id === workspaceId ? 'bg-indigo-50 text-indigo-700 font-medium' : 'hover:bg-slate-50 text-slate-600'}`}
              >
                {ws.name}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto p-3 space-y-0.5">
        {navItems.map(item => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
          >
            {item.icon}
            <span>{item.label}</span>
          </NavLink>
        ))}

        {/* Projects */}
        <div className="pt-4 pb-1">
          <div className="flex items-center justify-between px-3 mb-2">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Proyek</span>
            <button
              onClick={() => navigate(`/ws/${workspaceId}/projects/new`)}
              className="text-slate-400 hover:text-indigo-600 transition-colors"
            >
              <Plus size={14} />
            </button>
          </div>
          {projects.map(proj => (
            <NavLink
              key={proj.id}
              to={`/ws/${workspaceId}/projects/${proj.id}`}
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            >
              <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: proj.color }} />
              <span className="truncate flex-1">{proj.name}</span>
            </NavLink>
          ))}
          {projects.length === 0 && (
            <p className="text-xs text-slate-400 px-3 py-2">Belum ada proyek</p>
          )}
        </div>
      </nav>

      {/* User Profile */}
      <div className="p-3 border-t border-slate-100">
        <div className="flex items-center gap-3 px-2 py-2">
          <div className="w-8 h-8 rounded-full bg-indigo-100 flex items-center justify-center shrink-0">
            <span className="text-indigo-700 font-bold text-sm">{user?.name?.[0]?.toUpperCase()}</span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-slate-700 truncate">{user?.name}</p>
            <p className="text-xs text-slate-400 truncate">{user?.email}</p>
          </div>
          <button onClick={logout} className="text-slate-400 hover:text-red-500 transition-colors" title="Keluar">
            <LogOut size={15} />
          </button>
        </div>
      </div>
    </aside>
  );
}
