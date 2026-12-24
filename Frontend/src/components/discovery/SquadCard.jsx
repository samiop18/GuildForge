import React, { useState } from 'react';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';
import { FemaleIcon } from '../common/Icons';
import { SKILL_KEYS } from '../../data/skillDimensions';
import '../dashboard/DeveloperMatches.css';
import './DiscoveryCards.css';

export function SquadCard({ squad, hasRequested, onRequestJoin, viewMode = 'grid' }) {
  const [imgFailed, setImgFailed] = useState(false);

  const isList = viewMode === 'list';
  const roles = squad.openRoles || squad.requiredRoles || [];
  const openCount = roles.filter((r) => {
    const slots = r.slots ?? 1;
    const filled = r.filledSlots ?? (r.status === 'Filled' ? slots : 0);
    return filled < slots;
  }).length;
  const activeCount = squad.memberIds?.length || 1;
  const avatarSrc = squad.logo || squad.avatar;
  const showAvatar = Boolean(avatarSrc) && !imgFailed;
  const networkLabel =
    squad.targetNetwork === 'within_university'
      ? squad.universityName || 'Within University'
      : 'Any University';

  const requiredSkillsMarkup = (
    <div className="space-y-2.5">
      <div className="grid grid-cols-2 gap-x-3 gap-y-2">
        {SKILL_KEYS.map((key) => {
          const val = Number(squad.requiredSkills?.[key] ?? 0);
          return (
            <div
              key={key}
              className="rounded-lg bg-[#0B100D]/85 border border-white/10 px-2.5 py-1.5"
            >
              <div className="flex items-center justify-between text-[11px] mb-1">
                <span className="text-[#A1AAA1] truncate">{key}</span>
                <span className="font-mono text-[#C6F45B]">{val}/10</span>
              </div>
              <div className="h-1 w-full rounded-full bg-white/10 overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#C6F45B] transition-all duration-300"
                  style={{ width: `${Math.min(100, val * 10)}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {roles.length > 0 && (
        <div className="grid grid-cols-2 gap-1.5">
          {roles.map((item, idx) => {
            const slots = item.slots ?? 1;
            const filled = item.filledSlots ?? (item.status === 'Filled' ? slots : 0);
            const isOpen = filled < slots;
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
                  {filled}/{slots}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );

  return (
    <div
      className={`discovery-card-slot ${
        isList ? 'discovery-card-slot--list' : 'discovery-card-slot--squad-grid'
      }`}
    >
      <article className="dev-match-outer discovery-card-surface group">
        <div className="dev-match-dot" aria-hidden="true" />

        <div className="dev-match-card p-4 sm:p-5">
          <div className="dev-match-ray" aria-hidden="true" />
          <div className="dev-match-line dev-match-topl" aria-hidden="true" />
          <div className="dev-match-line dev-match-leftl" aria-hidden="true" />
          <div className="dev-match-line dev-match-bottoml" aria-hidden="true" />
          <div className="dev-match-line dev-match-rightl" aria-hidden="true" />

          <div className="relative z-10 flex flex-col gap-3 h-full">
            {/* Top Row: ~30% Team Avatar | ~70% Squad Info */}
            <div className="flex items-stretch gap-3.5 sm:gap-4">
              <div
                className={`${
                  isList ? 'w-[30%] max-w-[156px] min-h-[112px]' : 'w-[30%] min-h-[100px]'
                } shrink-0 rounded-xl bg-[#151E17] border border-[#C6F45B]/35 overflow-hidden relative flex items-center justify-center`}
              >
                {showAvatar ? (
                  <img
                    src={avatarSrc}
                    alt={`${squad.name} team avatar`}
                    onError={() => setImgFailed(true)}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-radial from-[#314504]/55 via-[#151E17] to-[#0B100D]">
                    <span className="text-xl sm:text-2xl font-mono font-semibold text-[#C6F45B]">
                      {squad.initials}
                    </span>
                  </div>
                )}

                <span className="absolute bottom-2 left-2 px-1.5 py-0.5 rounded bg-[#050907]/85 border border-white/15 text-[10px] font-mono text-[#F5F7F2]">
                  {activeCount}/{squad.maxSize}
                </span>
              </div>

              <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5 gap-1.5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="text-sm sm:text-base font-medium text-[#F5F7F2] truncate">
                      {squad.name}
                    </h3>
                    <p className="text-xs text-[#C6F45B] truncate">{squad.projectTitle}</p>
                  </div>

                  <Badge
                    tone={squad.status === 'recruiting' ? 'lime' : 'neutral'}
                    className="shrink-0"
                  >
                    {squad.status}
                  </Badge>
                </div>

                <div className="space-y-1 text-[11px]">
                  <div className="text-[#A1AAA1] truncate">
                    <span className="text-[#68736A]">Lead Role: </span>
                    <span className="text-[#F5F7F2]">{squad.leaderRole || 'Squad Lead'}</span>
                  </div>
                  <div className="text-[#A1AAA1] truncate">
                    <span className="text-[#68736A]">Network: </span>
                    <span className="text-[#F5F7F2]">{networkLabel}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Always visible before hovering: Description + Constraints + Tech */}
            <p className={`text-xs text-[#A1AAA1] leading-relaxed line-clamp-2 ${isList ? '' : 'h-9'}`}>
              {squad.description || `${squad.projectTitle} — led by ${squad.leaderName}.`}
            </p>

            <div className="grid grid-cols-3 gap-2 text-[11px]">
              <div className="rounded-lg bg-[#0B100D]/85 border border-white/10 px-2.5 py-1.5">
                <div className="text-[10px] text-[#68736A]">Min / Max</div>
                <div className="font-mono text-[#F5F7F2]">
                  {squad.minimumMembers ?? 2}–{squad.maxSize}
                </div>
              </div>
              <div className="rounded-lg bg-[#0B100D]/85 border border-white/10 px-2.5 py-1.5">
                <div className="text-[10px] text-[#68736A] flex items-center gap-1">
                  <span>Min Female</span>
                  {squad.minFemaleMembers > 0 && (
                    <FemaleIcon className="w-2.5 h-2.5 text-[#E879F9]" />
                  )}
                </div>
                <div className="font-mono text-[#F5F7F2]">
                  {squad.minFemaleMembers > 0 ? squad.minFemaleMembers : 'Any'}
                </div>
              </div>
              <div className="rounded-lg bg-[#0B100D]/85 border border-white/10 px-2.5 py-1.5">
                <div className="text-[10px] text-[#68736A]">Open Roles</div>
                <div className="font-mono text-[#C6F45B]">{openCount}</div>
              </div>
            </div>

            {/* 2x3 Required Skills & Role Coverage */}
            <div className="pt-2.5 border-t border-white/10">{requiredSkillsMarkup}</div>

            {/* Footer Actions */}
            <div className="mt-auto pt-2.5 border-t border-white/10 flex items-center gap-2">
              <Button variant="secondary" size="sm" to={`/squads/${squad.id}`} className="flex-1">
                View Squad
              </Button>
              <Button
                variant={hasRequested || squad.isJoined ? 'outlineLime' : 'primary'}
                size="sm"
                disabled={hasRequested || squad.isJoined || squad.status === 'full'}
                onClick={() => onRequestJoin(squad)}
                className="flex-1"
              >
                {squad.isJoined
                  ? 'Joined'
                  : hasRequested
                    ? 'Pending'
                    : squad.status === 'full'
                      ? 'Full'
                      : 'Request Join'}
              </Button>
            </div>
          </div>
        </div>
      </article>
    </div>
  );
}
