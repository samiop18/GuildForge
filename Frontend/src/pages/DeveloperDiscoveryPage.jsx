import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AppLayout } from '../layouts/AppLayout';
import { useGuildForge } from '../context/GuildForgeContext';
import { SKILL_KEYS } from '../data/skillDimensions';
import { DeveloperCard } from '../components/discovery/DeveloperCard';
import { InviteDeveloperModal } from '../components/discovery/InviteDeveloperModal';
import { Button } from '../components/common/Button';
import { Badge } from '../components/common/Badge';
import { ForgeLoadingPanel } from '../components/common/Loaders';
import {
  DISCOVERY_ROLE_OPTIONS,
  resolveDiscoveryRoleOption,
} from '../utils/discoveryRedirect';
import {
  SearchIcon,
  FilterIcon,
  GridViewIcon,
  ListViewIcon,
  MaleIcon,
  FemaleIcon,
  ChevronDownIcon,
  CloseIcon,
} from '../components/common/Icons';
import { discoveryService } from '../services/discovery.service';
import { universityService } from '../services/university.service';
import { mapApiUserToUi } from '../utils/mappers';

const PAGE_SIZE = 9;

const ROLE_OPTIONS = DISCOVERY_ROLE_OPTIONS;

function clampMinSkillParam(raw) {
  const n = Number(raw);
  if (!Number.isFinite(n) || n <= 0) return 0;
  return Math.min(10, Math.max(0, Math.round(n)));
}

function readInitialFilters(searchParams) {
  const q = searchParams.get('q') || '';
  const rawRole = searchParams.get('role') || '';
  const resolvedRole = rawRole ? resolveDiscoveryRoleOption(rawRole) : 'All';
  const rawGender = (searchParams.get('gender') || '').toLowerCase();
  const gender = rawGender === 'male' || rawGender === 'female' ? rawGender : 'all';

  const universityId = searchParams.get('universityId') || '';
  const universityName = searchParams.get('universityName') || '';
  const selectedUniversities =
    universityId || universityName
      ? [{ id: universityId, name: universityName || 'Selected University' }]
      : [];

  const skillMins = {
    Frontend: clampMinSkillParam(searchParams.get('minFrontend')),
    Backend: clampMinSkillParam(searchParams.get('minBackend')),
    'AI/ML': clampMinSkillParam(searchParams.get('minAiMl')),
    'UI/UX': clampMinSkillParam(searchParams.get('minUiUx')),
    DevOps: clampMinSkillParam(searchParams.get('minDevOps')),
    'Vibe Coding': clampMinSkillParam(searchParams.get('minVibeCoding')),
  };

  const techStacks = (searchParams.get('tech') || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const rawSort = searchParams.get('sort') || 'match';
  const sortBy = ['match', 'recent', 'experience', 'skill', 'alpha'].includes(rawSort)
    ? rawSort
    : 'match';

  const inviteSquadId = searchParams.get('inviteSquadId') || '';
  const inviteSquadName = searchParams.get('inviteSquadName') || '';
  const inviteRole = searchParams.get('inviteRole') || '';
  const recruitContext =
    inviteSquadId || inviteRole
      ? {
          squadId: inviteSquadId,
          squadName: inviteSquadName || 'Your Squad',
          role: inviteRole,
        }
      : null;

  return {
    q,
    selectedRole: resolvedRole || 'All',
    gender,
    selectedUniversities,
    skillMins,
    techStacks,
    sortBy,
    recruitContext,
  };
}

const GENDER_OPTIONS = [
  { value: 'all', label: 'Not Required' },
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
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

const INITIAL_SKILL_MINS = {
  Frontend: 0,
  Backend: 0,
  'AI/ML': 0,
  'UI/UX': 0,
  DevOps: 0,
  'Vibe Coding': 0,
};

export function DeveloperDiscoveryPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [initialFilters] = useState(() => readInitialFilters(searchParams));

  const { userProfile, squads, connectedDevIds, toggleConnection, inviteDeveloperToSquad } =
    useGuildForge();
  const [inviteTarget, setInviteTarget] = useState(null);
  const [recruitContext, setRecruitContext] = useState(initialFilters.recruitContext);

  const [search, setSearch] = useState(initialFilters.q);
  const [debouncedSearch, setDebouncedSearch] = useState(initialFilters.q);
  const [viewMode, setViewMode] = useState('grid');
  const [filtersOpen, setFiltersOpen] = useState(false);

  // 1. Role
  const [selectedRole, setSelectedRole] = useState(initialFilters.selectedRole);
  // 2. Gender (male, female, or not required)
  const [gender, setGender] = useState(initialFilters.gender);
  // 3. Universities (multiple, single, or any when empty)
  const [universityList, setUniversityList] = useState([]);
  const [selectedUniversities, setSelectedUniversities] = useState(
    initialFilters.selectedUniversities
  );
  const [uniDropdownOpen, setUniDropdownOpen] = useState(false);
  const [uniSearch, setUniSearch] = useState('');
  const uniDropdownRef = useRef(null);
  // 4. Manual 6-axis skill bars
  const [skillMins, setSkillMins] = useState(initialFilters.skillMins);
  // 5. Required tech stacks
  const [techStacks, setTechStacks] = useState(initialFilters.techStacks);
  const [techInput, setTechInput] = useState('');
  // 6. Sort by
  const [sortBy, setSortBy] = useState(initialFilters.sortBy);

  const [page, setPage] = useState(1);
  const [developers, setDevelopers] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: PAGE_SIZE,
    totalResults: 0,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    universityService
      .listUniversities('', 100)
      .then((res) => {
        if (!active) return;
        setUniversityList(res.data?.universities || []);
      })
      .catch(() => {
        // Ignore silent preload failure; user can still search via search bar
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    function handleOutside(event) {
      if (uniDropdownRef.current && !uniDropdownRef.current.contains(event.target)) {
        setUniDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 280);
    return () => clearTimeout(timer);
  }, [search]);

  const fetchDevelopers = useCallback(
    async (signal) => {
      await Promise.resolve();
      if (signal?.aborted) return;
      setLoading(true);
      setError('');
      try {
        const res = await discoveryService.listDevelopers(
          {
            q: debouncedSearch.trim(),
            role: selectedRole === 'All' ? '' : selectedRole,
            gender: gender === 'all' ? '' : gender,
            universityIds: selectedUniversities.map((u) => u.id).filter(Boolean),
            universities: selectedUniversities.map((u) => u.name).filter(Boolean),
            minFrontend: skillMins.Frontend > 0 ? skillMins.Frontend : '',
            minBackend: skillMins.Backend > 0 ? skillMins.Backend : '',
            minAiMl: skillMins['AI/ML'] > 0 ? skillMins['AI/ML'] : '',
            minUiUx: skillMins['UI/UX'] > 0 ? skillMins['UI/UX'] : '',
            minDevOps: skillMins.DevOps > 0 ? skillMins.DevOps : '',
            minVibeCoding: skillMins['Vibe Coding'] > 0 ? skillMins['Vibe Coding'] : '',
            techStacks,
            sort: sortBy,
            excludeSelf: 'true',
            page,
            limit: PAGE_SIZE,
          },
          { signal }
        );

        setDevelopers((res.data?.developers || []).map(mapApiUserToUi));
        if (res.data?.pagination) {
          setPagination(res.data.pagination);
        }
      } catch (err) {
        if (err?.name === 'AbortError') return;
        setError(err.message || 'Failed to load developers.');
      } finally {
        setLoading(false);
      }
    },
    [
      debouncedSearch,
      selectedRole,
      gender,
      selectedUniversities,
      skillMins,
      techStacks,
      sortBy,
      page,
    ]
  );

  useEffect(() => {
    const controller = new AbortController();
    fetchDevelopers(controller.signal);
    return () => controller.abort();
  }, [fetchDevelopers]);

  function toggleUniversity(uni) {
    setPage(1);
    setSelectedUniversities((prev) => {
      const exists = prev.some((item) => item.id === uni.id || item.name === uni.name);
      return exists
        ? prev.filter((item) => item.id !== uni.id && item.name !== uni.name)
        : [...prev, uni];
    });
  }

  function handleSkillMinChange(axis, value) {
    setPage(1);
    setSkillMins((prev) => ({
      ...prev,
      [axis]: Number(value) || 0,
    }));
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

  function clearAllFilters() {
    setSearch('');
    setDebouncedSearch('');
    setSelectedRole('All');
    setGender('all');
    setSelectedUniversities([]);
    setUniSearch('');
    setSkillMins(INITIAL_SKILL_MINS);
    setTechStacks([]);
    setTechInput('');
    setSortBy('match');
    setRecruitContext(null);
    setPage(1);
    if (searchParams.toString()) {
      setSearchParams({}, { replace: true });
    }
  }

  const adjustedSkillCount = Object.values(skillMins).filter((v) => v > 0).length;
  const activeFilterCount =
    (selectedRole !== 'All' ? 1 : 0) +
    (gender !== 'all' ? 1 : 0) +
    selectedUniversities.length +
    adjustedSkillCount +
    techStacks.length +
    (sortBy !== 'match' ? 1 : 0);

  const filteredUniversityOptions = universityList.filter((uni) => {
    const q = uniSearch.trim().toLowerCase();
    if (!q) return true;
    return (
      uni.name.toLowerCase().includes(q) ||
      (uni.shortName || '').toLowerCase().includes(q) ||
      (uni.domain || '').toLowerCase().includes(q)
    );
  });

  return (
    <AppLayout pageTitle="Discover Developers" searchQuery={search} onSearchChange={setSearch}>
      <div className="space-y-7">
        {/* Centered Navigation Switcher & Header */}
        <section className="flex flex-col items-center text-center space-y-4 pt-1">
          <div className="inline-flex items-center gap-1 p-1 rounded-2xl bg-[#101812] border border-white/10 shadow-lg">
            <Link
              to="/discovery"
              className="px-4 py-2 rounded-xl text-xs sm:text-sm font-medium bg-[#C6F45B] text-[#050907] shadow-[0_0_20px_-6px_rgba(198,244,91,0.65)]"
            >
              Discover Developers
            </Link>
            <Link
              to="/discovery/teams"
              className="px-4 py-2 rounded-xl text-xs sm:text-sm font-medium text-[#A1AAA1] hover:text-[#F5F7F2] transition-colors"
            >
              Find Your Squad
            </Link>
          </div>

          <div className="space-y-1.5 max-w-2xl">
            <h2
              className="text-2xl sm:text-3xl font-light text-[#F5F7F2]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Discover <span className="text-[#C6F45B]">Developers</span>
            </h2>
            <p className="text-xs sm:text-sm text-[#A1AAA1]">
              Search by username, name, university, role, or tech stack and filter builders across 6 skill dimensions.
            </p>
          </div>

          <Badge tone="neutral">{pagination.totalResults} Builders Available</Badge>
        </section>

        {/* Centered Search Bar + Filter Toggle + Desktop View Mode */}
        <section className="max-w-4xl mx-auto w-full space-y-3">
          {recruitContext && (
            <div className="rounded-2xl bg-[#101812] border border-[#C6F45B]/40 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-0.5 text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge tone="lime" dot>
                    Role Recruiting
                  </Badge>
                  <span className="text-[#F5F7F2] font-medium">
                    {recruitContext.role || 'Open Role'}
                  </span>
                  <span className="text-[#A1AAA1]">for {recruitContext.squadName}</span>
                </div>
                <p className="text-[11px] text-[#68736A]">
                  Pre-filtered for this role. Click Invite on any builder to pre-select this squad
                  &amp; position.
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                {recruitContext.squadId && (
                  <Button variant="secondary" size="sm" to={`/squads/${recruitContext.squadId}`}>
                    Back to Squad
                  </Button>
                )}
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="text-xs text-[#A1AAA1] hover:text-[#F5F7F2] px-2 py-1 cursor-pointer"
                >
                  Clear
                </button>
              </div>
            </div>
          )}

          <div className="flex items-center gap-2.5">
            <div className="relative flex-1">
              <SearchIcon className="w-4 h-4 text-[#C6F45B] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search by @username, name, university, role, or tech stack..."
                aria-label="Search developers by username, name, university, role, or tech stack"
                className="w-full rounded-2xl bg-[#101812] border border-white/12 pl-11 pr-4 py-3 text-sm text-[#F5F7F2] placeholder:text-[#68736A] focus:border-[#C6F45B] focus:outline-none shadow-[0_10px_30px_-15px_rgba(0,0,0,0.8)] transition-colors"
              />
            </div>

            <button
              type="button"
              onClick={() => setFiltersOpen((prev) => !prev)}
              aria-expanded={filtersOpen}
              aria-label="Toggle developer filters and sort options"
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

          {/* Active Filter Quick Summary Chips */}
          {activeFilterCount > 0 && (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              {selectedRole !== 'All' && (
                <button
                  type="button"
                  onClick={() => {
                    setSelectedRole('All');
                    setPage(1);
                  }}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#C6F45B]/15 border border-[#C6F45B]/40 text-[#C6F45B] cursor-pointer"
                >
                  <span>Role: {selectedRole}</span>
                  <CloseIcon className="w-3 h-3" />
                </button>
              )}

              {gender !== 'all' && (
                <button
                  type="button"
                  onClick={() => {
                    setGender('all');
                    setPage(1);
                  }}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#C6F45B]/15 border border-[#C6F45B]/40 text-[#C6F45B] cursor-pointer capitalize"
                >
                  <span>Gender: {gender}</span>
                  <CloseIcon className="w-3 h-3" />
                </button>
              )}

              {selectedUniversities.map((uni) => (
                <button
                  key={uni.id || uni.name}
                  type="button"
                  onClick={() => toggleUniversity(uni)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#C6F45B]/15 border border-[#C6F45B]/40 text-[#C6F45B] cursor-pointer"
                >
                  <span>{uni.shortName || uni.name}</span>
                  <CloseIcon className="w-3 h-3" />
                </button>
              ))}

              {SKILL_KEYS.filter((k) => skillMins[k] > 0).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => handleSkillMinChange(k, 0)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#C6F45B]/15 border border-[#C6F45B]/40 text-[#C6F45B] cursor-pointer"
                >
                  <span>
                    {k} ≥ {skillMins[k]}/10
                  </span>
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
                onClick={clearAllFilters}
                className="text-[#A1AAA1] hover:text-[#F5F7F2] underline ml-1 cursor-pointer"
              >
                Clear All
              </button>
            </div>
          )}

          {/* Expandable 6-Part Developer Filter & Sort Menu */}
          {filtersOpen && (
            <div className="forge-card rounded-2xl p-5 sm:p-6 space-y-6 border border-[#C6F45B]/25">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div className="text-xs font-mono uppercase tracking-wider text-[#C6F45B]">
                  Filter &amp; Sort Builders
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={clearAllFilters}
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

              {/* Row 1: 1. Select Role | 2. Select Gender | 6. Sort By */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* 1. Select Role */}
                <div className="space-y-1.5">
                  <label htmlFor="dev-filter-role" className="text-xs text-[#A1AAA1] block">
                    1. Select Role
                  </label>
                  <select
                    id="dev-filter-role"
                    value={selectedRole}
                    onChange={(e) => {
                      setSelectedRole(e.target.value);
                      setPage(1);
                    }}
                    className="w-full rounded-xl bg-[#0B100D] border border-white/12 px-3 py-2.5 text-xs text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none"
                  >
                    {ROLE_OPTIONS.map((roleOpt) => (
                      <option key={roleOpt} value={roleOpt}>
                        {roleOpt === 'All' ? 'All Roles' : roleOpt}
                      </option>
                    ))}
                  </select>
                </div>

                {/* 2. Select Gender */}
                <div className="space-y-1.5">
                  <span className="text-xs text-[#A1AAA1] block">2. Select Gender</span>
                  <div
                    className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-[#0B100D] border border-white/12"
                    role="group"
                    aria-label="Filter by gender"
                  >
                    {GENDER_OPTIONS.map((opt) => {
                      const active = gender === opt.value;
                      return (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => {
                            setGender(opt.value);
                            setPage(1);
                          }}
                          className={`inline-flex items-center justify-center gap-1 py-1.5 px-2 rounded-lg text-xs transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#C6F45B] text-[#050907] font-medium'
                              : 'text-[#A1AAA1] hover:text-[#F5F7F2]'
                          }`}
                        >
                          {opt.value === 'male' && <MaleIcon className="w-3 h-3" />}
                          {opt.value === 'female' && <FemaleIcon className="w-3 h-3" />}
                          <span className="truncate">{opt.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* 6. Sort By */}
                <div className="space-y-1.5">
                  <label htmlFor="dev-filter-sort" className="text-xs text-[#A1AAA1] block">
                    6. Sort By
                  </label>
                  <select
                    id="dev-filter-sort"
                    value={sortBy}
                    onChange={(e) => {
                      setSortBy(e.target.value);
                      setPage(1);
                    }}
                    className="w-full rounded-xl bg-[#0B100D] border border-white/12 px-3 py-2.5 text-xs text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none"
                  >
                    <option value="match">Best Match %</option>
                    <option value="recent">Recently Joined</option>
                    <option value="skill">Highest Skill Score</option>
                    <option value="experience">Most Experienced</option>
                    <option value="alphabetical">Alphabetical (A–Z)</option>
                  </select>
                </div>
              </div>

              {/* Row 2: 3. Select University (Multiple, One, or Any) */}
              <div className="space-y-2 pt-3 border-t border-white/10" ref={uniDropdownRef}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs text-[#A1AAA1]">
                    3. Select University (choose one, multiple, or any)
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedUniversities([]);
                      setPage(1);
                    }}
                    className={`px-2.5 py-1 rounded-lg text-[11px] border transition-colors cursor-pointer ${
                      selectedUniversities.length === 0
                        ? 'bg-[#C6F45B]/15 border-[#C6F45B] text-[#C6F45B]'
                        : 'bg-[#0B100D] border-white/10 text-[#A1AAA1] hover:text-[#F5F7F2]'
                    }`}
                  >
                    Any University
                  </button>
                </div>

                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setUniDropdownOpen((prev) => !prev)}
                    aria-expanded={uniDropdownOpen}
                    className="w-full flex items-center justify-between gap-3 rounded-xl bg-[#0B100D] border border-white/12 px-3.5 py-2.5 text-xs text-left text-[#F5F7F2] hover:border-white/25 focus:border-[#C6F45B] focus:outline-none cursor-pointer"
                  >
                    <span className="truncate">
                      {selectedUniversities.length === 0
                        ? 'Any University (click to choose one or more universities)'
                        : `${selectedUniversities.length} ${
                            selectedUniversities.length === 1 ? 'university' : 'universities'
                          } selected`}
                    </span>
                    <ChevronDownIcon
                      className={`w-4 h-4 text-[#A1AAA1] transition-transform ${
                        uniDropdownOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {uniDropdownOpen && (
                    <div className="mt-2 rounded-xl bg-[#0B100D] border border-white/15 shadow-2xl p-3 space-y-2.5">
                      <input
                        type="text"
                        value={uniSearch}
                        onChange={(e) => setUniSearch(e.target.value)}
                        placeholder="Search universities by name or short code..."
                        className="w-full rounded-lg bg-[#101812] border border-white/10 px-3 py-2 text-xs text-[#F5F7F2] placeholder:text-[#68736A] focus:border-[#C6F45B] focus:outline-none"
                      />

                      <div className="max-h-44 overflow-y-auto space-y-1 pr-1">
                        {filteredUniversityOptions.length === 0 ? (
                          <div className="text-xs text-[#68736A] py-3 text-center">
                            No matching universities found.
                          </div>
                        ) : (
                          filteredUniversityOptions.map((uni) => {
                            const checked = selectedUniversities.some(
                              (item) => item.id === uni.id || item.name === uni.name
                            );
                            return (
                              <label
                                key={uni.id || uni.name}
                                className={`flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-lg text-xs cursor-pointer transition-colors ${
                                  checked
                                    ? 'bg-[#C6F45B]/12 text-[#C6F45B]'
                                    : 'text-[#F5F7F2] hover:bg-white/5'
                                }`}
                              >
                                <span className="flex items-center gap-2 min-w-0">
                                  <input
                                    type="checkbox"
                                    checked={checked}
                                    onChange={() => toggleUniversity(uni)}
                                    className="w-3.5 h-3.5 accent-[#C6F45B] shrink-0"
                                  />
                                  <span className="truncate">{uni.name}</span>
                                </span>
                                {uni.shortName && (
                                  <span className="text-[10px] font-mono text-[#A1AAA1] shrink-0">
                                    {uni.shortName}
                                  </span>
                                )}
                              </label>
                            );
                          })
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Row 3: 4. Adjust the Skill Bars (6 Fields Manually) */}
              <div className="space-y-3 pt-3 border-t border-white/10">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-[#A1AAA1]">
                    4. Adjust Minimum Skill Bars (0–10 per dimension)
                  </span>
                  {adjustedSkillCount > 0 && (
                    <button
                      type="button"
                      onClick={() => {
                        setSkillMins(INITIAL_SKILL_MINS);
                        setPage(1);
                      }}
                      className="text-[11px] text-[#C6F45B] hover:underline cursor-pointer"
                    >
                      Reset Skills
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {SKILL_KEYS.map((axis) => {
                    const val = skillMins[axis] ?? 0;
                    return (
                      <div
                        key={axis}
                        className={`rounded-xl px-3 py-2.5 border transition-colors ${
                          val > 0
                            ? 'bg-[#151E17] border-[#C6F45B]/45'
                            : 'bg-[#0B100D] border-white/10'
                        }`}
                      >
                        <div className="flex items-center justify-between text-xs mb-1.5">
                          <label htmlFor={`skill-slider-${axis}`} className="text-[#F5F7F2]">
                            {axis}
                          </label>
                          <span
                            className={`font-mono text-[11px] ${
                              val > 0 ? 'text-[#C6F45B]' : 'text-[#68736A]'
                            }`}
                          >
                            {val > 0 ? `≥ ${val}/10` : 'Any'}
                          </span>
                        </div>
                        <input
                          id={`skill-slider-${axis}`}
                          type="range"
                          min="0"
                          max="10"
                          value={val}
                          onChange={(e) => handleSkillMinChange(axis, e.target.value)}
                          className="w-full accent-[#C6F45B] cursor-pointer"
                        />
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Row 4: 5. Required Tech Stacks */}
              <div className="space-y-3 pt-3 border-t border-white/10">
                <span className="text-xs text-[#A1AAA1] block">5. Required Tech Stacks</span>

                <form onSubmit={handleAddCustomTech} className="flex items-center gap-2">
                  <input
                    type="text"
                    value={techInput}
                    onChange={(e) => setTechInput(e.target.value)}
                    placeholder="Type a stack (e.g. React, Python, FastAPI, Rust) and press Enter..."
                    aria-label="Add required tech stack"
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
            </div>
          )}
        </section>

        {/* Results */}
        <section className="space-y-5">
          {error && (
            <div
              role="alert"
              className="rounded-2xl bg-red-500/10 border border-red-500/30 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <span className="text-sm text-red-300">{error}</span>
              <Button variant="secondary" size="sm" onClick={() => fetchDevelopers()}>
                Retry
              </Button>
            </div>
          )}

          {loading ? (
            <ForgeLoadingPanel
              variant="wave"
              size="md"
              title="Scanning Developer Network"
              subtitle="Matching builders across role, university, tech stack, and 6-axis skills..."
              className="min-h-[260px]"
            />
          ) : developers.length === 0 ? (
            <div className="forge-card rounded-2xl p-10 text-center space-y-3">
              <h3 className="text-lg font-light text-[#F5F7F2]">No developers match these filters</h3>
              <p className="text-sm text-[#A1AAA1]">
                Try broadening your search query or adjusting the role, university, or skill filters.
              </p>
              <Button variant="outlineLime" size="sm" onClick={clearAllFilters}>
                Reset Filters
              </Button>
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
                {developers.map((dev) => (
                  <DeveloperCard
                    key={dev.id}
                    developer={dev}
                    viewerSkills={userProfile.skills}
                    viewMode={viewMode}
                    isConnected={connectedDevIds.includes(dev.id)}
                    onToggleConnect={toggleConnection}
                    onInvite={(targetDev) => setInviteTarget(targetDev)}
                  />
                ))}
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
        </section>
      </div>

      <InviteDeveloperModal
        developer={inviteTarget}
        squads={squads}
        defaultSquadId={recruitContext?.squadId || ''}
        defaultRole={recruitContext?.role || ''}
        open={Boolean(inviteTarget)}
        onClose={() => setInviteTarget(null)}
        onInvite={inviteDeveloperToSquad}
      />
    </AppLayout>
  );
}
