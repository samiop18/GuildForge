import React, { useState, useMemo } from 'react';
import { AppLayout } from '../layouts/AppLayout';
import { HACKATHONS_DATA } from '../data/hackathons';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { ArrowRightIcon } from '../components/common/Icons';

const CATEGORIES = [
  'All',
  'AI/ML',
  'Web Development',
  'Open Innovation',
  'FinTech',
  'Social Impact',
  'Robotics',
];

export function HackathonsPage() {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [search, setSearch] = useState('');

  const filteredHackathons = useMemo(() => {
    const q = search.trim().toLowerCase();
    return HACKATHONS_DATA.filter((h) => {
      if (selectedCategory !== 'All' && h.category !== selectedCategory) return false;
      if (q) {
        const hay = `${h.name} ${h.organizer} ${h.description} ${h.category} ${h.technologies.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [selectedCategory, search]);

  return (
    <AppLayout pageTitle="Hackathons" searchQuery={search} onSearchChange={setSearch}>
      <div className="space-y-7">
        {/* Header */}
        <section className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h2
              className="text-2xl sm:text-3xl font-light text-[#F5F7F2]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Find Your Next <span className="text-[#C6F45B]">Challenge</span>
            </h2>
            <p className="text-sm text-[#A1AAA1] mt-1">
              Discover opportunities, build your squad and bring ambitious ideas to life.
            </p>
          </div>

          <Badge tone="neutral">{filteredHackathons.length} Sample Events</Badge>
        </section>

        {/* Category Filters */}
        <div className="flex flex-wrap items-center gap-2">
          {CATEGORIES.map((cat) => {
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3.5 py-1.5 rounded-xl text-xs transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#C6F45B] text-[#050907] font-medium'
                    : 'bg-[#101812] text-[#A1AAA1] border border-white/10 hover:text-[#F5F7F2]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Hackathon Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredHackathons.map((hack) => (
            <article
              key={hack.id}
              className="forge-card rounded-2xl p-6 flex flex-col justify-between gap-5"
            >
              <div className="space-y-3.5">
                <div className="flex items-center justify-between gap-2">
                  <Badge tone={hack.status === 'Registration Open' ? 'lime' : 'neutral'} dot>
                    {hack.status}
                  </Badge>
                  <Badge tone="elevated">{hack.category}</Badge>
                </div>

                <div>
                  <h3 className="text-lg font-medium text-[#F5F7F2]">{hack.name}</h3>
                  <p className="text-xs text-[#68736A] mt-0.5">{hack.organizer}</p>
                </div>

                <p className="text-xs sm:text-sm text-[#A1AAA1] leading-relaxed">
                  {hack.description}
                </p>

                <div className="grid grid-cols-2 gap-2.5 pt-1 text-xs">
                  <div className="rounded-xl bg-[#0B100D] border border-white/10 p-2.5">
                    <div className="text-[10px] text-[#68736A]">Prize Pool</div>
                    <div className="text-[#C6F45B] font-medium mt-0.5 truncate">
                      {hack.prizePool}
                    </div>
                  </div>
                  <div className="rounded-xl bg-[#0B100D] border border-white/10 p-2.5">
                    <div className="text-[10px] text-[#68736A]">Event Date</div>
                    <div className="text-[#F5F7F2] font-mono mt-0.5">{hack.eventDate}</div>
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-white/10 flex items-center justify-between gap-3 text-xs">
                <div className="text-[#68736A]">
                  <div>{hack.mode}</div>
                  <div>Deadline: {hack.registrationDeadline}</div>
                </div>
                <Button variant="outlineLime" size="sm" to={`/hackathons/${hack.id}`}>
                  <span>View Details</span>
                  <ArrowRightIcon className="w-3.5 h-3.5" />
                </Button>
              </div>
            </article>
          ))}
        </div>
      </div>
    </AppLayout>
  );
}
