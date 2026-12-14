import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { AppLayout } from '../layouts/AppLayout';
import { useGuildForge, calculateCompatibility } from '../context/GuildForgeContext';
import { SKILL_DIMENSION_META, getProficiencyLabel } from '../data/skillDimensions';
import { SAMPLE_PROJECTS } from '../data/projects';
import { SkillRadarChart } from '../components/skills/SkillRadarChart';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { Modal } from '../components/common/Modal';
import { UserAvatar } from '../components/common/UserAvatar';

export function PublicProfilePage() {
  const { username } = useParams();
  const {
    userProfile,
    developers,
    squads,
    connectedDevIds,
    toggleConnection,
    inviteDeveloperToSquad,
  } = useGuildForge();

  const [inviteOpen, setInviteOpen] = useState(false);
  const [selectedSquadId, setSelectedSquadId] = useState('');
  const [selectedRole, setSelectedRole] = useState('Collaborator');

  const isOwnProfile = username === userProfile.username;
  const developer = isOwnProfile
    ? userProfile
    : developers.find((d) => d.username === username);

  if (!developer) {
    return (
      <AppLayout pageTitle="Developer Not Found">
        <div className="forge-card rounded-2xl p-8 max-w-lg mx-auto text-center space-y-4">
          <h2 className="text-xl font-light text-[#F5F7F2]">Developer profile not found</h2>
          <p className="text-sm text-[#A1AAA1]">
            No builder matched username <span className="font-mono text-[#C6F45B]">@{username}</span>.
          </p>
          <Button variant="primary" size="sm" to="/discovery">
            Back to Discovery
          </Button>
        </div>
      </AppLayout>
    );
  }

  const compatibility = isOwnProfile
    ? 100
    : calculateCompatibility(userProfile.skills, developer.skills);
  const isConnected = connectedDevIds.includes(developer.id);
  const myOwnedSquads = squads.filter((s) => s.isCreatedByMe);
  const projects = SAMPLE_PROJECTS.filter((p) => developer.projectIds?.includes(p.id));
  const allTechs = Object.values(developer.technologies || {}).flat();

  function handleSendInvite(e) {
    e.preventDefault();
    const targetId = selectedSquadId || myOwnedSquads[0]?.id;
    if (!targetId) return;
    inviteDeveloperToSquad(targetId, developer, selectedRole);
    setInviteOpen(false);
  }

  return (
    <AppLayout pageTitle={`@${developer.username}`}>
      <div className="space-y-7">
        <div className="flex items-center justify-between">
          <Link
            to="/discovery"
            className="text-xs text-[#A1AAA1] hover:text-[#C6F45B] transition-colors"
          >
            ← Back to Developer Discovery
          </Link>
          {isOwnProfile && (
            <Button variant="secondary" size="sm" to="/profile">
              Return to Editable Profile
            </Button>
          )}
        </div>

        {/* Header */}
        <section className="forge-card rounded-2xl p-6 sm:p-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="flex flex-col sm:flex-row sm:items-center gap-5">
              <UserAvatar
                src={developer.avatar}
                initials={developer.initials}
                alt={`${developer.fullName} avatar`}
                className="w-20 h-20 rounded-2xl bg-[#151E17] border border-[#C6F45B]/40"
                textClassName="text-2xl font-mono font-medium text-[#C6F45B]"
              />

              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2
                    className="text-2xl sm:text-3xl font-light text-[#F5F7F2]"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    {developer.fullName}
                  </h2>
                  <span className="text-sm font-mono text-[#68736A]">@{developer.username}</span>
                  <Badge tone={developer.availability === 'Available' ? 'lime' : 'neutral'} dot>
                    {developer.availability}
                  </Badge>
                </div>

                <p className="text-sm text-[#A1AAA1] max-w-2xl leading-relaxed">{developer.intro}</p>

                <div className="flex flex-wrap items-center gap-4 text-xs text-[#68736A]">
                  <span>{developer.location}</span>
                  <span>·</span>
                  <span>{developer.primarySpecialization}</span>
                  <span>·</span>
                  <span>Experience: {developer.experienceLevel}</span>
                </div>
              </div>
            </div>

            {!isOwnProfile && (
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
                <div className="rounded-xl bg-[#0B100D] border border-[#C6F45B]/30 px-4 py-2 text-center">
                  <div className="text-[10px] uppercase tracking-wider text-[#68736A]">
                    Sample Match
                  </div>
                  <div className="text-lg font-mono text-[#C6F45B]">{compatibility}%</div>
                </div>

                <Button
                  variant={isConnected ? 'outlineLime' : 'secondary'}
                  size="md"
                  onClick={() => toggleConnection(developer.id, developer.fullName)}
                >
                  {isConnected ? 'Connected (Demo)' : 'Connect'}
                </Button>

                {myOwnedSquads.length > 0 && (
                  <Button
                    variant="primary"
                    size="md"
                    onClick={() => {
                      setSelectedSquadId(myOwnedSquads[0].id);
                      setInviteOpen(true);
                    }}
                  >
                    Invite to Squad
                  </Button>
                )}
              </div>
            )}
          </div>
        </section>

        {/* Skill Matrix & About */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <section className="lg:col-span-7 forge-card rounded-2xl p-6 space-y-5">
            <h3
              className="text-lg font-light text-[#F5F7F2]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Complete Six-Dimensional Skill Matrix
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              <div className="md:col-span-5">
                <SkillRadarChart skills={developer.skills} size={250} />
              </div>
              <div className="md:col-span-7 space-y-3">
                {SKILL_DIMENSION_META.map((dim) => {
                  const score = developer.skills?.[dim.key] ?? 0;
                  return (
                    <div key={dim.key} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="text-[#F5F7F2]">{dim.label}</span>
                        <span className="font-mono text-[#C6F45B]">
                          {score}/10 · {getProficiencyLabel(score)}
                        </span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-[#C6F45B]"
                          style={{ width: `${score * 10}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          <section className="lg:col-span-5 forge-card rounded-2xl p-6 space-y-5">
            <h3
              className="text-lg font-light text-[#F5F7F2]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              About &amp; Technologies
            </h3>
            <div className="space-y-3 text-xs">
              <div className="rounded-xl bg-[#0B100D] border border-white/10 p-3.5">
                <div className="text-[#68736A]">Collaboration Style</div>
                <div className="text-[#F5F7F2] mt-1">{developer.collaborationPreferences}</div>
              </div>
              <div className="rounded-xl bg-[#0B100D] border border-white/10 p-3.5">
                <div className="text-[#68736A]">Preferred Team Size</div>
                <div className="text-[#F5F7F2] mt-1">{developer.preferredTeamSize}</div>
              </div>
            </div>

            <div>
              <div className="text-xs text-[#68736A] mb-2">Technologies</div>
              <div className="flex flex-wrap gap-1.5">
                {allTechs.map((tech) => (
                  <Badge key={tech} tone="elevated">
                    {tech}
                  </Badge>
                ))}
              </div>
            </div>
          </section>
        </div>

        {/* Portfolio */}
        <section className="space-y-4">
          <h3
            className="text-xl font-light text-[#F5F7F2]"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Portfolio Highlights (Sample)
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {projects.map((project) => (
              <div key={project.id} className="forge-card rounded-2xl p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-base font-medium text-[#F5F7F2]">{project.title}</h4>
                  <Badge tone="lime">{project.status}</Badge>
                </div>
                <p className="text-sm text-[#A1AAA1]">{project.description}</p>
                <div className="flex flex-wrap gap-1.5">
                  {project.techStack.map((tech) => (
                    <Badge key={tech} tone="neutral">
                      {tech}
                    </Badge>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Invite to Squad Modal */}
      <Modal
        open={inviteOpen}
        onClose={() => setInviteOpen(false)}
        title={`Invite ${developer.fullName}`}
        subtitle="Send a demonstration squad invitation."
      >
        <form onSubmit={handleSendInvite} className="space-y-4">
          <div>
            <label htmlFor="invite-squad" className="block text-xs text-[#A1AAA1] mb-1.5">
              Select Your Squad
            </label>
            <select
              id="invite-squad"
              value={selectedSquadId}
              onChange={(e) => setSelectedSquadId(e.target.value)}
              className="w-full rounded-xl bg-[#0B100D] border border-white/10 px-3 py-2 text-sm text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none"
            >
              {myOwnedSquads.map((sq) => (
                <option key={sq.id} value={sq.id}>
                  {sq.name} — {sq.projectTitle}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="invite-role" className="block text-xs text-[#A1AAA1] mb-1.5">
              Proposed Role
            </label>
            <input
              id="invite-role"
              type="text"
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value)}
              className="w-full rounded-xl bg-[#0B100D] border border-white/10 px-3 py-2 text-sm text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none"
            />
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <Button variant="ghost" size="sm" onClick={() => setInviteOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm">
              Send Invitation
            </Button>
          </div>
        </form>
      </Modal>
    </AppLayout>
  );
}
