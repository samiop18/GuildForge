import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { AppLayout } from '../layouts/AppLayout';
import { useGuildForge } from '../context/GuildForgeContext';
import { SKILL_KEYS } from '../data/skillDimensions';
import { SquadCard } from '../components/discovery/SquadCard';
import { JoinRequestModal } from '../components/discovery/JoinRequestModal';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { ForgeLoadingPanel } from '../components/common/Loaders';
import {
  SearchIcon,
  FilterIcon,
  GridViewIcon,
  ListViewIcon,
  CloseIcon,
} from '../components/common/Icons';
import { squadService } from '../services/squad.service';
import { mapApiSquadToUi } from '../utils/mappers';

const CATEGORIES = [
  'All',
  'AI/ML',
  'Web Development',
  'Open Innovation',
  'FinTech',
  'Social Impact',
  'Robotics',
];

const NEEDED_ROLE_PRESETS = [
  'Frontend Engineer',
  'Backend Architect',
  'AI/ML Engineer',
  'UI/UX Designer',
  'DevOps Engineer',
  'AI-Native Builder',
  'Full-Stack Developer',
];

const TECH_STACK_PRESETS = [
  'React',
  'Node.js',
  'Python',
  'TypeScript',
  'Tailwind CSS',
  'Next.js',
  'Docker',
  'MongoDB',
  'PyTorch',
  'Figma',
];

const PAGE_SIZE = 9;

export function SquadDiscoveryPage() {
  const { joinRequests, submitJoinRequest } = useGuildForge();

  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [viewMode, setViewMode] = useState('grid');
  const [filtersOpen, setFiltersOpen] = useState(false);

  const [selectedRoles, setSelectedRoles] = useState([]);
  const [customRoleInput, setCustomRoleInput] = useState('');
  const [techStacks, setTechStacks] = useState([]);
  const [techInput, setTechInput] = useState('');

  const [category, setCategory] = useState('All');
  const [requiredSkill, setRequiredSkill] = useState('All');
  const [minProficiency, setMinProficiency] = useState(0);
  const [maxTeamSize, setMaxTeamSize] = useState('All');
  const [openOnly, setOpenOnly] = useState(false);
  const [remoteOnly, setRemoteOnly] = useState(false);
  const [hackathonOnly, setHackathonOnly] = useState(false);
  const [page, setPage] = useState(1);

  const [squads, setSquads] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: PAGE_SIZE,
    totalResults: 0,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [requestSquad, setRequestSquad] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 280);
    return () => clearTimeout(timer);
  }, [search]);

  const fetchSquads = useCallback(
    async (signal) => {
      await Promise.resolve();
      if (signal?.aborted) return;
      setLoading(true);
      setError('');
      try {
        const res = await squadService.discoverSquads(
          {
            q: debouncedSearch.trim(),
            roles: selectedRoles,
            techStacks,
            category: category === 'All' ? '' : category,
            skill: requiredSkill === 'All' ? '' : requiredSkill,
            minProficiency: minProficiency > 0 ? minProficiency : '',
            maxSize: maxTeamSize === 'All' ? '' : maxTeamSize,
            openOnly: openOnly ? 'true' : '',
            collaborationMode: remoteOnly ? 'remote' : '',
            hackathonParticipation: hackathonOnly ? 'true' : '',
            page,
            limit: PAGE_SIZE,
          },
          { signal }
        );
        setSquads((res.data?.squads || []).map(mapApiSquadToUi));
        if (res.data?.pagination) {
          setPagination(res.data.pagination);
        }
      } catch (err) {
        if (err?.name === 'AbortError') return;
        setError(err.message || 'Unable to load squads.');
      } finally {
        setLoading(false);
      }
    },
    [
      debouncedSearch,
      selectedRoles,
      techStacks,
      category,
      requiredSkill,
      minProficiency,
      maxTeamSize,
      openOnly,
      remoteOnly,
      hackathonOnly,
      page,
    ]
  );

  useEffect(() => {
    const controller = new AbortController();
    fetchSquads(controller.signal);
    return () => controller.abort();
  }, [fetchSquads]);

  function toggleNeededRole(roleLabel) {
    const normalized = roleLabel.trim();
    if (!normalized) return;
    setPage(1);
    setSelectedRoles((prev) => {
      const exists = prev.some((r) => r.toLowerCase() === normalized.toLowerCase());
      return exists
        ? prev.filter((r) => r.toLowerCase() !== normalized.toLowerCase())
        : [...prev, normalized];
    });
  }

  function handleAddCustomRole(event) {
    if (event) event.preventDefault();
    const parts = customRoleInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (parts.length === 0) return;

    setPage(1);
    setSelectedRoles((prev) => {
      const next = [...prev];
      for (const p of parts) {
        if (!next.some((existing) => existing.toLowerCase() === p.toLowerCase())) {
          next.push(p);
        }
      }
      return next;
    });
    setCustomRoleInput('');
  }

  function toggleTechStack(stack) {
    const normalized = stack.trim();
    if (!normalized) return;
    setPage(1);
    setTechStacks((prev) => {
      const exists = prev.some((s) => s.toLowerCase() === normalized.toLowerCase());
      return exists
        ? prev.filter((s) => s.toLowerCase() !== normalized.toLowerCase())
        : [...prev, normalized];
    });
  }

  function handleAddCustomTech(event) {
    if (event) event.preventDefault();
    const parts = techInput
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (parts.length === 0) return;

    setPage(1);
    setTechStacks((prev) => {
      const next = [...prev];
      for (const p of parts) {
        if (!next.some((existing) => existing.toLowerCase() === p.toLowerCase())) {
          next.push(p);
        }
      }
      return next;
    });
    setTechInput('');
  }

  function clearFilters() {
    setSearch('');
    setDebouncedSearch('');
    setSelectedRoles([]);
    setCustomRoleInput('');
    setTechStacks([]);
    setTechInput('');
    setCategory('All');
    setRequiredSkill('All');
    setMinProficiency(0);
    setMaxTeamSize('All');
    setOpenOnly(false);
    setRemoteOnly(false);
    setHackathonOnly(false);
    setPage(1);
  }

  const activeFilterCount =
    selectedRoles.length +
    techStacks.length +
    (category !== 'All' ? 1 : 0) +
    (requiredSkill !== 'All' ? 1 : 0) +
    (minProficiency > 0 ? 1 : 0) +
    (maxTeamSize !== 'All' ? 1 : 0) +
    (openOnly ? 1 : 0) +
    (remoteOnly ? 1 : 0) +
    (hackathonOnly ? 1 : 0);

  return (
    <AppLayout pageTitle="Find Your Squad" searchQuery={search} onSearchChange={setSearch}>
      <div className="space-y-7">
        {/* Centered Navigation Switcher & Header */}
        <section className="flex flex-col items-center text-center space-y-4 pt-1">
          <div className="inline-flex items-center gap-1 p-1 rounded-2xl bg-[#101812] border border-white/10 shadow-lg">
            <Link
              to="/discovery"
              className="px-4 py-2 rounded-xl text-xs sm:text-sm font-medium text-[#A1AAA1] hover:text-[#F5F7F2] transition-colors"
            >
              Discover Developers
            </Link>
            <Link
              to="/discovery/teams"
              className="px-4 py-2 rounded-xl text-xs sm:text-sm font-medium bg-[#C6F45B] text-[#050907] shadow-[0_0_20px_-6px_rgba(198,244,91,0.65)]"
            >
              Find Your Squad
            </Link>
          </div>

          <div className="space-y-1.5 max-w-2xl">
            <h2
              className="text-2xl sm:text-3xl font-light text-[#F5F7F2]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Find Your <span className="text-[#C6F45B]">Squad</span>
            </h2>
            <p className="text-xs sm:text-sm text-[#A1AAA1]">
              Discover active project teams missing or needing your role and tech stack.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <Badge tone="lime">{pagination.totalResults} Squads</Badge>
            <Button variant="primary" size="sm" to="/squads/create">
              + Create Squad
            </Button>
          </div>
        </section>

        {/* Centered Advanced Search Bar + Filter Button + Desktop View Mode */}
        <section className="max-w-4xl mx-auto w-full space-y-3">
          <div className="flex items-center gap-2.5">
            <div className="relative flex-1">
              <SearchIcon className="w-4 h-4 text-[#C6F45B] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search squads by name, project, university, open role, or tech stack..."
                aria-label="Search squads"
                className="w-full rounded-2xl bg-[#101812] border border-white/12 pl-11 pr-4 py-3 text-sm text-[#F5F7F2] placeholder:text-[#68736A] focus:border-[#C6F45B] focus:outline-none shadow-[0_10px_30px_-15px_rgba(0,0,0,0.8)] transition-colors"
              />
            </div>

            <button
              type="button"
              onClick={() => setFiltersOpen((prev) => !prev)}
              aria-expanded={filtersOpen}
              aria-label="Toggle squad filters"
              className={`inline-flex items-center gap-2 rounded-2xl px-4 py-3 text-xs sm:text-sm border transition-colors cursor-pointer shrink-0 ${
                filtersOpen || activeFilterCount > 0
                  ? 'bg-[#151E17] border-[#C6F45B]/50 text-[#C6F45B]'
                  : 'bg-[#101812] border-white/12 text-[#A1AAA1] hover:text-[#F5F7F2] hover:border-white/25'
              }`}
            >
              <FilterIcon className="w-4 h-4" />
              <span className="hidden sm:inline">Filters</span>
              {activeFilterCount > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-[#C6F45B] text-[#050907] text-[10px] font-mono font-semibold">
                  {activeFilterCount}
                </span>
              )}
            </button>

            <div
              className="hidden md:inline-flex items-center p-1 rounded-2xl bg-[#101812] border border-white/12 shrink-0"
              role="group"
              aria-label="View mode"
            >
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                aria-label="Grid view"
                aria-pressed={viewMode === 'grid'}
                title="Grid view"
                className={`p-2 rounded-xl transition-colors cursor-pointer ${
                  viewMode === 'grid'
                    ? 'bg-[#C6F45B] text-[#050907]'
                    : 'text-[#A1AAA1] hover:text-[#F5F7F2]'
                }`}
              >
                <GridViewIcon className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                aria-label="List view"
                aria-pressed={viewMode === 'list'}
                title="List view"
                className={`p-2 rounded-xl transition-colors cursor-pointer ${
                  viewMode === 'list'
                    ? 'bg-[#C6F45B] text-[#050907]'
                    : 'text-[#A1AAA1] hover:text-[#F5F7F2]'
                }`}
              >
                <ListViewIcon className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Quick Role & Stack Summary Pills */}
          {activeFilterCount > 0 && (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              {selectedRoles.map((roleLabel) => (
                <button
                  key={roleLabel}
                  type="button"
                  onClick={() => toggleNeededRole(roleLabel)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#C6F45B]/15 border border-[#C6F45B]/40 text-[#C6F45B] cursor-pointer"
                >
                  <span>Needs: {roleLabel}</span>
                  <CloseIcon className="w-3 h-3" />
                </button>
              ))}

              {techStacks.map((stack) => (
                <button
                  key={stack}
                  type="button"
                  onClick={() => toggleTechStack(stack)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#C6F45B]/15 border border-[#C6F45B]/40 text-[#C6F45B] cursor-pointer"
                >
                  <span>Stack: {stack}</span>
                  <CloseIcon className="w-3 h-3" />
                </button>
              ))}

              <button
                type="button"
                onClick={clearFilters}
                className="text-[#A1AAA1] hover:text-[#F5F7F2] underline ml-1 cursor-pointer"
              >
                Clear All
              </button>
            </div>
          )}

          {filtersOpen && (
            <div className="forge-card rounded-2xl p-5 sm:p-6 space-y-5 border border-[#C6F45B]/25">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div className="text-xs font-mono uppercase tracking-wider text-[#C6F45B]">
                  Filter Squads by Needed Roles &amp; Tech Stacks
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="text-xs text-[#C6F45B] hover:underline cursor-pointer"
                  >
                    Reset All
                  </button>
                  <button
                    type="button"
                    onClick={() => setFiltersOpen(false)}
                    className="text-xs text-[#A1AAA1] hover:text-[#F5F7F2] cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              </div>

              {/* 1. Roles Needed / Missing */}
              <div className="space-y-3">
                <span className="text-xs text-[#A1AAA1] block">
                  Teams Missing or Requiring Roles (select one or more)
                </span>

                <form onSubmit={handleAddCustomRole} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={customRoleInput}
                    onChange={(e) => setCustomRoleInput(e.target.value)}
                    placeholder="Type a role (e.g. ML Engineer, Product Designer, Smart Contracts)..."
                    aria-label="Add needed role"
                    className="flex-1 rounded-xl bg-[#0B100D] border border-white/12 px-3.5 py-2 text-xs text-[#F5F7F2] placeholder:text-[#68736A] focus:border-[#C6F45B] focus:outline-none"
                  />
                  <Button type="submit" variant="secondary" size="sm">
                    Add
                  </Button>
                </form>

                <div className="flex flex-wrap items-center gap-1.5">
                  {NEEDED_ROLE_PRESETS.map((roleOpt) => {
                    const active = selectedRoles.some(
                      (r) => r.toLowerCase() === roleOpt.toLowerCase()
                    );
                    return (
                      <button
                        key={roleOpt}
                        type="button"
                        onClick={() => toggleNeededRole(roleOpt)}
                        className={`px-2.5 py-1 rounded-lg text-xs border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#C6F45B]/15 border-[#C6F45B] text-[#C6F45B]'
                            : 'bg-[#0B100D] border-white/10 text-[#A1AAA1] hover:text-[#F5F7F2]'
                        }`}
                      >
                        {roleOpt}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 2. Required Tech Stacks */}
              <div className="space-y-3 pt-3 border-t border-white/10">
                <span className="text-xs text-[#A1AAA1] block">
                  Teams Requiring Tech Stacks
                </span>

                <form onSubmit={handleAddCustomTech} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={techInput}
                    onChange={(e) => setTechInput(e.target.value)}
                    placeholder="Type a tech stack (e.g. React, Python, FastAPI)..."
                    aria-label="Add squad tech stack"
                    className="flex-1 rounded-xl bg-[#0B100D] border border-white/12 px-3.5 py-2 text-xs text-[#F5F7F2] placeholder:text-[#68736A] focus:border-[#C6F45B] focus:outline-none"
                  />
                  <Button type="submit" variant="secondary" size="sm">
                    Add
                  </Button>
                </form>

                <div className="flex flex-wrap items-center gap-1.5">
                  {TECH_STACK_PRESETS.map((stack) => {
                    const active = techStacks.some(
                      (s) => s.toLowerCase() === stack.toLowerCase()
                    );
                    return (
                      <button
                        key={stack}
                        type="button"
                        onClick={() => toggleTechStack(stack)}
                        className={`px-2.5 py-1 rounded-lg text-xs border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#C6F45B]/15 border-[#C6F45B] text-[#C6F45B]'
                            : 'bg-[#0B100D] border-white/10 text-[#A1AAA1] hover:text-[#F5F7F2]'
                        }`}
                      >
                        {stack}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3. Additional Squad Attributes */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 pt-3 border-t border-white/10">
                <div className="space-y-1.5">
                  <label htmlFor="sq-f-cat" className="text-xs text-[#A1AAA1] block">
                    Category
                  </label>
                  <select
                    id="sq-f-cat"
                    value={category}
                    onChange={(e) => {
                      setCategory(e.target.value);
                      setPage(1);
                    }}
                    className="w-full rounded-xl bg-[#0B100D] border border-white/10 px-3 py-2 text-xs text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none"
                  >
                    {CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="sq-f-skill" className="text-xs text-[#A1AAA1] block">
                    Required Skill Axis
                  </label>
                  <select
                    id="sq-f-skill"
                    value={requiredSkill}
                    onChange={(e) => {
                      setRequiredSkill(e.target.value);
                      setPage(1);
                    }}
                    className="w-full rounded-xl bg-[#0B100D] border border-white/10 px-3 py-2 text-xs text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none"
                  >
                    <option value="All">Any Skill</option>
                    {SKILL_KEYS.map((sk) => (
                      <option key={sk} value={sk}>
                        {sk}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="sq-f-size" className="text-xs text-[#A1AAA1] block">
                    Max Team Size
                  </label>
                  <select
                    id="sq-f-size"
                    value={maxTeamSize}
                    onChange={(e) => {
                      setMaxTeamSize(e.target.value);
                      setPage(1);
                    }}
                    className="w-full rounded-xl bg-[#0B100D] border border-white/10 px-3 py-2 text-xs text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none"
                  >
                    <option value="All">Any Size</option>
                    <option value="3">Up to 3</option>
                    <option value="4">Up to 4</option>
                    <option value="5">Up to 5</option>
                    <option value="8">Up to 8</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="text-[#A1AAA1]">Min Req Score</span>
                    <span className="font-mono text-[#C6F45B]">{minProficiency}/10</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="9"
                    value={minProficiency}
                    onChange={(e) => {
                      setMinProficiency(Number(e.target.value));
                      setPage(1);
                    }}
                    aria-label="Minimum required proficiency"
                    className="w-full accent-[#C6F45B]"
                  />
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-5 pt-2 border-t border-white/10 text-xs text-[#A1AAA1]">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={openOnly}
                    onChange={(e) => {
                      setOpenOnly(e.target.checked);
                      setPage(1);
                    }}
                    className="w-4 h-4 accent-[#C6F45B]"
                  />
                  <span>Open Positions Only</span>
                </label>

                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={remoteOnly}
                    onChange={(e) => {
                      setRemoteOnly(e.target.checked);
                      setPage(1);
                    }}
                    className="w-4 h-4 accent-[#C6F45B]"
                  />
                  <span>Remote Collaboration</span>
                </label>

                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={hackathonOnly}
                    onChange={(e) => {
                      setHackathonOnly(e.target.checked);
                      setPage(1);
                    }}
                    className="w-4 h-4 accent-[#C6F45B]"
                  />
                  <span>Hackathon Squads</span>
                </label>
              </div>
            </div>
          )}
        </section>

        {error && (
          <div
            role="alert"
            className="rounded-2xl bg-red-500/10 border border-red-500/30 p-5 flex items-center justify-between"
          >
            <span className="text-sm text-red-300">{error}</span>
            <Button variant="secondary" size="sm" onClick={() => fetchSquads()}>
              Retry
            </Button>
          </div>
        )}

        {/* Squad Grid */}
        {loading ? (
          <ForgeLoadingPanel
            variant="wave"
            size="md"
            title="Discovering Open Squads"
            subtitle="Finding teams needing your role and tech stack..."
            className="min-h-[260px]"
          />
        ) : squads.length === 0 ? (
          <div className="forge-card rounded-2xl p-8 text-center space-y-3">
            <p className="text-sm text-[#A1AAA1]">
              No squads found missing or needing those roles and tech stacks.
            </p>
            <div className="flex justify-center gap-2.5">
              <Button variant="outlineLime" size="sm" onClick={clearFilters}>
                Reset Filters
              </Button>
              <Button variant="primary" size="sm" to="/squads/create">
                Create Squad
              </Button>
            </div>
          </div>
        ) : (
          <>
            <div
              className={`discovery-cards-stage ${
                viewMode === 'list'
                  ? 'max-w-4xl mx-auto space-y-4'
                  : 'grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 items-stretch'
              }`}
            >
              {squads.map((squad) => {
                const hasRequested = joinRequests.some(
                  (r) => r.squadId === squad.id && r.status === 'pending'
                );
                return (
                  <SquadCard
                    key={squad.id}
                    squad={squad}
                    viewMode={viewMode}
                    hasRequested={hasRequested}
                    onRequestJoin={(sq) => setRequestSquad(sq)}
                  />
                );
              })}
            </div>

            {pagination.totalPages > 1 && (
              <div className="flex items-center justify-between pt-3 border-t border-white/10">
                <span className="text-xs text-[#A1AAA1] font-mono">
                  Page {pagination.page} of {pagination.totalPages} ({pagination.totalResults}{' '}
                  total)
                </span>
                <div className="flex items-center gap-2">
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={pagination.page <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                  >
                    Previous
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    disabled={pagination.page >= pagination.totalPages}
                    onClick={() => setPage((p) => Math.min(pagination.totalPages, p + 1))}
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}
          </>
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
