import React from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from '../components/layout/Sidebar';
import { ForgeLoadingPanel } from '../components/common/Loaders';
import { useGuildForge } from '../context/GuildForgeContext';

export function PersistentAppShell() {
  const location = useLocation();
  const {
    authLoading,
    isAuthenticated,
    sidebarCollapsed,
    toggleSidebarCollapsed,
    mobileSidebarOpen,
    setMobileSidebarOpen,
  } = useGuildForge();

  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#050907] text-[#F5F7F2] flex items-center justify-center px-4">
        <ForgeLoadingPanel
          variant="diamond"
          size="md"
          title="Authenticating..."
          subtitle="Preparing your GuildForge workspace..."
          className="max-w-sm w-full"
        />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return (
    <div className="min-h-screen bg-[#050907] text-[#F5F7F2] flex">
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={toggleSidebarCollapsed}
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <Outlet />
      </div>
    </div>
  );
}
