import React from 'react';
import { Bell, Search, Plus } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface HeaderProps {
  title: string;
  subtitle?: string;
  onNewProject?: () => void;
}

export default function Header({ title, subtitle, onNewProject }: HeaderProps) {
  const { user } = useAuth();
  return (
    <header className="sticky top-0 z-10 bg-white/80 backdrop-blur border-b border-slate-200 px-6 py-4 flex items-center justify-between">
      <div>
        <h1 className="text-xl font-bold text-slate-800">{title}</h1>
        {subtitle && <p className="text-sm text-slate-500 mt-0.5">{subtitle}</p>}
      </div>
      <div className="flex items-center gap-3">
        <button className="text-slate-400 hover:text-slate-600 w-9 h-9 rounded-lg hover:bg-slate-100 flex items-center justify-center transition-colors">
          <Search size={18} />
        </button>
        <button className="relative text-slate-400 hover:text-slate-600 w-9 h-9 rounded-lg hover:bg-slate-100 flex items-center justify-center transition-colors">
          <Bell size={18} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full" />
        </button>
        {onNewProject && (
          <button onClick={onNewProject} className="btn-primary">
            <Plus size={15} />
            Proyek Baru
          </button>
        )}
      </div>
    </header>
  );
}
