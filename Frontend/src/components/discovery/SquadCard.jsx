import React from 'react';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';
import { UserAvatar } from '../common/UserAvatar';

export function SquadCard({ squad, compatibility, hasRequested, onRequestJoin }) {
  const openCount = squad.openRoles.filter((r) => r.status === 'Open').length;

  return (
    <article className="forge-card rounded-2xl p-5 flex flex-col justify-between gap-4">
      <div className="space-y-3.5">
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <UserAvatar
              src={squad.avatar}
              initials={squad.initials}
              alt={`${squad.name} team avatar`}
              className="w-11 h-11 rounded-xl bg-[#151E17] border border-[#C6F45B]/35"
              textClassName="text-sm font-mono font-medium text-[#C6F45B]"
            />
            <div className="min-w-0">
              <h3 className="text-base font-medium text-[#F5F7F2] truncate">{squad.name}</h3>
              <p className="text-xs text-[#C6F45B] truncate">{squad.projectTitle}</p>
            </div>
          </div>

          <div className="text-right shrink-0">
            <span className="inline-block px-2 py-0.5 rounded-md bg-[#C6F45B]/12 border border-[#C6F45B]/30 text-xs font-mono text-[#C6F45B]">
              {compatibility}% Fit
            </span>
            <div className="text-[10px] text-[#68736A] mt-0.5">{squad.category}</div>
          </div>
        </div>

        <p className="text-xs sm:text-sm text-[#A1AAA1] leading-relaxed line-clamp-2">
          {squad.description}
        </p>

        {/* Technologies */}
        <div className="flex flex-wrap gap-1.5">
          {squad.technologies.map((tech) => (
            <Badge key={tech} tone="elevated">
              {tech}
            </Badge>
          ))}
        </div>

        {/* Open & Filled Role Indicators */}
        <div className="space-y-1.5 pt-1">
          <div className="flex items-center justify-between text-[11px] text-[#68736A]">
            <span>Role Coverage</span>
            <span>{openCount} Open</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
            {squad.openRoles.map((item, idx) => {
              const isOpen = item.status === 'Open';
              return (
                <div
                  key={`${item.role}-${idx}`}
                  className={`rounded-lg px-2.5 py-1.5 text-[11px] border flex items-center justify-between gap-2 ${
                    isOpen
                      ? 'bg-[#C6F45B]/10 border-[#C6F45B]/30 text-[#F5F7F2]'
                      : 'bg-[#0B100D] border-white/10 text-[#68736A]'
                  }`}
                >
                  <span className="truncate">{item.role}</span>
                  <span
                    className={`font-mono text-[10px] shrink-0 ${
                      isOpen ? 'text-[#C6F45B]' : 'text-[#68736A]'
                    }`}
                  >
                    {item.status}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="pt-3.5 border-t border-white/10 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#A1AAA1]">
          <span>
            Lead: <strong className="text-[#F5F7F2] font-normal">{squad.leaderName}</strong>
          </span>
          <span className="font-mono">
            {squad.memberIds.length} / {squad.maxSize} Builders
          </span>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="secondary" size="sm" to={`/squads/${squad.id}`} className="flex-1">
            View Squad
          </Button>
          <Button
            variant={hasRequested || squad.isJoined ? 'outlineLime' : 'primary'}
            size="sm"
            disabled={hasRequested || squad.isJoined}
            onClick={() => onRequestJoin(squad)}
            className="flex-1"
          >
            {squad.isJoined
              ? 'Joined'
              : hasRequested
                ? 'Request Pending'
                : 'Request to Join'}
          </Button>
        </div>
      </div>
    </article>
  );
}
