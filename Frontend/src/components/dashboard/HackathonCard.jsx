import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { FEATURED_HACKATHON, TRENDING_HACKATHONS } from '../../data/mockData';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';
import { ArrowRightIcon } from '../common/Icons';

export function HackathonCard({ hackathon = FEATURED_HACKATHON }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <article className="forge-card rounded-2xl overflow-hidden flex flex-col justify-between group">
      <div>
        {/* Cover Image */}
        {hackathon.image && (
          <div className="relative h-52 sm:h-60 w-full overflow-hidden border-b border-white/10 bg-[#0B100D]">
            <img
              src={hackathon.image}
              alt={hackathon.name}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
            />
            <div
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  'linear-gradient(to top, rgba(16,24,18,0.95) 0%, rgba(16,24,18,0.35) 55%, rgba(5,9,7,0.25) 100%)',
              }}
            />
            <div className="absolute top-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2">
              <Badge tone="lime" dot className="backdrop-blur-md bg-[#050907]/70">
                {hackathon.status}
              </Badge>
              <span className="px-2.5 py-1 rounded-full bg-[#050907]/75 backdrop-blur-md border border-white/10 text-[11px] font-mono text-[#A1AAA1]">
                {hackathon.badge}
              </span>
            </div>
          </div>
        )}

        {/* Body */}
        <div className="p-6 sm:p-7 space-y-5">
          {!hackathon.image && (
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Badge tone="lime" dot>
                {hackathon.status}
              </Badge>
              <span className="text-[11px] font-mono text-[#68736A]">
                {hackathon.badge}
              </span>
            </div>
          )}

          <div>
            <h3
              className="text-2xl font-light text-[#F5F7F2] group-hover:text-[#C6F45B] transition-colors"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              {hackathon.name}
            </h3>
            <p className="text-sm text-[#A1AAA1] mt-2 leading-relaxed">
              {hackathon.description}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="rounded-xl bg-[#0B100D] border border-white/10 p-3.5">
              <div className="text-[11px] text-[#68736A]">Sample Prize Pool</div>
              <div className="text-sm font-medium text-[#C6F45B] mt-1">
                {hackathon.prizePool}
              </div>
            </div>
            <div className="rounded-xl bg-[#0B100D] border border-white/10 p-3.5">
              <div className="text-[11px] text-[#68736A]">Starts In</div>
              <div className="text-sm font-mono text-[#F5F7F2] mt-1">
                {hackathon.countdown}
              </div>
            </div>
            <div className="rounded-xl bg-[#0B100D] border border-white/10 p-3.5">
              <div className="text-[11px] text-[#68736A]">Participants</div>
              <div className="text-sm text-[#F5F7F2] mt-1">
                {hackathon.participants}
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {hackathon.tracks.map((track) => (
              <Badge key={track} tone="elevated">
                {track}
              </Badge>
            ))}
          </div>

          {expanded && (
            <div className="rounded-xl bg-[#0B100D] border border-[#C6F45B]/25 p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
              <span className="text-[#A1AAA1]">
                Format: <strong className="text-[#F5F7F2] font-normal">{hackathon.sprintLabel}</strong> · Squad formation open
              </span>
              <Link
                to={`/hackathons/${hackathon.id}`}
                className="text-[#C6F45B] font-medium hover:underline shrink-0"
              >
                Open Full Event Page →
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="px-6 sm:px-7 py-4 border-t border-white/10 bg-[#0B100D]/40 flex items-center justify-between gap-3">
        <span className="text-xs text-[#68736A]">
          {hackathon.sprintLabel || '48h Global Sprint'}
        </span>
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" to={`/hackathons/${hackathon.id}`}>
            Event Page
          </Button>
          <Button
            variant="outlineLime"
            size="sm"
            onClick={() => setExpanded((prev) => !prev)}
          >
            <span>{expanded ? 'Hide Details' : 'Quick Details'}</span>
            <ArrowRightIcon className="w-3.5 h-3.5" />
          </Button>
        </div>
      </div>
    </article>
  );
}

export function TrendingHackathons({ hackathons = TRENDING_HACKATHONS }) {
  return (
    <section aria-label="Trending Hackathons" className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <div className="text-[11px] font-mono uppercase tracking-[0.16em] text-[#C6F45B] mb-1">
            Featured Sprints
          </div>
          <h2
            className="text-2xl font-light text-[#F5F7F2]"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Trending Hackathons
          </h2>
          <p className="text-xs sm:text-sm text-[#A1AAA1] mt-0.5">
            Active global hackathons open for complementary squad formation
          </p>
        </div>
        <Link to="/hackathons" className="text-xs sm:text-sm text-[#C6F45B] hover:underline">
          View All Hackathons →
        </Link>
      </div>

      {hackathons.length === 0 ? (
        <div className="forge-card rounded-2xl p-6 text-sm text-[#A1AAA1]">
          No trending hackathons match your current search filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {hackathons.map((hackathon) => (
            <HackathonCard key={hackathon.id} hackathon={hackathon} />
          ))}
        </div>
      )}
    </section>
  );
}
