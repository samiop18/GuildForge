import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { AppLayout } from '../layouts/AppLayout';
import { useGuildForge } from '../context/GuildForgeContext';
import { SKILL_DIMENSION_META, getProficiencyLabel } from '../data/skillDimensions';
import { SkillRadarChart } from '../components/skills/SkillRadarChart';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { ForgeLoadingPanel } from '../components/common/Loaders';
import { Modal } from '../components/common/Modal';
import { UserAvatar } from '../components/common/UserAvatar';
import { FemaleIcon, MaleIcon } from '../components/common/Icons';
import { discoveryService } from '../services/discovery.service';
import { mapApiUserToUi } from '../utils/mappers';
import '../components/dashboard/DeveloperMatches.css';

export function PublicProfilePage() {
  const { username } = useParams();
  const {
    userProfile,
    squads,
    connectedDevIds,
    toggleConnection,
    inviteDeveloperToSquad,
    addToast,
  } = useGuildForge();

  const [developer, setDeveloper] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [inviteOpen, setInviteOpen] = useState(false);
  const [selectedSquadId, setSelectedSquadId] = useState('');
  const [selectedRole, setSelectedRole] = useState('Collaborator');
  const [inviting, setInviting] = useState(false);

  const isOwnProfile = username?.toLowerCase() === userProfile.username?.toLowerCase();

  useEffect(() => {
    const controller = new AbortController();
    async function loadProfile() {
      setLoading(true);
      setError('');
      try {
        const res = await discoveryService.getDeveloperByUsername(username, {
          signal: controller.signal,
        });
        setDeveloper(mapApiUserToUi(res.data?.developer));
      } catch (err) {
        if (err?.name === 'AbortError') return;
        setDeveloper(null);
        setError(err.message || 'Developer profile could not be loaded.');
      } finally {
        setLoading(false);
      }
    }

    if (username) {
      loadProfile();
    }
    return () => controller.abort();
  }, [username]);

  const myOwnedSquads = squads.filter((s) => s.isCreatedByMe || s.myPermissionRole === 'Admin');

  async function handleSendInvite(e) {
    e.preventDefault();
    const targetId = selectedSquadId || myOwnedSquads[0]?.id;
    if (!targetId || !developer) return;
    setInviting(true);
    try {
      await inviteDeveloperToSquad(targetId, developer, selectedRole);
      setInviteOpen(false);
    } catch (err) {
      addToast(err.message || 'Failed to send invitation.', 'neutral');
    } finally {
      setInviting(false);
    }
  }

  if (loading) {
    return (
      <AppLayout pageTitle={`@${username}`}>
        <ForgeLoadingPanel
          variant="bubble"
          size="md"
          title="Loading Developer Profile"
          subtitle="Fetching 6-axis skill matrix and portfolio projects..."
        />
      </AppLayout>
    );
  }

  if (!developer) {
    return (
      <AppLayout pageTitle="Profile Unavailable">
        <div className="forge-card rounded-2xl p-8 max-w-lg mx-auto text-center space-y-4">
          <h2 className="text-xl font-light text-[#F5F7F2]">Profile unavailable</h2>
          <p className="text-sm text-[#A1AAA1]">
            {error || `No builder matched username @${username}.`}
          </p>
          <Button variant="primary" size="sm" to="/discovery">
            Back to Discovery
          </Button>
        </div>
      </AppLayout>
    );
  }

  const isConnected = connectedDevIds.includes(developer.id);
  const allTechs = Object.values(developer.technologies || {}).flat();
  const isFemale = developer.gender === 'female';
  const isMale = developer.gender === 'male';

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

        {/* Overview Header Card (DeveloperMatches UI — Pinkish for Female, Lime Forge for Male/Default) */}
        <section className={isFemale ? 'dev-match-outer dev-match-outer--pink' : 'dev-match-outer'}>
          <div className="dev-match-dot" aria-hidden="true" />
          <div className="dev-match-card p-6 sm:p-8">
            <div className="dev-match-ray" aria-hidden="true" />
            <div className="dev-match-line dev-match-topl" aria-hidden="true" />
            <div className="dev-match-line dev-match-leftl" aria-hidden="true" />
            <div className="dev-match-line dev-match-bottoml" aria-hidden="true" />
            <div className="dev-match-line dev-match-rightl" aria-hidden="true" />

            <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="flex flex-col sm:flex-row sm:items-center gap-5">
                <UserAvatar
                  src={developer.avatar}
                  initials={developer.initials}
                  alt={`${developer.fullName} avatar`}
                  className={`w-20 h-20 rounded-2xl border-2 ${
                    isFemale
                      ? 'bg-[#220B17] border-[#F472B6]/55'
                      : 'bg-[#151E17] border-[#C6F45B]/50'
                  }`}
                  textClassName={`text-2xl font-mono font-medium ${
                    isFemale ? 'text-[#F472B6]' : 'text-[#C6F45B]'
                  }`}
                />

                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h2
                      className="text-2xl sm:text-3xl font-light text-[#F5F7F2]"
                      style={{ fontFamily: 'var(--font-display)' }}
                    >
                      {developer.fullName}
                    </h2>
                    {isFemale && (
                      <span
                        title="Female Developer"
                        aria-label="Female Developer"
                        className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-pink-500/20 border border-pink-400/50 text-[#F472B6]"
                      >
                        <FemaleIcon className="w-3.5 h-3.5" />
                      </span>
                    )}
                    {isMale && (
                      <span
                        title="Male Developer"
                        aria-label="Male Developer"
                        className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-[#C6F45B]/12 border border-[#C6F45B]/45 text-[#C6F45B]"
                      >
                        <MaleIcon className="w-3.5 h-3.5" />
                      </span>
                    )}
                    <span className="text-sm font-mono text-[#A1AAA1]">@{developer.username}</span>
                    {developer.availability && (
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs border ${
                          developer.availability === 'Available'
                            ? isFemale
                              ? 'bg-pink-500/15 border-pink-400/45 text-[#F472B6]'
                              : 'bg-[#C6F45B]/12 border-[#C6F45B]/40 text-[#C6F45B]'
                            : 'bg-[#101812] border-white/15 text-[#A1AAA1]'
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            developer.availability === 'Available'
                              ? isFemale
                                ? 'bg-[#F472B6]'
                                : 'bg-[#C6F45B]'
                              : 'bg-[#68736A]'
                          }`}
                        />
                        {developer.availability}
                      </span>
                    )}
                  </div>

                  <p className="text-sm text-[#D1D7D1] max-w-2xl leading-relaxed">
                    {developer.intro || 'No introduction provided yet.'}
                  </p>

                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-[#A1AAA1]">
                    {developer.location && <span>{developer.location}</span>}
                    {developer.location && <span>·</span>}
                    {developer.university && (
                      <>
                        <span>
                          University: <span className="text-[#F5F7F2]">{developer.university}</span>
                        </span>
                        <span>·</span>
                      </>
                    )}
                    <span className={isFemale ? 'text-[#F472B6]' : 'text-[#C6F45B]'}>
                      {developer.primarySpecialization || 'Software Developer'}
                    </span>
                    <span>·</span>
                    <span>Experience: {developer.experienceLevel}</span>
                  </div>
                </div>
              </div>

              {!isOwnProfile && (
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 shrink-0">
                  <Button
                    variant={isConnected ? 'outlineLime' : 'secondary'}
                    size="md"
                    onClick={() => toggleConnection(developer.id, developer.fullName)}
                  >
                    {isConnected ? 'Saved' : 'Save Builder'}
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
          </div>
        </section>

        {/* GitHub Summary if connected */}
        {developer.github?.username && (
          <section className="forge-card rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="text-xs font-mono uppercase tracking-wider text-[#C6F45B]">
                Connected GitHub Profile
              </div>
              <div className="text-base font-medium text-[#F5F7F2] mt-1">
                @{developer.github.username}
              </div>
              {developer.github.bio && (
                <p className="text-xs text-[#A1AAA1] mt-1">{developer.github.bio}</p>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-[#A1AAA1]">
              <span>{developer.github.publicRepos} Public Repos</span>
              <span>{developer.github.followers} Followers</span>
              {developer.github.profileUrl && (
                <a
                  href={developer.github.profileUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-[#C6F45B] hover:underline"
                >
                  Open GitHub →
                </a>
              )}
            </div>
          </section>
        )}

        {/* Matrix + About */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <section className="lg:col-span-7 forge-card rounded-2xl p-6 space-y-5">
            <h3
              className="text-lg font-light text-[#F5F7F2]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              6-Dimensional Skill Matrix
            </h3>

            {developer.skills ? (
              <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                <div className="md:col-span-5 flex justify-center">
                  <SkillRadarChart skills={developer.skills} size={235} />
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
            ) : (
              <p className="text-sm text-[#68736A]">
                This developer has hidden their skill matrix in privacy settings.
              </p>
            )}
          </section>

          <section className="lg:col-span-5 forge-card rounded-2xl p-6 space-y-5">
            <h3
              className="text-lg font-light text-[#F5F7F2]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              About &amp; Stack
            </h3>

            <div className="space-y-3 text-xs">
              <div>
                <span className="text-[#68736A]">Collaboration:</span>{' '}
                <span className="text-[#F5F7F2]">
                  {developer.collaborationPreferences || 'Not specified'}
                </span>
              </div>
              <div>
                <span className="text-[#68736A]">Interests:</span>{' '}
                <span className="text-[#F5F7F2]">
                  {developer.interests?.length ? developer.interests.join(', ') : 'Not specified'}
                </span>
              </div>
            </div>

            <div>
              <div className="text-xs text-[#68736A] mb-2">Technologies</div>
              <div className="flex flex-wrap gap-1.5">
                {allTechs.length > 0 ? (
                  allTechs.map((tech) => (
                    <Badge key={tech} tone="elevated">
                      {tech}
                    </Badge>
                  ))
                ) : (
                  <span className="text-xs text-[#68736A]">No technologies tagged yet.</span>
                )}
              </div>
            </div>
          </section>
        </div>

        {/* Portfolio */}
        {developer.portfolio && (
          <section className="space-y-4">
            <h3
              className="text-xl font-light text-[#F5F7F2]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Portfolio Builds
            </h3>
            {developer.portfolio.length === 0 ? (
              <div className="forge-card rounded-2xl p-6 text-sm text-[#A1AAA1]">
                No public portfolio projects listed yet.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {developer.portfolio.map((project) => (
                  <div key={project.id} className="forge-card rounded-2xl p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="text-base font-medium text-[#F5F7F2]">{project.title}</h4>
                      <Badge tone="lime">{project.status}</Badge>
                    </div>
                    <p className="text-xs sm:text-sm text-[#A1AAA1]">{project.description}</p>
                    <div className="flex flex-wrap gap-1.5">
                      {(project.technologies || []).map((t) => (
                        <Badge key={t} tone="elevated">
                          {t}
                        </Badge>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}
      </div>

      {/* Invite Modal */}
      <Modal
        open={inviteOpen}
        onClose={() => setInviteOpen(false)}
        title={`Invite ${developer.fullName} to Squad`}
      >
        <form onSubmit={handleSendInvite} className="space-y-4">
          <div>
            <label htmlFor="invite-squad" className="block text-xs text-[#A1AAA1] mb-1.5">
              Select Squad
            </label>
            <select
              id="invite-squad"
              value={selectedSquadId}
              onChange={(e) => setSelectedSquadId(e.target.value)}
              className="w-full rounded-xl bg-[#0B100D] border border-white/10 px-3 py-2 text-sm text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none"
            >
              {myOwnedSquads.map((sq) => (
                <option key={sq.id} value={sq.id}>
                  {sq.name} ({sq.projectTitle})
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="invite-role" className="block text-xs text-[#A1AAA1] mb-1.5">
              Role in Squad
            </label>
            <input
              id="invite-role"
              type="text"
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value)}
              className="w-full rounded-xl bg-[#0B100D] border border-white/10 px-3 py-2 text-sm text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" size="sm" onClick={() => setInviteOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" disabled={inviting}>
              {inviting ? 'Sending...' : 'Send Invitation'}
            </Button>
          </div>
        </form>
      </Modal>
    </AppLayout>
  );
}
