import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';

export function TrendingSquads({ squads }) {
  const [requestedIds, setRequestedIds] = useState([]);
  const [failedLogos, setFailedLogos] = useState({});

  function toggleRequest(id) {
    setRequestedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }

  return (
    <section aria-label="Trending Squads" className="space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h2
            className="text-2xl font-light text-[#F5F7F2]"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Trending Squads
          </h2>
          <p className="text-xs sm:text-sm text-[#A1AAA1] mt-0.5">
            Active teams looking for complementary builders
          </p>
        </div>
        <Link to="/discovery/teams" className="text-xs sm:text-sm text-[#C6F45B] hover:underline">
          Browse All Squads →
        </Link>
      </div>

      {squads.length === 0 ? (
        <div className="forge-card rounded-2xl p-6 text-sm text-[#A1AAA1]">
          No squads match your current search filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {squads.map((squad) => {
            const isRequested = requestedIds.includes(squad.id);
            const showFallback = !squad.logo || failedLogos[squad.id];
            const initials = squad.name.slice(0, 2).toUpperCase();

            return (
              <article
                key={squad.id}
                className="squad-radial-card rounded-2xl p-6 sm:p-7 min-h-[290px] flex flex-col justify-between gap-5"
              >
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-13 h-13 rounded-2xl bg-[#151E17] border border-[#C6F45B]/35 overflow-hidden flex items-center justify-center shrink-0">
                        {showFallback ? (
                          <span className="text-sm font-mono font-medium text-[#C6F45B]">
                            {initials}
                          </span>
                        ) : (
                          <img
                            src={squad.logo}
                            alt={`${squad.name} team logo`}
                            onError={() =>
                              setFailedLogos((prev) => ({ ...prev, [squad.id]: true }))
                            }
                            className="w-full h-full object-cover"
                          />
                        )}
                      </div>

                      <div className="min-w-0">
                        <h3 className="text-lg font-medium text-[#F5F7F2] truncate">
                          {squad.name}
                        </h3>
                        {squad.projectTitle && (
                          <p className="text-xs text-[#C6F45B] truncate mt-0.5">
                            {squad.projectTitle}
                          </p>
                        )}
                      </div>
                    </div>

                    <span className="px-2 py-0.5 rounded-md bg-[#C6F45B]/12 border border-[#C6F45B]/30 text-xs font-mono text-[#C6F45B] shrink-0">
                      {squad.synergy}% Match
                    </span>
                  </div>

                  <p className="text-sm text-[#A1AAA1] leading-relaxed">
                    {squad.description}
                  </p>

                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {squad.skills.map((skill) => (
                      <Badge key={skill} tone="elevated">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-white/10 space-y-3.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-[#A1AAA1] font-mono">{squad.members}</span>
                    <Badge tone="lime" dot>
                      {squad.status}
                    </Badge>
                  </div>

                  <div className="flex items-center gap-2">
                    {squad.squadRouteId && (
                      <Button
                        variant="ghost"
                        size="sm"
                        to={`/squads/${squad.squadRouteId}`}
                        className="flex-1"
                      >
                        View Squad
                      </Button>
                    )}
                    <Button
                      variant={isRequested ? 'outlineLime' : 'secondary'}
                      size="sm"
                      onClick={() => toggleRequest(squad.id)}
                      className="flex-1"
                    >
                      {isRequested ? 'Request Sent' : 'Request to Join'}
                    </Button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
