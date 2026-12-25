import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';
import { UserAvatar } from '../common/UserAvatar';
import { JoinRequestModal } from '../discovery/JoinRequestModal';
import { useGuildForge } from '../../context/GuildForgeContext';

export function TrendingSquads({ squads }) {
  const { joinRequests, submitJoinRequest } = useGuildForge();
  const [joinTarget, setJoinTarget] = useState(null);
  const [failedLogos, setFailedLogos] = useState({});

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
            const showFallback = !squad.logo || failedLogos[squad.id];
            const initials = squad.initials || squad.name.slice(0, 2).toUpperCase();
            const memberList = Array.isArray(squad.members) ? squad.members : [];
            const activeCount = squad.memberIds?.length || memberList.length || 1;
            const maxMembers = squad.maximumMembers || squad.maxSize || 4;
            const minMembers = squad.minimumMembers ?? 2;
            const roles = squad.requiredRoles || squad.openRoles || [];
            const openRoles = roles.filter((r) => {
              const slots = Number(r.slots ?? 1);
              const filled = Number(r.filledSlots ?? (r.status === 'Filled' ? slots : 0));
              return !r.isLeaderSlot && filled < slots;
            });
            const hasRequested = joinRequests.some(
              (r) => r.squadId === squad.id && r.status === 'pending'
            );
            const isJoined = Boolean(squad.isJoined || squad.isCreatedByMe);
            const networkLabel =
              squad.targetNetwork === 'within_university'
                ? squad.universityName || 'Within University'
                : 'Any University';

            return (
              <article
                key={squad.id}
                className="squad-radial-card rounded-2xl p-6 sm:p-7 min-h-[320px] flex flex-col justify-between gap-5"
              >
                <div className="space-y-4">
                  {/* Header: Avatar, Name, Project Title, Match */}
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

                  {/* Description (when provided) */}
                  {squad.description && (
                    <p className="text-xs sm:text-sm text-[#A1AAA1] leading-relaxed line-clamp-2">
                      {squad.description}
                    </p>
                  )}

                  {/* Leader & Network Meta Grid */}
                  <div className="grid grid-cols-2 gap-2.5 text-xs">
                    <div className="rounded-xl bg-[#0B100D]/75 border border-white/10 px-3 py-2 min-w-0">
                      <div className="text-[10px] uppercase tracking-wider text-[#68736A]">
                        Squad Lead
                      </div>
                      <div className="text-[#F5F7F2] font-medium truncate mt-0.5">
                        {squad.leaderRole || 'Squad Lead'}
                      </div>
                      {squad.leaderName && (
                        <div className="text-[11px] text-[#A1AAA1] truncate">
                          {squad.leaderName}
                        </div>
                      )}
                    </div>

                    <div className="rounded-xl bg-[#0B100D]/75 border border-white/10 px-3 py-2 min-w-0">
                      <div className="text-[10px] uppercase tracking-wider text-[#68736A]">
                        Network
                      </div>
                      <div
                        className="text-[#F5F7F2] font-medium truncate mt-0.5"
                        title={networkLabel}
                      >
                        {networkLabel}
                      </div>
                      <div className="text-[11px] text-[#A1AAA1] truncate">
                        {squad.minFemaleMembers > 0
                          ? `Min ${squad.minFemaleMembers} female · Min ${minMembers}`
                          : `Min ${minMembers} builders`}
                      </div>
                    </div>
                  </div>

                  {/* Open Role Positions or Tech Stack */}
                  <div className="space-y-2">
                    <div className="flex flex-wrap gap-1.5">
                      {openRoles.length > 0 ? (
                        openRoles.slice(0, 3).map((item, idx) => {
                          const slots = Number(item.slots ?? 1);
                          const filled = Number(item.filledSlots ?? 0);
                          return (
                            <span
                              key={`${item.role}-${idx}`}
                              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#C6F45B]/10 border border-[#C6F45B]/30 text-[11px] text-[#F5F7F2]"
                            >
                              <span className="truncate max-w-[140px]">{item.role}</span>
                              <span className="font-mono text-[10px] text-[#C6F45B]">
                                {filled}/{slots}
                              </span>
                            </span>
                          );
                        })
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#0B100D]/75 border border-white/10 text-[11px] text-[#A1AAA1]">
                          {activeCount >= maxMembers
                            ? 'Squad slots filled'
                            : `${Math.max(0, maxMembers - activeCount)} open builder spot${
                                maxMembers - activeCount === 1 ? '' : 's'
                              }`}
                        </span>
                      )}
                    </div>

                    {squad.skills.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {squad.skills.map((skill) => (
                          <Badge key={skill} tone="elevated">
                            {skill}
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                <div className="pt-4 border-t border-white/10 space-y-3.5">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2.5 min-w-0">
                      {memberList.length > 0 && (
                        <div className="flex -space-x-2 shrink-0">
                          {memberList.slice(0, 4).map((m) => (
                            <UserAvatar
                              key={m.userId}
                              src={m.user?.avatar}
                              initials={m.user?.initials || 'DV'}
                              alt={`${m.user?.fullName || 'Member'} avatar`}
                              className="w-6 h-6 rounded-lg bg-[#151E17] border border-[#050907]"
                              textClassName="text-[9px] font-mono text-[#C6F45B]"
                            />
                          ))}
                        </div>
                      )}
                      <span className="text-[#A1AAA1] font-mono truncate">
                        {squad.memberSummary || `${activeCount} / ${maxMembers} Members`}
                      </span>
                    </div>
                    <Badge tone="lime" dot className="shrink-0 capitalize">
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
                      variant={hasRequested || isJoined ? 'outlineLime' : 'secondary'}
                      size="sm"
                      disabled={hasRequested || isJoined || squad.status === 'full'}
                      onClick={() => setJoinTarget(squad)}
                      className="flex-1"
                    >
                      {isJoined
                        ? squad.isCreatedByMe
                          ? 'Your Squad'
                          : 'Joined'
                        : hasRequested
                          ? 'Request Sent'
                          : 'Request to Join'}
                    </Button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <JoinRequestModal
        squad={joinTarget}
        open={Boolean(joinTarget)}
        onClose={() => setJoinTarget(null)}
        onSubmit={submitJoinRequest}
      />
    </section>
  );
}
