import React, { useState } from 'react';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';
import { CloseIcon } from '../common/Icons';
import './DeveloperMatches.css';

export function DeveloperMatches({ developers }) {
  const [selectedDev, setSelectedDev] = useState(null);
  const [failedAvatars, setFailedAvatars] = useState({});

  function renderAvatar(dev, sizeClass = 'w-12 h-12 rounded-xl') {
    const showFallback = !dev.avatar || failedAvatars[dev.id];
    return (
      <div
        className={`${sizeClass} bg-[#151E17] border border-[#C6F45B]/40 overflow-hidden flex items-center justify-center shrink-0`}
      >
        {showFallback ? (
          <span className="text-sm font-mono font-medium text-[#C6F45B]">{dev.initials}</span>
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
            Sample builders ranked by complementary skill synergy
          </p>
        </div>
        <span className="text-xs font-mono text-[#68736A]">{developers.length} matches</span>
      </div>

      {developers.length === 0 ? (
        <div className="rounded-2xl bg-[#101812] border border-white/10 p-6 text-sm text-[#A1AAA1]">
          No developer matches found for your current search filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {developers.map((dev) => (
            <div key={dev.id} className="dev-match-outer">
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
                      {renderAvatar(dev, 'w-12 h-12 rounded-xl')}
                      <div className="min-w-0">
                        <h3 className="text-base font-medium text-[#F5F7F2] truncate">{dev.name}</h3>
                        <p className="text-xs text-[#A1AAA1] truncate">{dev.role}</p>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span
                        className="dev-match-score text-lg font-mono font-bold leading-none"
                        title="Sample Synergy Match"
                      >
                        {dev.match}%
                      </span>
                      <div className="text-[10px] uppercase tracking-wider text-[#68736A] mt-0.5">
                        Match
                      </div>
                    </div>
                  </div>

                  <p className="text-xs text-[#A1AAA1] leading-relaxed line-clamp-2">{dev.bio}</p>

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
                    <span className="w-1.5 h-1.5 rounded-full bg-[#C6F45B]" />
                    {dev.availability}
                  </span>
                  <Button variant="secondary" size="sm" onClick={() => setSelectedDev(dev)}>
                    View Profile
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Lightweight Profile Preview Modal */}
      {selectedDev && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-label={`${selectedDev.name} profile preview`}
        >
          <div className="w-full max-w-md rounded-2xl bg-[#101812] border border-white/15 p-6 space-y-5 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                {renderAvatar(selectedDev, 'w-12 h-12 rounded-xl')}
                <div>
                  <h3 className="text-base font-medium text-[#F5F7F2]">{selectedDev.name}</h3>
                  <p className="text-xs text-[#A1AAA1]">{selectedDev.role}</p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setSelectedDev(null)}
                className="p-1.5 rounded-lg text-[#68736A] hover:text-[#F5F7F2] hover:bg-white/5 cursor-pointer"
                aria-label="Close profile preview"
              >
                <CloseIcon className="w-4 h-4" />
              </button>
            </div>

            <p className="text-sm text-[#A1AAA1] leading-relaxed">{selectedDev.bio}</p>

            <div className="rounded-xl bg-[#0B100D] border border-white/10 p-4 flex items-center justify-between">
              <div>
                <div className="text-xs text-[#68736A]">Predicted Synergy</div>
                <div className="text-xl font-mono text-[#C6F45B] mt-0.5">
                  {selectedDev.match}% Match
                </div>
              </div>
              <Badge tone="lime" dot>
                {selectedDev.availability}
              </Badge>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {selectedDev.skills.map((skill) => (
                <Badge key={skill} tone="elevated">
                  {skill}
                </Badge>
              ))}
            </div>

            <div className="pt-2 flex justify-end gap-2">
              <Button variant="ghost" size="sm" onClick={() => setSelectedDev(null)}>
                Close
              </Button>
              <Button variant="primary" size="sm" onClick={() => setSelectedDev(null)}>
                Invite to Squad (Demo)
              </Button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
