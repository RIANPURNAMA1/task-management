import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Users, Mail, Shield } from 'lucide-react';
import api from '../utils/api';
import Header from '../components/Header/Header';

const ROLE_LABELS: Record<string, string> = {
  owner: 'Owner', admin: 'Admin', manager: 'Manager', member: 'Anggota'
};
const ROLE_STYLES: Record<string, string> = {
  owner: 'bg-purple-100 text-purple-700',
  admin: 'bg-red-100 text-red-700',
  manager: 'bg-blue-100 text-blue-700',
  member: 'bg-slate-100 text-slate-600',
};

export default function MembersPage() {
  const { workspaceId } = useParams<{ workspaceId: string }>();
  const [members, setMembers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!workspaceId) return;
    api.get(`/workspaces/${workspaceId}/members`)
      .then(r => setMembers(r.data.members))
      .finally(() => setLoading(false));
  }, [workspaceId]);

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      <Header title="Anggota Tim" subtitle={`${members.length} anggota dalam workspace ini`} />
      <div className="flex-1 overflow-y-auto p-6">
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : (
          <div className="card overflow-hidden">
            <div className="bg-slate-50 border-b border-slate-100 px-5 py-3 flex items-center gap-2">
              <Users size={15} className="text-slate-400" />
              <span className="text-sm font-semibold text-slate-600">Daftar Anggota</span>
            </div>
            {members.map((m, i) => (
              <div key={m.id} className={`flex items-center gap-4 px-5 py-4 hover:bg-slate-50 transition-colors ${i < members.length - 1 ? 'border-b border-slate-100' : ''}`}>
                <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center shrink-0">
                  <span className="text-indigo-700 font-bold">{m.name[0]}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-slate-800">{m.name}</p>
                  <div className="flex items-center gap-1 text-slate-400 text-xs mt-0.5">
                    <Mail size={11} />
                    <span>{m.email}</span>
                  </div>
                </div>
                <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${ROLE_STYLES[m.role] || ROLE_STYLES.member}`}>
                  {ROLE_LABELS[m.role] || m.role}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
