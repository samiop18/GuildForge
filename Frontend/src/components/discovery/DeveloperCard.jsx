import React from 'react';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';
import { SKILL_KEYS } from '../../data/skillDimensions';

export function DeveloperCard({
  developer,
  compatibility,
  isConnected,
  onToggleConnect,
  viewMode = 'grid',
}) {
  const flatTechs = Object.values(developer.technologies || {}).flat().slice(0, 4);

  return (
    <article
      className={`forge-card rounded-2xl p-5 flex ${
        viewMode === 'list'
          ? 'flex-col lg:flex-row lg:items-center justify-between gap-5'
          : 'flex-col justify-between gap-4'
      }`}
    >
      <div className={viewMode === 'list' ? 'flex-1 space-y-3' : 'space-y-3.5'}>
        {/* Header */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-11 h-11 rounded-xl bg-[#151E17] border border-[#C6F45B]/35 flex items-center justify-center text-sm font-mono font-medium text-[#C6F45B] shrink-0">
              {developer.initials}
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="text-base font-medium text-[#F5F7F2] truncate">
                  {developer.fullName}
                </h3>
                <span className="text-xs font-mono text-[#68736A] truncate">
                  @{developer.username}
                </span>
              </div>
              <p className="text-xs text-[#C6F45B] truncate">{developer.primarySpecialization}</p>
            </div>
          </div>

          <div className="text-right shrink-0">
            <span className="inline-block px-2 py-0.5 rounded-md bg-[#C6F45B]/12 border border-[#C6F45B]/30 text-xs font-mono text-[#C6F45B]">
              {compatibility}% Match
            </span>
            <div className="text-[10px] text-[#68736A] mt-0.5">Sample score</div>
          </div>
        </div>

        {/* Intro */}
        <p className="text-xs sm:text-sm text-[#A1AAA1] leading-relaxed line-clamp-2">
          {developer.intro}
        </p>

        {/* Tech tags */}
        <div className="flex flex-wrap gap-1.5">
          {flatTechs.map((tech) => (
            <Badge key={tech} tone="elevated">
              {tech}
            </Badge>
          ))}
        </div>

        {/* Compact 6-Dimension Skill Summary */}
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5 pt-1">
          {SKILL_KEYS.map((key) => {
            const val = developer.skills?.[key] ?? 0;
            return (
              <div key={key} className="rounded-lg bg-[#0B100D] border border-white/10 px-2 py-1.5">
                <div className="text-[10px] text-[#68736A] truncate">{key}</div>
                <div className="flex items-center gap-1.5 mt-1">
                  <div className="flex-1 h-1 rounded-full bg-white/10 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#C6F45B]"
                      style={{ width: `${val * 10}%` }}
                    />
                  </div>
                  <span className="text-[10px] font-mono text-[#F5F7F2]">{val}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Footer / Actions */}
      <div
        className={
          viewMode === 'list'
            ? 'flex sm:flex-row lg:flex-col items-center lg:items-end justify-between gap-3 lg:w-48 shrink-0 lg:border-l lg:border-white/10 lg:pl-5'
            : 'pt-3.5 border-t border-white/10 flex flex-wrap items-center justify-between gap-2.5'
        }
      >
        <div className="flex items-center gap-2 text-xs text-[#A1AAA1]">
          <span
            className={`w-1.5 h-1.5 rounded-full ${
              developer.availability === 'Available' ? 'bg-[#C6F45B]' : 'bg-[#A1AAA1]'
            }`}
          />
          <span>{developer.availability}</span>
          <span className="text-[#68736A]">· {developer.experienceLevel}</span>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant={isConnected ? 'outlineLime' : 'ghost'}
            size="sm"
            onClick={() => onToggleConnect(developer.id, developer.fullName)}
          >
            {isConnected ? 'Connected' : 'Connect'}
          </Button>
          <Button variant="secondary" size="sm" to={`/profile/${developer.username}`}>
            View Profile
          </Button>
        </div>
      </div>
    </article>
  );
}
