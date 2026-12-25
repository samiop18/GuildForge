import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';
import { FemaleIcon, MaleIcon } from '../common/Icons';
import './DeveloperMatches.css';

export function DeveloperMatches({ developers }) {
  const [failedAvatars, setFailedAvatars] = useState({});

  function renderAvatar(dev, isFemale, sizeClass = 'w-12 h-12 rounded-xl') {
    const showFallback = !dev.avatar || failedAvatars[dev.id];
    return (
      <div
        className={`${sizeClass} overflow-hidden flex items-center justify-center shrink-0 border ${
          isFemale
            ? 'bg-[#220B17] border-[#F472B6]/45'
            : 'bg-[#151E17] border-[#C6F45B]/40'
        }`}
      >
        {showFallback ? (
          <span
            className={`text-sm font-mono font-medium ${
              isFemale ? 'text-[#F472B6]' : 'text-[#C6F45B]'
            }`}
          >
            {dev.initials}
          </span>
        ) : (
          <img
            src={dev.avatar}
            alt={dev.name}
            onError={() => setFailedAvatars((prev) => ({ ...prev, [dev.id]: true }))}
            className="w-full h-full object-cover"
          />
        )}
      </div>
    );
  }

  return (
    <section aria-label="Top Developer Matches" className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2
            className="text-xl font-light text-[#F5F7F2]"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Top Developer Matches
          </h2>
          <p className="text-xs text-[#A1AAA1] mt-0.5">
            Builders ranked by complementary skill synergy
          </p>
        </div>
        <Link to="/discovery" className="text-xs sm:text-sm text-[#C6F45B] hover:underline">
          Browse All Builders →
        </Link>
      </div>

      {developers.length === 0 ? (
        <div className="rounded-2xl bg-[#101812] border border-white/10 p-6 text-sm text-[#A1AAA1]">
          No developer matches found for your current search filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {developers.map((dev) => {
            const isFemale = dev.gender === 'female';
            const isMale = dev.gender === 'male';
            const profilePath = dev.username
              ? `/profile/${encodeURIComponent(dev.username)}`
              : '/discovery';

            return (
              <div
                key={dev.id}
                className={isFemale ? 'dev-match-outer dev-match-outer--pink' : 'dev-match-outer'}
              >
                <div className="dev-match-dot" aria-hidden="true" />
                <div className="dev-match-card p-6 sm:p-7 flex flex-col justify-between gap-5">
                  <div className="dev-match-ray" aria-hidden="true" />
                  <div className="dev-match-line dev-match-topl" aria-hidden="true" />
                  <div className="dev-match-line dev-match-leftl" aria-hidden="true" />
                  <div className="dev-match-line dev-match-bottoml" aria-hidden="true" />
                  <div className="dev-match-line dev-match-rightl" aria-hidden="true" />

                  <div className="relative z-10 space-y-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        {renderAvatar(dev, isFemale, 'w-12 h-12 rounded-xl')}
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5">
                            <h3 className="text-base font-medium text-[#F5F7F2] truncate">
                              {dev.name}
                            </h3>
                            {isFemale && (
                              <span
                                title="Female Developer"
                                aria-label="Female Developer"
                                className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-pink-500/20 border border-pink-400/50 text-[#F472B6] shrink-0"
                              >
                                <FemaleIcon className="w-2.5 h-2.5" />
                              </span>
                            )}
                            {isMale && (
                              <span
                                title="Male Developer"
                                aria-label="Male Developer"
                                className="inline-flex items-center justify-center w-4 h-4 rounded-full bg-[#C6F45B]/15 border border-[#C6F45B]/45 text-[#C6F45B] shrink-0"
                              >
                                <MaleIcon className="w-2.5 h-2.5" />
                              </span>
                            )}
                          </div>
                          <p
                            className={`text-xs truncate ${
                              isFemale ? 'text-pink-200/80' : 'text-[#A1AAA1]'
                            }`}
                          >
                            {dev.role}
                          </p>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <span
                          className="dev-match-score text-lg font-mono font-bold leading-none"
                          title="Skill Synergy Match"
                        >
                          {dev.match}%
                        </span>
                        <div className="text-[10px] uppercase tracking-wider text-[#68736A] mt-0.5">
                          Match
                        </div>
                      </div>
                    </div>

                    <p className="text-xs text-[#A1AAA1] leading-relaxed line-clamp-2">
                      {dev.bio || 'Open to building impactful projects and hackathon collaborations.'}
                    </p>

                    <div className="flex flex-wrap gap-1.5">
                      {dev.skills.map((skill) => (
                        <Badge key={skill} tone="elevated">
                          {skill}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <div className="relative z-10 pt-3.5 border-t border-white/10 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs text-[#A1AAA1]">
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          isFemale ? 'bg-[#F472B6]' : 'bg-[#C6F45B]'
                        }`}
                      />
                      {dev.availability}
                    </span>
                    <Button
                      variant="secondary"
                      size="sm"
                      to={profilePath}
                      className={
                        isFemale
                          ? '!border-pink-400/35 hover:!border-[#F472B6] hover:!text-[#F472B6]'
                          : ''
                      }
                    >
                      View Profile
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
