import React from 'react';
import { TopNav } from '../components/layout/TopNav';
import { useGuildForge } from '../context/GuildForgeContext';

export function AppLayout({ pageTitle, searchQuery = '', onSearchChange = () => {}, children }) {
  const { setMobileSidebarOpen } = useGuildForge();

  return (
    <>
      <TopNav
        pageTitle={pageTitle}
        searchQuery={searchQuery}
        onSearchChange={onSearchChange}
        onOpenMobile={() => setMobileSidebarOpen(true)}
      />
      <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1400px] w-full mx-auto">
        {children}
      </main>
    </>
  );
}
