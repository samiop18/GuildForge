import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { GuildForgeProvider } from './context/GuildForgeContext';
import { ToastContainer } from './components/common/ToastContainer';
import { SmoothScroll } from './components/common/SmoothScroll';

import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { SignupPage } from './pages/SignupPage';
import { DashboardPage } from './pages/DashboardPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { PersistentAppShell } from './layouts/PersistentAppShell';

import { ProfilePage } from './pages/ProfilePage';
import { SkillMatrixPage } from './pages/SkillMatrixPage';
import { PublicProfilePage } from './pages/PublicProfilePage';
import { DeveloperDiscoveryPage } from './pages/DeveloperDiscoveryPage';
import { SquadDiscoveryPage } from './pages/SquadDiscoveryPage';
import { MySquadsPage } from './pages/MySquadsPage';
import { CreateSquadPage } from './pages/CreateSquadPage';
import { SquadDetailPage } from './pages/SquadDetailPage';
import { HackathonsPage } from './pages/HackathonsPage';
import { HackathonDetailPage } from './pages/HackathonDetailPage';

import { WorkspacePage } from './pages/WorkspacePage';
import { TasksPage } from './pages/TasksPage';
import { MessagesPage } from './pages/MessagesPage';
import { NotificationsPage } from './pages/NotificationsPage';
import { ActivityPage } from './pages/ActivityPage';
import { SettingsPage } from './pages/SettingsPage';

export default function App() {
  return (
    <GuildForgeProvider>
      <BrowserRouter>
        <SmoothScroll>
          <Routes>
          {/* Phase 1 Public Routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignupPage />} />

          {/* Authenticated App Routes with Persistent Sidebar Shell */}
          <Route element={<PersistentAppShell />}>
            <Route path="/dashboard" element={<DashboardPage />} />

            {/* Phase 2 Developer Profile & Skill Matrix */}
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/profile/skills" element={<SkillMatrixPage />} />
            <Route path="/profile/:username" element={<PublicProfilePage />} />

            {/* Phase 2 Discovery */}
            <Route path="/discovery" element={<DeveloperDiscoveryPage />} />
            <Route path="/discovery/teams" element={<SquadDiscoveryPage />} />

            {/* Phase 2 Squads */}
            <Route path="/squads" element={<MySquadsPage />} />
            <Route path="/squads/create" element={<CreateSquadPage />} />
            <Route path="/squads/:id" element={<SquadDetailPage />} />

            {/* Phase 2 Hackathons */}
            <Route path="/hackathons" element={<HackathonsPage />} />
            <Route path="/hackathons/:id" element={<HackathonDetailPage />} />

            {/* Phase 3 Collaboration Ecosystem */}
            <Route path="/workspace" element={<WorkspacePage />} />
            <Route path="/workspace/:projectId" element={<WorkspacePage />} />
            <Route path="/workspace/:projectId/tasks" element={<TasksPage />} />
            <Route path="/messages" element={<MessagesPage />} />
            <Route path="/notifications" element={<NotificationsPage />} />
            <Route path="/activity" element={<ActivityPage />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
        </SmoothScroll>
        <ToastContainer />
      </BrowserRouter>
    </GuildForgeProvider>
  );
}
