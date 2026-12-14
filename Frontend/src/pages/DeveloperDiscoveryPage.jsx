import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { AppLayout } from '../layouts/AppLayout';
import { useGuildForge, calculateCompatibility } from '../context/GuildForgeContext';
import { SKILL_KEYS } from '../data/skillDimensions';
import { DeveloperCard } from '../components/discovery/DeveloperCard';
import { Button } from '../components/common/Button';
import { Badge } from '../components/common/Badge';
import { SearchIcon } from '../components/common/Icons';

const EXPERIENCE_ORDER = { Expert: 4, Advanced: 3, Intermediate: 2, Beginner: 1 };

export function DeveloperDiscoveryPage() {
  const { userProfile, developers, connectedDevIds, toggleConnection } = useGuildForge();

  const [search, setSearch] = useState('');
  const [viewMode, setViewMode] = useState('grid');
  const [sortBy, setSortBy] = useState('best_match');
  const [filtersOpen, setFiltersOpen] = useState(true);

  const [selectedSkills, setSelectedSkills] = useState([]);
  const [minProficiency, setMinProficiency] = useState(0);
  const [specialization, setSpecialization] = useState('All');
  const [technology, setTechnology] = useState('All');
  const [experience, setExperience] = useState('All');
  const [availability, setAvailability] = useState('All');
  const [hackathonOnly, setHackathonOnly] = useState(false);
  const [projectInterest, setProjectInterest] = useState('All');

  const allSpecializations = useMemo(
    () => ['All', ...new Set(developers.map((d) => d.primarySpecialization))],
    [developers]
  );

  const allTechnologies = useMemo(
    () => ['All', ...new Set(developers.flatMap((d) => Object.values(d.technologies || {}).flat()))],
    [developers]
  );

  const allCategories = useMemo(
    () => ['All', ...new Set(developers.flatMap((d) => d.preferredCategories || []))],
    [developers]
  );

  function toggleSkillFilter(skill) {
    setSelectedSkills((prev) =>
      prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]
    );
  }

  function clearAllFilters() {
    setSearch('');
    setSelectedSkills([]);
    setMinProficiency(0);
    setSpecialization('All');
    setTechnology('All');
    setExperience('All');
    setAvailability('All');
    setHackathonOnly(false);
    setProjectInterest('All');
  }

  const enrichedDevelopers = useMemo(() => {
    const q = search.trim().toLowerCase();

    const filtered = developers
      .map((dev) => ({
        dev,
        compatibility: calculateCompatibility(userProfile.skills, dev.skills),
      }))
      .filter(({ dev }) => {
        if (q) {
          const flatTech = Object.values(dev.technologies || {}).flat().join(' ').toLowerCase();
          const haystack = `${dev.fullName} ${dev.username} ${dev.primarySpecialization} ${dev.intro} ${flatTech}`.toLowerCase();
          if (!haystack.includes(q)) return false;
        }
        if (specialization !== 'All' && dev.primarySpecialization !== specialization) return false;
        if (experience !== 'All' && dev.experienceLevel !== experience) return false;
        if (availability !== 'All' && dev.availability !== availability) return false;
        if (hackathonOnly && !dev.hackathonInterest) return false;
        if (
          projectInterest !== 'All' &&
          !(dev.preferredCategories || []).includes(projectInterest)
        ) {
          return false;
        }
        if (technology !== 'All') {
          const techs = Object.values(dev.technologies || {}).flat();
          if (!techs.includes(technology)) return false;
        }
        if (selectedSkills.length > 0) {
          const matchesAll = selectedSkills.every(
            (sk) => (dev.skills?.[sk] || 0) >= Math.max(6, minProficiency)
          );
          if (!matchesAll) return false;
        } else if (minProficiency > 0) {
          const maxScore = Math.max(...Object.values(dev.skills || {}));
          if (maxScore < minProficiency) return false;
        }
        return true;
      });

    return filtered.sort((a, b) => {
      if (sortBy === 'best_match') return b.compatibility - a.compatibility;
      if (sortBy === 'recently_active') return a.dev.recentlyActiveRank - b.dev.recentlyActiveRank;
      if (sortBy === 'experience') {
        return (
          (EXPERIENCE_ORDER[b.dev.experienceLevel] || 0) -
          (EXPERIENCE_ORDER[a.dev.experienceLevel] || 0)
        );
      }
      // most_relevant: prioritize availability + compatibility
      const aAvail = a.dev.availability === 'Available' ? 5 : 0;
      const bAvail = b.dev.availability === 'Available' ? 5 : 0;
      return b.compatibility + bAvail - (a.compatibility + aAvail);
    });
  }, [
    developers,
    userProfile.skills,
    search,
    specialization,
    experience,
    availability,
    hackathonOnly,
    projectInterest,
    technology,
    selectedSkills,
    minProficiency,
    sortBy,
  ]);

  return (
    <AppLayout pageTitle="Discover Developers" searchQuery={search} onSearchChange={setSearch}>
      <div className="space-y-6">
        {/* Workflow Switcher + Header */}
        <section className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#101812] border border-white/10 mb-4">
              <Link
                to="/discovery"
                className="px-3.5 py-1.5 rounded-lg text-xs font-medium bg-[#C6F45B] text-[#050907]"
              >
                Discover Developers
              </Link>
              <Link
                to="/discovery/teams"
                className="px-3.5 py-1.5 rounded-lg text-xs font-medium text-[#A1AAA1] hover:text-[#F5F7F2]"
              >
                Find Your Squad
              </Link>
            </div>

            <h2
              className="text-2xl sm:text-3xl font-light text-[#F5F7F2]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Discover <span className="text-[#C6F45B]">Developers</span>
            </h2>
            <p className="text-sm text-[#A1AAA1] mt-1">
              Find the right minds to turn your next idea into reality.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Badge tone="neutral">{enrichedDevelopers.length} Builders</Badge>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setFiltersOpen((prev) => !prev)}
            >
              {filtersOpen ? 'Hide Filters' : 'Show Filters'}
            </Button>
            <div className="inline-flex rounded-xl bg-[#101812] border border-white/10 p-0.5">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                className={`px-3 py-1 rounded-lg text-xs cursor-pointer ${
                  viewMode === 'grid' ? 'bg-[#151E17] text-[#C6F45B]' : 'text-[#A1AAA1]'
                }`}
              >
                Grid
              </button>
              <button
                type="button"
                onClick={() => setViewMode('list')}
                className={`px-3 py-1 rounded-lg text-xs cursor-pointer ${
                  viewMode === 'list' ? 'bg-[#151E17] text-[#C6F45B]' : 'text-[#A1AAA1]'
                }`}
              >
                List
              </button>
            </div>
          </div>
        </section>

        {/* Search & Sort Bar */}
        <section className="forge-card rounded-2xl p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="relative flex-1">
            <SearchIcon className="w-4 h-4 text-[#68736A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by name, @username, skill, or technology..."
              aria-label="Search developers"
              className="w-full rounded-xl bg-[#0B100D] border border-white/10 pl-10 pr-3.5 py-2 text-sm text-[#F5F7F2] placeholder:text-[#68736A] focus:border-[#C6F45B] focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2.5">
            <label htmlFor="dev-sort" className="text-xs text-[#68736A] whitespace-nowrap">
              Sort by:
            </label>
            <select
              id="dev-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="rounded-xl bg-[#0B100D] border border-white/10 px-3 py-2 text-xs sm:text-sm text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none"
            >
              <option value="best_match">Best Match</option>
              <option value="most_relevant">Most Relevant</option>
              <option value="recently_active">Recently Active</option>
              <option value="experience">Experience Level</option>
            </select>
          </div>
        </section>

        {/* Main Content Grid: Filter Sidebar + Results */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {filtersOpen && (
            <aside
              aria-label="Developer filters"
              className="lg:col-span-3 forge-card rounded-2xl p-5 space-y-5"
            >
              <div className="flex items-center justify-between pb-3 border-b border-white/10">
                <span className="text-sm font-medium text-[#F5F7F2]">Filters</span>
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="text-xs text-[#C6F45B] hover:underline cursor-pointer"
                >
                  Clear All
                </button>
              </div>

              {/* 6 Skill Dimensions */}
              <div className="space-y-2">
                <div className="text-xs text-[#A1AAA1]">Skill Dimensions</div>
                <div className="flex flex-wrap gap-1.5">
                  {SKILL_KEYS.map((sk) => {
                    const active = selectedSkills.includes(sk);
                    return (
                      <button
                        key={sk}
                        type="button"
                        onClick={() => toggleSkillFilter(sk)}
                        className={`px-2.5 py-1 rounded-lg text-xs border cursor-pointer transition-colors ${
                          active
                            ? 'bg-[#C6F45B]/15 border-[#C6F45B]/50 text-[#C6F45B]'
                            : 'bg-[#0B100D] border-white/10 text-[#A1AAA1] hover:text-[#F5F7F2]'
                        }`}
                      >
                        {sk}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Min Proficiency */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-[#A1AAA1]">Min Proficiency</span>
                  <span className="font-mono text-[#C6F45B]">{minProficiency}/10</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="10"
                  value={minProficiency}
                  onChange={(e) => setMinProficiency(Number(e.target.value))}
                  aria-label="Minimum proficiency"
                  className="w-full accent-[#C6F45B] cursor-pointer"
                />
              </div>

              {/* Specialization */}
              <div>
                <label htmlFor="f-spec" className="block text-xs text-[#A1AAA1] mb-1.5">
                  Specialization
                </label>
                <select
                  id="f-spec"
                  value={specialization}
                  onChange={(e) => setSpecialization(e.target.value)}
                  className="w-full rounded-xl bg-[#0B100D] border border-white/10 px-3 py-2 text-xs text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none"
                >
                  {allSpecializations.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              {/* Technology */}
              <div>
                <label htmlFor="f-tech" className="block text-xs text-[#A1AAA1] mb-1.5">
                  Technology
                </label>
                <select
                  id="f-tech"
                  value={technology}
                  onChange={(e) => setTechnology(e.target.value)}
                  className="w-full rounded-xl bg-[#0B100D] border border-white/10 px-3 py-2 text-xs text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none"
                >
                  {allTechnologies.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              {/* Experience */}
              <div>
                <label htmlFor="f-exp" className="block text-xs text-[#A1AAA1] mb-1.5">
                  Experience Level
                </label>
                <select
                  id="f-exp"
                  value={experience}
                  onChange={(e) => setExperience(e.target.value)}
                  className="w-full rounded-xl bg-[#0B100D] border border-white/10 px-3 py-2 text-xs text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none"
                >
                  <option value="All">All Levels</option>
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Advanced">Advanced</option>
                  <option value="Expert">Expert</option>
                </select>
              </div>

              {/* Availability */}
              <div>
                <label htmlFor="f-avail" className="block text-xs text-[#A1AAA1] mb-1.5">
                  Availability
                </label>
                <select
                  id="f-avail"
                  value={availability}
                  onChange={(e) => setAvailability(e.target.value)}
                  className="w-full rounded-xl bg-[#0B100D] border border-white/10 px-3 py-2 text-xs text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none"
                >
                  <option value="All">Any Availability</option>
                  <option value="Available">Available</option>
                  <option value="Evenings & Weekends">Evenings &amp; Weekends</option>
                  <option value="Weekends Only">Weekends Only</option>
                </select>
              </div>

              {/* Project Interests */}
              <div>
                <label htmlFor="f-cat" className="block text-xs text-[#A1AAA1] mb-1.5">
                  Project Interest
                </label>
                <select
                  id="f-cat"
                  value={projectInterest}
                  onChange={(e) => setProjectInterest(e.target.value)}
                  className="w-full rounded-xl bg-[#0B100D] border border-white/10 px-3 py-2 text-xs text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none"
                >
                  {allCategories.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              {/* Hackathon Interest */}
              <label className="flex items-center gap-2 text-xs text-[#A1AAA1] cursor-pointer pt-1">
                <input
                  type="checkbox"
                  checked={hackathonOnly}
                  onChange={(e) => setHackathonOnly(e.target.checked)}
                  className="w-4 h-4 accent-[#C6F45B] rounded"
                />
                <span>Open to Hackathons</span>
              </label>
            </aside>
          )}

          {/* Results Area */}
          <div className={filtersOpen ? 'lg:col-span-9 space-y-4' : 'lg:col-span-12 space-y-4'}>
            {/* Compatibility Demo Notice */}
            <div className="rounded-xl bg-[#101812] border border-white/10 px-4 py-2.5 text-xs text-[#A1AAA1] flex flex-wrap items-center justify-between gap-2">
              <span>
                Compatibility percentages are <strong className="text-[#F5F7F2] font-normal">sample demonstration scores</strong> reflecting complementary 6-axis skill coverage.
              </span>
              <span className="font-mono text-[#C6F45B]">12 Sample Builders</span>
            </div>

            {enrichedDevelopers.length === 0 ? (
              <div className="forge-card rounded-2xl p-8 text-center space-y-3">
                <p className="text-sm text-[#A1AAA1]">
                  No developers match your current filters.
                </p>
                <Button variant="outlineLime" size="sm" onClick={clearAllFilters}>
                  Reset All Filters
                </Button>
              </div>
            ) : (
              <div
                className={
                  viewMode === 'grid'
                    ? 'grid grid-cols-1 md:grid-cols-2 gap-4'
                    : 'flex flex-col gap-4'
                }
              >
                {enrichedDevelopers.map(({ dev, compatibility }) => (
                  <DeveloperCard
                    key={dev.id}
                    developer={dev}
                    compatibility={compatibility}
                    isConnected={connectedDevIds.includes(dev.id)}
                    onToggleConnect={toggleConnection}
                    viewMode={viewMode}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
