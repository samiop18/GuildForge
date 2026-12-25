import React, { useMemo, useState } from 'react';
import { AppLayout } from '../layouts/AppLayout';
import { useGuildForge, calculateCompatibility } from '../context/GuildForgeContext';
import { TRENDING_HACKATHONS } from '../data/mockData';
import { StatCards } from '../components/dashboard/StatCards';
import { TrendingHackathons } from '../components/dashboard/HackathonCard';
import { TrendingSquads } from '../components/dashboard/TrendingSquads';
import { DeveloperMatches } from '../components/dashboard/DeveloperMatches';

export function DashboardPage() {
  const { userProfile, discoverableSquads, developers } = useGuildForge();
  const [searchQuery, setSearchQuery] = useState('');

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const firstName = userProfile.fullName?.split(' ')[0] || 'Builder';

  const mappedSquads = useMemo(() => {
    return discoverableSquads.slice(0, 6).map((sq) => ({
      ...sq,
      squadRouteId: sq.id,
      logo: sq.logo || sq.avatar,
      skills: (sq.technologies || []).slice(0, 3),
      memberSummary: `${sq.memberIds?.length || sq.members?.length || 1} / ${sq.maximumMembers || sq.maxSize || 4} Members`,
      synergy: calculateCompatibility(userProfile.skills, sq.requiredSkills),
    }));
  }, [discoverableSquads, userProfile.skills]);

  const mappedDevelopers = useMemo(() => {
    return developers.slice(0, 6).map((dev) => ({
      id: dev.id,
      name: dev.fullName,
      username: dev.username,
      initials: dev.initials,
      avatar: dev.avatar,
      gender: dev.gender || 'others',
      role: dev.primarySpecialization || 'Software Developer',
      skills: Object.values(dev.technologies || {}).flat().slice(0, 3),
      match: calculateCompatibility(userProfile.skills, dev.skills),
      availability: dev.availability || 'Available',
      bio: dev.intro || '',
    }));
  }, [developers, userProfile.skills]);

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
    if (!normalizedQuery) return mappedSquads.slice(0, 3);
    return mappedSquads.filter(
      (s) =>
        s.name.toLowerCase().includes(normalizedQuery) ||
        (s.projectTitle || '').toLowerCase().includes(normalizedQuery) ||
        (s.description || '').toLowerCase().includes(normalizedQuery) ||
        (s.universityName || '').toLowerCase().includes(normalizedQuery) ||
        (s.leaderRole || '').toLowerCase().includes(normalizedQuery) ||
        s.skills.some((sk) => sk.toLowerCase().includes(normalizedQuery))
    );
  }, [mappedSquads, normalizedQuery]);

  const filteredDevelopers = useMemo(() => {
    if (!normalizedQuery) return mappedDevelopers.slice(0, 3);
    return mappedDevelopers.filter(
      (d) =>
        d.name.toLowerCase().includes(normalizedQuery) ||
        d.role.toLowerCase().includes(normalizedQuery) ||
        d.skills.some((sk) => sk.toLowerCase().includes(normalizedQuery))
    );
  }, [mappedDevelopers, normalizedQuery]);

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
              Hey, <span className="text-[#C6F45B]">{firstName}</span>
            </h2>
            <p className="text-sm text-[#A1AAA1] mt-1">
              Your next great collaboration starts here.
            </p>
          </div>

          <div className="inline-flex items-center gap-2 self-start sm:self-auto px-3.5 py-1.5 rounded-full bg-[#101812] border border-[#C6F45B]/30 text-xs text-[#F5F7F2]">
            <span className="w-2 h-2 rounded-full bg-[#C6F45B] animate-pulse" />
            <span>{userProfile.availability || 'Available'}</span>
          </div>
        </section>

        {/* B. Statistics Section */}
        <StatCards />

        {/* C. Trending Hackathons */}
        <TrendingHackathons hackathons={filteredHackathons} />

        {/* D. Trending Squads */}
        <TrendingSquads squads={filteredSquads} />

        {/* E. Top Developer Matches */}
        <DeveloperMatches developers={filteredDevelopers} />
      </div>
    </AppLayout>
  );
}
