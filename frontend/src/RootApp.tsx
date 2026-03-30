import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import AuthPage from './pages/AuthPage';
import WorkspaceLayout from './layouts/WorkspaceLayout';

function AutoRedirect() {
  const [wsId, setWsId] = React.useState<string | null>(null);
  const [checked, setChecked] = React.useState(false);

  React.useEffect(() => {
    import('./utils/api').then(({ default: api }) => {
      api.get('/workspaces').then((r: any) => {
        if (r.data.workspaces.length > 0) setWsId(r.data.workspaces[0].id);
        setChecked(true);
      }).catch(() => setChecked(true));
    });
  }, []);

  if (!checked) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }
  if (wsId) return <Navigate to={`/ws/${wsId}`} replace />;
  return <div className="min-h-screen flex items-center justify-center text-slate-400">Tidak ada workspace.</div>;
}

export default function RootApp() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="w-10 h-10 border-2 border-indigo-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <Routes>
      <Route path="/login" element={!user ? <AuthPage /> : <Navigate to="/" replace />} />
      <Route
        path="/"
        element={user ? <AutoRedirect /> : <Navigate to="/login" replace />}
      />
      <Route
        path="/ws/:workspaceId/*"
        element={user ? <WorkspaceLayout /> : <Navigate to="/login" replace />}
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
