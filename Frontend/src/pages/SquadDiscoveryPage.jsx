import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { AppLayout } from '../layouts/AppLayout';
import { useGuildForge, calculateCompatibility } from '../context/GuildForgeContext';
import { SKILL_KEYS } from '../data/skillDimensions';
import { SquadCard } from '../components/discovery/SquadCard';
import { JoinRequestModal } from '../components/discovery/JoinRequestModal';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { SearchIcon } from '../components/common/Icons';

export function SquadDiscoveryPage() {
  const { userProfile, squads, joinRequests, submitJoinRequest } = useGuildForge();

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');
  const [requiredSkill, setRequiredSkill] = useState('All');
  const [minProficiency, setMinProficiency] = useState(0);
  const [maxTeamSize, setMaxTeamSize] = useState('All');
  const [openOnly, setOpenOnly] = useState(true);
  const [remoteOnly, setRemoteOnly] = useState(false);
  const [hackathonOnly, setHackathonOnly] = useState(false);

  const [requestSquad, setRequestSquad] = useState(null);

  const categories = useMemo(
    () => ['All', ...new Set(squads.map((s) => s.category))],
    [squads]
  );

  function clearFilters() {
    setSearch('');
    setCategory('All');
    setRequiredSkill('All');
    setMinProficiency(0);
    setMaxTeamSize('All');
    setOpenOnly(true);
    setRemoteOnly(false);
    setHackathonOnly(false);
  }

  const filteredSquads = useMemo(() => {
    const q = search.trim().toLowerCase();

    return squads
      .map((squad) => ({
        squad,
        compatibility: calculateCompatibility(userProfile.skills, squad.requiredSkills),
      }))
      .filter(({ squad }) => {
        if (q) {
          const roles = squad.openRoles.map((r) => r.role).join(' ');
          const haystack = `${squad.name} ${squad.projectTitle} ${squad.category} ${squad.technologies.join(' ')} ${roles}`.toLowerCase();
          if (!haystack.includes(q)) return false;
        }
        if (category !== 'All' && squad.category !== category) return false;
        if (remoteOnly && !squad.remote) return false;
        if (hackathonOnly && !squad.hackathonParticipation) return false;
        if (openOnly && !squad.openRoles.some((r) => r.status === 'Open')) return false;
        if (maxTeamSize !== 'All' && squad.maxSize > Number(maxTeamSize)) return false;
        if (requiredSkill !== 'All') {
          const reqVal = squad.requiredSkills?.[requiredSkill] || 0;
          if (reqVal < Math.max(6, minProficiency)) return false;
        } else if (minProficiency > 0) {
          const maxReq = Math.max(...Object.values(squad.requiredSkills || {}));
          if (maxReq < minProficiency) return false;
        }
        return true;
      })
      .sort((a, b) => b.compatibility - a.compatibility);
  }, [
    squads,
    userProfile.skills,
    search,
    category,
    remoteOnly,
    hackathonOnly,
    openOnly,
    maxTeamSize,
    requiredSkill,
    minProficiency,
  ]);

  return (
    <AppLayout pageTitle="Find Your Squad" searchQuery={search} onSearchChange={setSearch}>
      <div className="space-y-6">
        {/* Workflow Switcher + Header */}
        <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#101812] border border-white/10 mb-4">
              <Link
                to="/discovery"
                className="px-3.5 py-1.5 rounded-lg text-xs font-medium text-[#A1AAA1] hover:text-[#F5F7F2]"
              >
                Discover Developers
              </Link>
              <Link
                to="/discovery/teams"
                className="px-3.5 py-1.5 rounded-lg text-xs font-medium bg-[#C6F45B] text-[#050907]"
              >
                Find Your Squad
              </Link>
            </div>

            <h2
              className="text-2xl sm:text-3xl font-light text-[#F5F7F2]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Find Your <span className="text-[#C6F45B]">Squad</span>
            </h2>
            <p className="text-sm text-[#A1AAA1] mt-1">
              Discover teams that need your skills and are ready to build something extraordinary.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <Badge tone="lime">{filteredSquads.length} Squads</Badge>
            <Button variant="primary" size="sm" to="/squads/create">
              + Create Squad
            </Button>
          </div>
        </section>

        {/* Search & Filters */}
        <section className="forge-card rounded-2xl p-5 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="md:col-span-5 relative">
              <SearchIcon className="w-4 h-4 text-[#68736A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search squad, project title, role, or tech..."
                aria-label="Search squads"
                className="w-full rounded-xl bg-[#0B100D] border border-white/10 pl-10 pr-3 py-2 text-sm text-[#F5F7F2] placeholder:text-[#68736A] focus:border-[#C6F45B] focus:outline-none"
              />
            </div>

            <div className="md:col-span-3">
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                aria-label="Filter by project category"
                className="w-full rounded-xl bg-[#0B100D] border border-white/10 px-3 py-2 text-sm text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none"
              >
                {categories.map((c) => (
                  <option key={c} value={c}>
                    Category: {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <select
                value={requiredSkill}
                onChange={(e) => setRequiredSkill(e.target.value)}
                aria-label="Filter by required skill"
                className="w-full rounded-xl bg-[#0B100D] border border-white/10 px-3 py-2 text-sm text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none"
              >
                <option value="All">Skill: Any</option>
                {SKILL_KEYS.map((sk) => (
                  <option key={sk} value={sk}>
                    {sk}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <select
                value={maxTeamSize}
                onChange={(e) => setMaxTeamSize(e.target.value)}
                aria-label="Filter by maximum team size"
                className="w-full rounded-xl bg-[#0B100D] border border-white/10 px-3 py-2 text-sm text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none"
              >
                <option value="All">Size: Any</option>
                <option value="3">Up to 3</option>
                <option value="4">Up to 4</option>
                <option value="5">Up to 5</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-white/10 text-xs text-[#A1AAA1]">
            <div className="flex flex-wrap items-center gap-5">
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={openOnly}
                  onChange={(e) => setOpenOnly(e.target.checked)}
                  className="w-4 h-4 accent-[#C6F45B]"
                />
                <span>Open Positions Only</span>
              </label>

              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={remoteOnly}
                  onChange={(e) => setRemoteOnly(e.target.checked)}
                  className="w-4 h-4 accent-[#C6F45B]"
                />
                <span>Remote Collaboration</span>
              </label>

              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={hackathonOnly}
                  onChange={(e) => setHackathonOnly(e.target.checked)}
                  className="w-4 h-4 accent-[#C6F45B]"
                />
                <span>Hackathon Squads</span>
              </label>

              <div className="flex items-center gap-2">
                <span>Min Req:</span>
                <input
                  type="range"
                  min="0"
                  max="9"
                  value={minProficiency}
                  onChange={(e) => setMinProficiency(Number(e.target.value))}
                  aria-label="Minimum required proficiency"
                  className="w-24 accent-[#C6F45B]"
                />
                <span className="font-mono text-[#C6F45B]">{minProficiency}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={clearFilters}
              className="text-[#C6F45B] hover:underline cursor-pointer"
            >
              Clear All
            </button>
          </div>
        </section>

        {/* Squad Grid */}
        {filteredSquads.length === 0 ? (
          <div className="forge-card rounded-2xl p-8 text-center space-y-3">
            <p className="text-sm text-[#A1AAA1]">No squads match your current filters.</p>
            <Button variant="outlineLime" size="sm" onClick={clearFilters}>
              Reset Filters
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {filteredSquads.map(({ squad, compatibility }) => (
              <SquadCard
                key={squad.id}
                squad={squad}
                compatibility={compatibility}
                hasRequested={joinRequests.some((r) => r.squadId === squad.id)}
                onRequestJoin={(sq) => setRequestSquad(sq)}
              />
            ))}
          </div>
        )}
      </div>

      <JoinRequestModal
        squad={requestSquad}
        open={Boolean(requestSquad)}
        onClose={() => setRequestSquad(null)}
        onSubmit={submitJoinRequest}
      />
    </AppLayout>
  );
}
