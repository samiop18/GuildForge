import React, { useState, useMemo } from 'react';
import { AppLayout } from '../layouts/AppLayout';
import {
  CURRENT_USER,
  TRENDING_HACKATHONS,
  TRENDING_SQUADS,
  TOP_DEVELOPER_MATCHES,
} from '../data/mockData';
import { StatCards } from '../components/dashboard/StatCards';

import { TrendingHackathons } from '../components/dashboard/HackathonCard';
import { TrendingSquads } from '../components/dashboard/TrendingSquads';
import { DeveloperMatches } from '../components/dashboard/DeveloperMatches';

export function DashboardPage() {
  const [searchQuery, setSearchQuery] = useState('');

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredHackathons = useMemo(() => {
    if (!normalizedQuery) return TRENDING_HACKATHONS;
    return TRENDING_HACKATHONS.filter(
      (h) =>
        h.name.toLowerCase().includes(normalizedQuery) ||
        h.description.toLowerCase().includes(normalizedQuery) ||
        h.tracks.some((t) => t.toLowerCase().includes(normalizedQuery))
    );
  }, [normalizedQuery]);

  const filteredSquads = useMemo(() => {
    if (!normalizedQuery) return TRENDING_SQUADS;
    return TRENDING_SQUADS.filter(
      (s) =>
        s.name.toLowerCase().includes(normalizedQuery) ||
        s.description.toLowerCase().includes(normalizedQuery) ||
        s.skills.some((sk) => sk.toLowerCase().includes(normalizedQuery))
    );
  }, [normalizedQuery]);

  const filteredDevelopers = useMemo(() => {
    if (!normalizedQuery) return TOP_DEVELOPER_MATCHES;
    return TOP_DEVELOPER_MATCHES.filter(
      (d) =>
        d.name.toLowerCase().includes(normalizedQuery) ||
        d.role.toLowerCase().includes(normalizedQuery) ||
        d.skills.some((sk) => sk.toLowerCase().includes(normalizedQuery))
    );
  }, [normalizedQuery]);

  return (
    <AppLayout
      pageTitle="Dashboard"
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
    >
      <div className="space-y-7">
        {/* A. Welcome Section */}
        <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2
              className="text-2xl sm:text-3xl font-light tracking-tight text-[#F5F7F2]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Hey, <span className="text-[#C6F45B]">{CURRENT_USER.firstName}</span>
            </h2>
            <p className="text-sm text-[#A1AAA1] mt-1">
              Your next great collaboration starts here.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 self-start sm:self-auto px-3.5 py-1.5 rounded-full bg-[#101812] border border-[#C6F45B]/30 text-xs text-[#F5F7F2]">
            <span className="w-2 h-2 rounded-full bg-[#C6F45B] animate-pulse" />
            <span>{CURRENT_USER.status}</span>
          </div>
        </section>

        {/* B. Statistics Section */}
        <StatCards />

        {/* C. Trending Hackathons */}
        <TrendingHackathons hackathons={filteredHackathons} />

        {/* D. Top Developer Matches */}
        <DeveloperMatches developers={filteredDevelopers} />

        {/* E. Trending Squads */}
        <TrendingSquads squads={filteredSquads} />


      </div>
    </AppLayout>
  );
}
