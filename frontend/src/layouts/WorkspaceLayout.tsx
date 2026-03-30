import React, { useState, useEffect } from 'react';
import { Routes, Route, useParams, useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar/Sidebar';
import Dashboard from '../pages/Dashboard';
import ChatPage from '../pages/ChatPage';
import MembersPage from '../pages/MembersPage';
import ActivityPage from '../pages/ActivityPage';
import ProjectBoard from '../components/Board/ProjectBoard';

export default function WorkspaceLayout() {
  const { workspaceId } = useParams<{ workspaceId: string }>();
  const navigate = useNavigate();

  const handleWsChange = (id: string) => {
    navigate(`/ws/${id}`);
  };

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      <Sidebar workspaceId={workspaceId || ''} onWorkspaceChange={handleWsChange} />
      <main className="flex-1 flex flex-col overflow-hidden min-w-0">
        <Routes>
          <Route index element={<Dashboard />} />
          <Route path="activity" element={<ActivityPage />} />
          <Route path="members" element={<MembersPage />} />
          <Route path="chat" element={<ChatPage />} />
          <Route path="projects/:projectId" element={<ProjectBoard />} />
        </Routes>
      </main>
    </div>
  );
}
