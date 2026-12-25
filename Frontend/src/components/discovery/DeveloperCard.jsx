import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '../common/Button';
import { FemaleIcon, GitHubIcon, MaleIcon } from '../common/Icons';
import { SKILL_KEYS } from '../../data/skillDimensions';
import { calculateCompatibility } from '../../context/GuildForgeContext';
import './DiscoveryCards.css';

const SKILL_ROLE_LABELS = {
  Frontend: 'Frontend Engineer',
  Backend: 'Backend Architect',
  'AI/ML': 'AI/ML Engineer',
  'UI/UX': 'UI/UX Designer',
  DevOps: 'DevOps Engineer',
  'Vibe Coding': 'AI-Native Builder',
};

function getTopSkillSpec(developer) {
  if (!developer.skills) {
    return {
      role: developer.primarySpecialization || 'Software Developer',
      topSkill: null,
      score: null,
    };
  }

  let bestKey = SKILL_KEYS[0];
  let bestVal = -1;
  for (const key of SKILL_KEYS) {
    const val = Number(developer.skills[key] ?? 0);
    if (val > bestVal) {
      bestVal = val;
      bestKey = key;
    }
  }

  return {
    role: SKILL_ROLE_LABELS[bestKey] || developer.primarySpecialization || 'Software Developer',
    topSkill: bestKey,
    score: bestVal,
  };
}

export function DeveloperCard({
  developer,
  viewerSkills,
  isConnected,
  onToggleConnect,
  onInvite,
  viewMode = 'grid',
}) {
  const [imgFailed, setImgFailed] = useState(false);

  const isList = viewMode === 'list';
  const isFemale = developer.gender === 'female';
  const isMale = developer.gender === 'male';
  const showAvatar = Boolean(developer.avatar) && !imgFailed;
  const { role: specifiedRole, topSkill, score: topScore } = getTopSkillSpec(developer);
  const matchPct = developer.skills
    ? calculateCompatibility(viewerSkills, developer.skills)
    : null;
  const githubUrl =
    developer.github?.profileUrl ||
    (developer.github?.username ? `https://github.com/${developer.github.username}` : '');

  const skillBarsMarkup = developer.skills ? (
    <div className="grid grid-cols-2 gap-x-3 gap-y-2">
      {SKILL_KEYS.map((key) => {
        const val = Number(developer.skills?.[key] ?? 0);
        return (
          <div
            key={key}
            className={`rounded-lg px-2.5 py-1.5 border ${
              isFemale
                ? 'bg-[#120d1d]/85 border-purple-400/20'
                : 'bg-[#0B100D]/85 border-white/10'
            }`}
          >
            <div className="flex items-center justify-between text-[11px] mb-1">
              <span className={isFemale ? 'text-purple-100/80 truncate' : 'text-[#A1AAA1] truncate'}>
                {key}
              </span>
              <span className={`font-mono ${isFemale ? 'text-[#E879F9]' : 'text-[#C6F45B]'}`}>
                {val}/10
              </span>
            </div>
            <div className="h-1 w-full rounded-full bg-white/10 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  isFemale
                    ? 'bg-linear-to-r from-[#5E3AEE] to-[#C56BF0]'
                    : 'bg-[#C6F45B]'
                }`}
                style={{ width: `${Math.min(100, val * 10)}%` }}
              />
            </div>
          </div>
        );
      })}
    </div>
  ) : (
    <div className="rounded-lg bg-black/30 border border-white/10 px-3 py-2 text-[11px] text-[#A1AAA1]">
      Skill matrix is hidden by developer privacy settings.
    </div>
  );

  const cardInner = (
    <div className="relative z-10 flex flex-col gap-3 h-full">
      {/* Top Row: ~30% Profile Image | ~70% Match %, Name & Username, Gender Icon, Specified Role, University */}
      <div className="flex items-stretch gap-3.5 sm:gap-4">
        <div
          className={`${
            isList ? 'w-[30%] max-w-[156px] min-h-[112px]' : 'w-[30%] min-h-[100px]'
          } shrink-0 rounded-xl overflow-hidden relative flex items-center justify-center border ${
            isFemale
              ? 'bg-[#191028] border-purple-400/35'
              : 'bg-[#151E17] border-[#C6F45B]/35'
          }`}
        >
          {showAvatar ? (
            <img
              src={developer.avatar}
              alt={`${developer.fullName} avatar`}
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div
              className={`w-full h-full flex items-center justify-center ${
                isFemale
                  ? 'bg-radial from-purple-700/45 via-[#191028] to-[#0e0918]'
                  : 'bg-radial from-[#314504]/55 via-[#151E17] to-[#0B100D]'
              }`}
            >
              <span
                className={`text-xl sm:text-2xl font-mono font-semibold ${
                  isFemale ? 'text-[#E879F9]' : 'text-[#C6F45B]'
                }`}
              >
                {developer.initials}
              </span>
            </div>
          )}

          {developer.availability && (
            <span
              title={developer.availability}
              className={`absolute bottom-2 right-2 w-2.5 h-2.5 rounded-full ring-2 ring-[#0B100D] ${
                developer.availability === 'Available'
                  ? isFemale
                    ? 'bg-[#E879F9]'
                    : 'bg-[#C6F45B]'
                  : 'bg-[#A1AAA1]'
              }`}
            />
          )}
        </div>

        <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5 gap-1.5">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <h3 className="text-sm sm:text-base font-medium text-[#F5F7F2] truncate">
                  {developer.fullName}
                </h3>
                {isFemale && (
                  <span
                    title="Female Developer"
                    aria-label="Female Developer"
                    className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-purple-500/20 border border-purple-400/45 text-[#E879F9] shrink-0"
                  >
                    <FemaleIcon className="w-3 h-3" />
                  </span>
                )}
                {isMale && (
                  <span
                    title="Male Developer"
                    aria-label="Male Developer"
                    className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-[#C6F45B]/12 border border-[#C6F45B]/40 text-[#C6F45B] shrink-0"
                  >
                    <MaleIcon className="w-3 h-3" />
                  </span>
                )}
              </div>
              <p className="text-[11px] font-mono text-[#A1AAA1] truncate">
                @{developer.username}
              </p>
            </div>

            {matchPct !== null ? (
              <span
                className={`px-2 py-0.5 rounded-md text-[11px] font-mono font-semibold shrink-0 border ${
                  isFemale
                    ? 'bg-purple-500/15 border-purple-400/40 text-[#E879F9]'
                    : 'bg-[#C6F45B]/12 border-[#C6F45B]/35 text-[#C6F45B]'
                }`}
              >
                {matchPct}% Match
              </span>
            ) : (
              <span className="px-2 py-0.5 rounded-md bg-[#101812] border border-white/10 text-[10px] font-mono text-[#68736A] shrink-0">
                Private
              </span>
            )}
          </div>

          <div className="space-y-1">
            <div
              className={`text-xs font-medium truncate ${
                isFemale ? 'text-[#E879F9]' : 'text-[#C6F45B]'
              }`}
            >
              {specifiedRole}
              {topSkill && (
                <span className="text-[10px] font-mono text-[#A1AAA1] ml-1.5">
                  ({topSkill} {topScore}/10)
                </span>
              )}
            </div>

            <div className="text-[11px] text-[#A1AAA1] truncate">
              <span className="text-[#68736A]">University: </span>
              <span className="text-[#F5F7F2]">{developer.university || 'Not specified'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Introduction (always visible before hovering) */}
      <p
        className={`text-xs leading-relaxed line-clamp-2 ${
          isList ? '' : 'h-9'
        } ${isFemale ? 'text-[#D4D4D8]' : 'text-[#A1AAA1]'}`}
      >
        {developer.intro || 'No developer introduction added yet.'}
      </p>

      {/* 2x3 Skill Ratings Grid */}
      <div className="pt-2.5 border-t border-white/10">{skillBarsMarkup}</div>

      {/* Footer Actions */}
      <div className="mt-auto pt-2.5 border-t border-white/10 flex flex-wrap items-center justify-between gap-2">
        {githubUrl ? (
          <a
            href={githubUrl}
            target="_blank"
            rel="noreferrer"
            className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs transition-colors border ${
              isFemale
                ? 'bg-[#161026] border-purple-400/30 text-purple-100 hover:border-purple-300'
                : 'bg-[#101812] border-white/15 text-[#F5F7F2] hover:border-[#C6F45B]/45 hover:text-[#C6F45B]'
            }`}
          >
            <GitHubIcon className="w-3.5 h-3.5" />
            <span>GitHub</span>
          </a>
        ) : (
          <span className="inline-flex items-center gap-1.5 rounded-xl bg-black/25 border border-white/10 px-2.5 py-1.5 text-[11px] text-[#68736A]">
            <GitHubIcon className="w-3.5 h-3.5 opacity-50" />
            <span>No GitHub</span>
          </span>
        )}

        <div className="flex flex-wrap items-center gap-1.5">
          {onInvite && (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => onInvite(developer)}
              className="!px-2.5 !py-1.5 text-xs"
            >
              Invite
            </Button>
          )}
          <Button
            variant={isConnected ? 'outlineLime' : 'ghost'}
            size="sm"
            onClick={() => onToggleConnect(developer.id, developer.fullName)}
            className="!px-2.5 !py-1.5 text-xs"
          >
            {isConnected ? 'Saved' : 'Save'}
          </Button>
          {isFemale ? (
            <Link
              to={`/profile/${developer.username}`}
              className="female-card-btn inline-flex items-center justify-center px-3 py-1.5 text-xs font-medium"
            >
              View Profile
            </Link>
          ) : (
            <Link
              to={`/profile/${developer.username}`}
              className="male-card-btn inline-flex items-center justify-center px-3 py-1.5 text-xs font-semibold"
            >
              View Profile
            </Link>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div
      className={`discovery-card-slot ${
        isList ? 'discovery-card-slot--list' : 'discovery-card-slot--grid'
      }`}
    >
      {isFemale ? (
        <article className="female-card-shell discovery-card-surface group">
          <div className="female-card__border" aria-hidden="true" />
          <div className="female-card p-4 sm:p-5">{cardInner}</div>
        </article>
      ) : (
        <article className="male-card-shell discovery-card-surface group">
          <div className="male-card__border" aria-hidden="true" />
          <div className="male-card p-4 sm:p-5">{cardInner}</div>
        </article>
      )}
    </div>
  );
}
