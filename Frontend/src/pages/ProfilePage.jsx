import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { AppLayout } from '../layouts/AppLayout';
import { useGuildForge, calculateProfileCompletion } from '../context/GuildForgeContext';
import { SKILL_DIMENSION_META, getProficiencyLabel } from '../data/skillDimensions';
import { SkillRadarChart } from '../components/skills/SkillRadarChart';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { Modal } from '../components/common/Modal';
import { UserAvatar } from '../components/common/UserAvatar';
import { UniversitySelector } from '../components/common/UniversitySelector';
import { GenderSelect } from '../components/common/GenderSelect';
import { BubbleLoader, OrbitSpinner } from '../components/common/Loaders';
import {
  ArrowRightIcon,
  EyeIcon,
  LogoutIcon,
  PencilIcon,
  ShareIcon,
} from '../components/common/Icons';
import { authService } from '../services/auth.service';
import { githubService } from '../services/github.service';
import { processAvatarFile } from '../utils/imageUpload';
import '../components/dashboard/DeveloperMatches.css';

const AVAILABILITY_OPTIONS = [
  'Available',
  'Evenings & Weekends',
  'Open to Hackathons',
  'Busy',
  'Not Available',
];

const EMPTY_PROJECT_FORM = {
  title: '',
  category: 'Web Development',
  status: 'Completed',
  description: '',
  technologiesText: '',
  githubUrl: '',
  liveUrl: '',
};

export function ProfilePage() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const {
    userProfile,
    authorization,
    updateUserProfile,
    updateAvailability,
    addPortfolioProject,
    updatePortfolioProject,
    deletePortfolioProject,
    syncGitHubProfile,
    disconnectGitHubAccount,
    logoutUser,
    logoutAllDevices,
    addToast,
  } = useGuildForge();

  const [editOpen, setEditOpen] = useState(false);
  const [form, setForm] = useState(userProfile);
  const [interestsText, setInterestsText] = useState('');
  const [categoriesText, setCategoriesText] = useState('');
  const [errors, setErrors] = useState({});
  const [savingProfile, setSavingProfile] = useState(false);

  const [projectModalOpen, setProjectModalOpen] = useState(false);
  const [editingProjectId, setEditingProjectId] = useState(null);
  const [projectForm, setProjectForm] = useState(EMPTY_PROJECT_FORM);
  const [projectError, setProjectError] = useState('');
  const [savingProject, setSavingProject] = useState(false);
  const [confirmDeleteProject, setConfirmDeleteProject] = useState(null);

  const [repos, setRepos] = useState([]);
  const [reposLoading, setReposLoading] = useState(false);
  const [reposError, setReposError] = useState('');
  const [syncingGitHub, setSyncingGitHub] = useState(false);
  const [authSessions, setAuthSessions] = useState([]);
  const [sessionsLoading, setSessionsLoading] = useState(false);
  const [revokingAll, setRevokingAll] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [oauthNotice, setOauthNotice] = useState('');

  const fileInputRef = useRef(null);

  useEffect(() => {
    const githubStatus = searchParams.get('github');
    const oauthError = searchParams.get('oauthError');
    if (githubStatus === 'connected') {
      addToast('GitHub account linked successfully.');
      searchParams.delete('github');
      setSearchParams(searchParams, { replace: true });
    } else if (oauthError) {
      setOauthNotice(oauthError);
      searchParams.delete('oauthError');
      setSearchParams(searchParams, { replace: true });
    }
  }, [searchParams, setSearchParams, addToast]);

  useEffect(() => {
    if (!userProfile.github?.username) {
      setRepos([]);
      return;
    }

    let active = true;
    async function loadRepos() {
      setReposLoading(true);
      setReposError('');
      try {
        const res = await githubService.getRepositories({ limit: 8 });
        if (active) {
          setRepos(res.data?.repositories || []);
        }
      } catch (err) {
        if (active) {
          setReposError(err.message || 'Unable to load GitHub repositories.');
        }
      } finally {
        if (active) setReposLoading(false);
      }
    }

    loadRepos();
    return () => {
      active = false;
    };
  }, [userProfile.github?.username, userProfile.github?.lastSyncedAt]);

  useEffect(() => {
    let active = true;
    async function loadAuthSessions() {
      setSessionsLoading(true);
      try {
        const res = await authService.getSessions();
        if (active) {
          setAuthSessions(res.data?.sessions || []);
        }
      } catch {
        if (active) setAuthSessions([]);
      } finally {
        if (active) setSessionsLoading(false);
      }
    }
    loadAuthSessions();
    return () => {
      active = false;
    };
  }, [authorization?.sessionId]);

  const completion = calculateProfileCompletion(userProfile);
  const portfolioProjects = userProfile.portfolio || [];

  function openEditModal() {
    setForm(userProfile);
    setInterestsText((userProfile.interests || []).join(', '));
    setCategoriesText((userProfile.preferredCategories || []).join(', '));
    setErrors({});
    setEditOpen(true);
  }

  function handleShare() {
    const url = `${window.location.origin}/profile/${userProfile.username}`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(url).catch(() => {});
    }
    addToast(`Profile link copied: /profile/${userProfile.username}`);
  }

  async function handleSaveProfile(e) {
    e.preventDefault();
    const nextErrors = {};
    if (!form.fullName?.trim()) nextErrors.fullName = 'Full name is required.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSavingProfile(true);
    try {
      await updateUserProfile({
        ...form,
        interests: interestsText
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
        preferredCategories: categoriesText
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
      });
      setEditOpen(false);
    } catch (err) {
      setErrors({ submit: err.message || 'Failed to update profile.' });
    } finally {
      setSavingProfile(false);
    }
  }

  async function handleAvatarUpload(e) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      setErrors((prev) => ({ ...prev, avatar: undefined }));
      const dataUrl = await processAvatarFile(file);
      setForm((prev) => ({ ...prev, avatar: dataUrl }));
    } catch (err) {
      setErrors((prev) => ({ ...prev, avatar: err.message || 'Unable to process image.' }));
    }
  }

  function openAddProjectModal() {
    setEditingProjectId(null);
    setProjectForm(EMPTY_PROJECT_FORM);
    setProjectError('');
    setProjectModalOpen(true);
  }

  function openEditProjectModal(project) {
    setEditingProjectId(project.id);
    setProjectForm({
      title: project.title || '',
      category: project.category || 'Web Development',
      status: project.status || 'Completed',
      description: project.description || '',
      technologiesText: (project.technologies || []).join(', '),
      githubUrl: project.githubUrl || '',
      liveUrl: project.liveUrl || '',
    });
    setProjectError('');
    setProjectModalOpen(true);
  }

  async function handleSaveProject(e) {
    e.preventDefault();
    if (!projectForm.title.trim()) {
      setProjectError('Project title is required.');
      return;
    }

    setSavingProject(true);
    setProjectError('');
    const payload = {
      title: projectForm.title.trim(),
      category: projectForm.category.trim(),
      status: projectForm.status,
      description: projectForm.description.trim(),
      technologies: projectForm.technologiesText
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      githubUrl: projectForm.githubUrl.trim(),
      liveUrl: projectForm.liveUrl.trim(),
    };

    try {
      if (editingProjectId) {
        await updatePortfolioProject(editingProjectId, payload);
      } else {
        await addPortfolioProject(payload);
      }
      setProjectModalOpen(false);
    } catch (err) {
      setProjectError(err.message || 'Failed to save portfolio project.');
    } finally {
      setSavingProject(false);
    }
  }

  async function handleConfirmDeleteProject() {
    if (!confirmDeleteProject) return;
    try {
      await deletePortfolioProject(confirmDeleteProject.id);
      setConfirmDeleteProject(null);
    } catch (err) {
      addToast(err.message || 'Failed to delete project.', 'neutral');
    }
  }

  async function handleSyncGitHub() {
    setSyncingGitHub(true);
    try {
      await syncGitHubProfile(false);
    } catch (err) {
      addToast(err.message || 'Failed to sync GitHub profile.', 'neutral');
    } finally {
      setSyncingGitHub(false);
    }
  }

  async function handleDisconnectGitHub() {
    try {
      await disconnectGitHubAccount();
      setRepos([]);
    } catch (err) {
      addToast(err.message || 'Unable to disconnect GitHub.', 'neutral');
    }
  }

  async function handleLogout() {
    setLoggingOut(true);
    try {
      await logoutUser();
      navigate('/login', { replace: true });
    } finally {
      setLoggingOut(false);
    }
  }

  async function handleLogoutAllDevices() {
    setRevokingAll(true);
    try {
      await logoutAllDevices();
      navigate('/login', { replace: true });
    } finally {
      setRevokingAll(false);
    }
  }

  async function handleRevokeSession(sessionId, isCurrent) {
    try {
      await authService.revokeSession(sessionId);
      if (isCurrent) {
        await logoutUser();
        navigate('/login', { replace: true });
        return;
      }
      setAuthSessions((prev) => prev.filter((s) => s.sessionId !== sessionId));
      addToast('Authorization revoked.', 'neutral');
    } catch (err) {
      addToast(err.message || 'Unable to revoke authorization.', 'neutral');
    }
  }

  return (
    <AppLayout pageTitle="Developer Profile">
      <div className="space-y-7">
        {oauthNotice && (
          <div
            role="alert"
            className="rounded-2xl bg-red-500/10 border border-red-500/30 px-4 py-3 flex items-center justify-between text-xs text-red-300"
          >
            <span>{oauthNotice}</span>
            <button
              type="button"
              onClick={() => setOauthNotice('')}
              className="text-red-200 hover:underline cursor-pointer"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* A. Profile Header */}
        <section className="dev-match-outer">
          <div className="dev-match-dot" aria-hidden="true" />
          <div className="dev-match-card p-6 sm:p-8">
            <div className="dev-match-ray" aria-hidden="true" />
            <div className="dev-match-line dev-match-topl" aria-hidden="true" />
            <div className="dev-match-line dev-match-leftl" aria-hidden="true" />
            <div className="dev-match-line dev-match-bottoml" aria-hidden="true" />
            <div className="dev-match-line dev-match-rightl" aria-hidden="true" />

            <div className="relative z-10">
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
                <div className="flex flex-col sm:flex-row sm:items-center gap-5">
                  <UserAvatar
                    src={userProfile.avatar}
                    initials={userProfile.initials}
                    alt={`${userProfile.fullName} avatar`}
                    className="w-20 h-20 rounded-2xl bg-[#151E17] border-2 border-[#C6F45B]/50"
                    textClassName="text-2xl font-mono font-medium text-[#C6F45B]"
                  />

                  <div className="space-y-2">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <h2
                        className="text-2xl sm:text-3xl font-light text-[#F5F7F2]"
                        style={{ fontFamily: 'var(--font-display)' }}
                      >
                        {userProfile.fullName}
                      </h2>
                      <span className="text-sm font-mono text-[#68736A]">
                        @{userProfile.username}
                      </span>
                      <select
                        value={userProfile.availability || 'Available'}
                        onChange={(e) => updateAvailability(e.target.value)}
                        aria-label="Update availability"
                        className="rounded-full bg-[#151E17] border border-[#C6F45B]/40 px-3 py-1 text-xs text-[#C6F45B] focus:outline-none cursor-pointer"
                      >
                        {AVAILABILITY_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt}
                          </option>
                        ))}
                      </select>
                    </div>

                    <p className="text-sm text-[#A1AAA1] max-w-2xl leading-relaxed">
                      {userProfile.intro || 'Add a short introduction so squads know what you build.'}
                    </p>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-[#68736A] pt-1">
                      <span>{userProfile.location || 'Location not set'}</span>
                      <span className="hidden sm:inline">·</span>
                      <span>
                        University:{' '}
                        <span className="text-[#F5F7F2]">
                          {userProfile.university || 'Not linked'}
                        </span>
                      </span>
                      <span className="hidden sm:inline">·</span>
                      <span>
                        Gender:{' '}
                        <span className="text-[#F5F7F2] capitalize">
                          {userProfile.gender === 'others'
                            ? 'Other'
                            : userProfile.gender || 'Other'}
                        </span>
                      </span>
                      <span className="hidden sm:inline">·</span>
                      <span>Experience: {userProfile.experienceLevel}</span>
                      <span className="hidden sm:inline">·</span>
                      <span className="text-[#C6F45B] font-mono">
                        Profile Completion: {completion}%
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 w-full lg:w-auto shrink-0">
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={openEditModal}
                    title="Edit Profile"
                    aria-label="Edit Profile"
                    className="!px-2.5 w-9 h-9"
                  >
                    <PencilIcon className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={handleShare}
                    title="Share Profile"
                    aria-label="Share Profile"
                    className="!px-2.5 w-9 h-9"
                  >
                    <ShareIcon className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="outlineLime"
                    size="sm"
                    to={`/profile/${userProfile.username}`}
                    title="View Public Profile"
                    aria-label="View Public Profile"
                    className="!px-2.5 w-9 h-9"
                  >
                    <EyeIcon open className="w-4 h-4" />
                  </Button>
                  <button
                    type="button"
                    onClick={handleLogout}
                    disabled={loggingOut}
                    className="inline-flex items-center justify-center gap-2 rounded-full px-4 py-2 text-xs font-medium bg-red-500/12 border border-red-500/35 text-red-300 hover:bg-red-500/20 hover:border-red-400/50 transition-colors cursor-pointer disabled:opacity-60"
                  >
                    {loggingOut ? (
                      <>
                        <OrbitSpinner size="xs" tone="lime" />
                        <span>Logging Out...</span>
                      </>
                    ) : (
                      <>
                        <LogoutIcon className="w-3.5 h-3.5" />
                        <span>Log Out</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Primary Specialization & Tech Stack */}
              <div className="mt-5 pt-5 border-t border-white/10 grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
                <div className="md:col-span-4 space-y-1.5">
                  <div className="text-[11px] uppercase tracking-wider font-mono text-[#68736A]">
                    Primary Specialization
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center px-3 py-1 rounded-xl bg-[#C6F45B]/12 border border-[#C6F45B]/35 text-xs font-medium text-[#C6F45B]">
                      {userProfile.primarySpecialization || 'Not set'}
                    </span>
                    {userProfile.secondarySpecialization && (
                      <span className="inline-flex items-center px-2.5 py-1 rounded-xl bg-[#0B100D] border border-white/10 text-xs text-[#A1AAA1]">
                        {userProfile.secondarySpecialization}
                      </span>
                    )}
                  </div>
                </div>

                <div className="md:col-span-8 space-y-1.5">
                  <div className="text-[11px] uppercase tracking-wider font-mono text-[#68736A]">
                    Tech Stack
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {(() => {
                      const allTechs = [
                        ...new Set(
                          Object.values(userProfile.technologies || {})
                            .flat()
                            .filter(Boolean)
                        ),
                      ];
                      if (allTechs.length === 0) {
                        return (
                          <span className="text-xs text-[#68736A]">
                            No tech stack tagged yet — add technologies in your Skill Matrix.
                          </span>
                        );
                      }
                      return allTechs.map((tech) => (
                        <Badge key={tech} tone="elevated">
                          {tech}
                        </Badge>
                      ));
                    })()}
                  </div>
                </div>
              </div>

              {/* Profile Completion Bar */}
              <div className="mt-5 pt-5 border-t border-white/10">
                <div className="flex items-center justify-between text-xs mb-2">
                  <span className="text-[#A1AAA1]">Profile Readiness</span>
                  <span className="dev-match-score font-mono font-semibold">{completion}%</span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#C6F45B] transition-all duration-300"
                    style={{ width: `${completion}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* B. 6-Dimensional Skill Overview */}
        <section className="skill-matrix-prism-card p-5 sm:p-6 space-y-5 overflow-hidden">
          <div className="absolute inset-0 bg-[#050907]/45 pointer-events-none" aria-hidden="true" />

          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3
                className="text-lg font-medium text-[#F5F7F2] drop-shadow-xs"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Six-Dimensional Skill Matrix
              </h3>
              <p className="text-xs text-[#DCE6DC] mt-0.5">
                Proficiency scores across core GuildForge dimensions
              </p>
            </div>
            <Button
              variant="outlineLime"
              size="sm"
              to="/profile/skills"
              className="w-full sm:w-auto bg-[#050907]/75 backdrop-blur-xs"
            >
              <span>Edit Skill Matrix</span>
              <ArrowRightIcon className="w-3.5 h-3.5" />
            </Button>
          </div>

          <div className="relative z-10 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
            <div className="md:col-span-5 lg:col-span-4 flex justify-center rounded-2xl bg-[#050907]/40 border border-white/10 p-3">
              <SkillRadarChart skills={userProfile.skills} size={250} labelColor="#E5EDE5" />
            </div>

            <div className="md:col-span-7 lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-3">
              {SKILL_DIMENSION_META.map((dim) => {
                const score = userProfile.skills?.[dim.key] ?? 0;
                const techs = userProfile.technologies?.[dim.key] || [];
                return (
                  <div key={dim.key} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-semibold text-[#F5F7F2]">{dim.label}</span>
                      <span className="font-mono px-2 py-0.5 rounded-md bg-[#050907]/60 border border-[#C6F45B]/25 text-[#C6F45B]">
                        {score}/10 · {getProficiencyLabel(score)}
                      </span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-[#050907]/65 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#C6F45B] shadow-[0_0_10px_rgba(198,244,91,0.5)] transition-all duration-300"
                        style={{ width: `${score * 10}%` }}
                      />
                    </div>
                    {techs.length > 0 && (
                      <div className="text-[11px] text-[#DCE6DC]/90 truncate">
                        {techs.join(' · ')}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* GitHub Account & Public Repositories */}
        <section className="forge-card rounded-2xl p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3
                className="text-xl font-light text-[#F5F7F2]"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                GitHub Integration &amp; Repositories
              </h3>
              <p className="text-xs text-[#A1AAA1] mt-0.5">
                Link your GitHub account to display verified public profile stats and repositories.
              </p>
            </div>

            {userProfile.github?.username ? (
              <div className="flex flex-wrap items-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={handleSyncGitHub}
                  disabled={syncingGitHub}
                >
                  {syncingGitHub ? (
                    <span className="inline-flex items-center gap-2">
                      <OrbitSpinner size="xs" tone="lime" />
                      <span>Syncing...</span>
                    </span>
                  ) : (
                    'Sync GitHub'
                  )}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleDisconnectGitHub}
                  className="text-red-300 hover:text-red-200 hover:bg-red-500/10"
                >
                  Disconnect
                </Button>
              </div>
            ) : (
              <Button
                variant="primary"
                size="sm"
                onClick={() => {
                  window.location.href = authService.getGitHubAuthUrl({
                    mode: 'connect',
                    redirect: '/profile',
                  });
                }}
              >
                Connect GitHub
              </Button>
            )}
          </div>

          {userProfile.github?.username ? (
            <div className="space-y-4">
              <div className="rounded-xl bg-[#0B100D] border border-white/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3.5">
                  <UserAvatar
                    src={userProfile.github.avatarUrl}
                    initials={userProfile.initials}
                    alt={`${userProfile.github.username} GitHub avatar`}
                    className="w-12 h-12 rounded-xl bg-[#151E17] border border-[#C6F45B]/35"
                  />
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium text-[#F5F7F2]">
                        @{userProfile.github.username}
                      </span>
                      <Badge tone="lime">Connected</Badge>
                    </div>
                    {userProfile.github.bio && (
                      <p className="text-xs text-[#A1AAA1] mt-0.5">{userProfile.github.bio}</p>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-[#A1AAA1]">
                  <span>{userProfile.github.publicRepos} Repos</span>
                  <span>{userProfile.github.followers} Followers</span>
                  <span>{userProfile.github.following} Following</span>
                  {userProfile.github.profileUrl && (
                    <a
                      href={userProfile.github.profileUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[#C6F45B] hover:underline"
                    >
                      GitHub Profile →
                    </a>
                  )}
                </div>
              </div>

              {reposError && (
                <div className="rounded-xl bg-red-500/10 border border-red-500/25 px-4 py-2.5 text-xs text-red-300">
                  {reposError}
                </div>
              )}

              {reposLoading ? (
                <div className="rounded-xl bg-[#0B100D] border border-white/10 p-6 flex flex-col items-center justify-center gap-3">
                  <BubbleLoader size="sm" />
                  <span className="text-xs text-[#A1AAA1]">Loading public repositories...</span>
                </div>
              ) : repos.length === 0 ? (
                <div className="text-xs text-[#68736A]">No public repositories found.</div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3.5">
                  {repos.map((repo) => (
                    <a
                      key={repo.id}
                      href={repo.url}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-xl bg-[#0B100D] border border-white/10 hover:border-[#C6F45B]/40 p-4 flex flex-col justify-between gap-3 transition-colors"
                    >
                      <div className="space-y-1.5">
                        <div className="text-sm font-medium text-[#F5F7F2] truncate">{repo.name}</div>
                        <p className="text-xs text-[#A1AAA1] line-clamp-2">
                          {repo.description || 'No description provided.'}
                        </p>
                      </div>
                      <div className="flex items-center justify-between text-[11px] font-mono text-[#68736A]">
                        <span className="text-[#C6F45B]">{repo.language || 'Code'}</span>
                        <span>
                          ★ {repo.stars} · ⑂ {repo.forks}
                        </span>
                      </div>
                    </a>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="rounded-xl bg-[#0B100D] border border-white/10 p-5 text-xs text-[#A1AAA1]">
              Connect your GitHub account using OAuth (`read:user`, `user:email`) to sync your
              public GitHub profile and showcase public repositories here.
            </div>
          )}
        </section>

        {/* Authorization & Access Control */}
        <section className="forge-card rounded-2xl p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h3
                  className="text-lg font-light text-[#F5F7F2]"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  Authorization &amp; Access Control
                </h3>
                <Badge tone="lime" className="uppercase font-mono">
                  {authorization?.role || userProfile.role || 'user'}
                </Badge>
                <Badge tone="neutral">
                  {(authorization?.permissions || []).length} Permissions
                </Badge>
              </div>
              <p className="text-xs text-[#A1AAA1] mt-1">
                Manage your active signed-in devices and access permissions.
              </p>
            </div>

            <button
              type="button"
              onClick={handleLogoutAllDevices}
              disabled={revokingAll}
              className="inline-flex items-center justify-center gap-2 rounded-xl px-3.5 py-2 text-xs font-medium bg-red-500/12 border border-red-500/35 text-red-300 hover:bg-red-500/20 transition-colors cursor-pointer disabled:opacity-60 shrink-0"
            >
              {revokingAll ? (
                <>
                  <OrbitSpinner size="xs" tone="lime" />
                  <span>Revoking All...</span>
                </>
              ) : (
                <>
                  <LogoutIcon className="w-3.5 h-3.5" />
                  <span>Log Out All Devices</span>
                </>
              )}
            </button>
          </div>

          {sessionsLoading ? (
            <div className="rounded-xl bg-[#0B100D] border border-white/10 p-5 flex items-center justify-center gap-3">
              <BubbleLoader size="sm" />
              <span className="text-xs text-[#A1AAA1]">Loading active authorizations...</span>
            </div>
          ) : authSessions.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {authSessions.map((item) => (
                <div
                  key={item.sessionId}
                  className={`rounded-xl border p-3.5 flex items-center justify-between gap-3 text-xs ${
                    item.isCurrent
                      ? 'bg-[#151E17] border-[#C6F45B]/35'
                      : 'bg-[#0B100D] border-white/10'
                  }`}
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[#F5F7F2] font-medium capitalize">
                        {item.authMethod} Login
                      </span>
                      {item.isCurrent && <Badge tone="lime">Current</Badge>}
                    </div>
                    <div className="text-[11px] text-[#68736A] truncate" title={item.userAgent}>
                      {item.userAgent || 'Web Client'}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleRevokeSession(item.sessionId, item.isCurrent)}
                    className="px-2.5 py-1.5 rounded-lg border border-red-500/30 text-red-300 hover:bg-red-500/15 transition-colors cursor-pointer shrink-0"
                  >
                    Revoke
                  </button>
                </div>
              ))}
            </div>
          ) : null}
        </section>

        {/* D. Projects & Portfolio */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3
                className="text-xl font-light text-[#F5F7F2]"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Projects &amp; Portfolio
              </h3>
              <p className="text-xs text-[#A1AAA1] mt-0.5">
                Manage builds stored in your MongoDB developer profile
              </p>
            </div>
            <div className="flex items-center gap-2.5">
              <Badge tone="neutral">{portfolioProjects.length} Projects</Badge>
              <Button variant="primary" size="sm" onClick={openAddProjectModal}>
                + Add Project
              </Button>
            </div>
          </div>

          {portfolioProjects.length === 0 ? (
            <div className="forge-card rounded-2xl p-8 text-center space-y-3">
              <p className="text-sm text-[#A1AAA1]">No portfolio projects added yet.</p>
              <Button variant="outlineLime" size="sm" onClick={openAddProjectModal}>
                Add Your First Project
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {portfolioProjects.map((project) => (
                <div
                  key={project.id}
                  className="squad-radial-card rounded-2xl p-5 sm:p-6 space-y-4 min-w-0"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h4 className="text-base font-medium text-[#F5F7F2] truncate">
                        {project.title}
                      </h4>
                      <span className="text-xs text-[#68736A]">
                        {project.category || 'Project'}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <Badge tone="lime">{project.status}</Badge>
                      <button
                        type="button"
                        onClick={() => openEditProjectModal(project)}
                        className="text-xs text-[#A1AAA1] hover:text-[#C6F45B] cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteProject(project)}
                        className="text-xs text-red-400 hover:text-red-300 cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
                  </div>

                  <p className="text-sm text-[#A1AAA1] leading-relaxed">{project.description}</p>

                  <div className="flex flex-wrap gap-1.5">
                    {(project.technologies || []).map((tech) => (
                      <Badge key={tech} tone="elevated">
                        {tech}
                      </Badge>
                    ))}
                  </div>

                  {(project.githubUrl || project.liveUrl) && (
                    <div className="pt-3 border-t border-white/10 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                      {project.githubUrl && (
                        <a
                          href={project.githubUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#C6F45B] text-[#050907] font-medium px-3.5 py-2 text-xs hover:bg-[#d3f87b] transition-colors"
                        >
                          <span>Source Code</span>
                        </a>
                      )}
                      {project.liveUrl && (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#C6F45B] text-[#050907] font-medium px-3.5 py-2 text-xs hover:bg-[#d3f87b] transition-colors"
                        >
                          <span>Live Link</span>
                        </a>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Edit Profile Modal */}
      <Modal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title="Edit Developer Profile"
        subtitle="Changes are persisted to MongoDB."
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleSaveProfile} className="space-y-4">
          {errors.submit && <p className="text-xs text-red-400">{errors.submit}</p>}

          <div className="rounded-xl bg-[#0B100D] border border-white/10 p-4 space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <UserAvatar
                  src={form.avatar}
                  initials={userProfile.initials}
                  alt="Avatar preview"
                  className="w-16 h-16 rounded-2xl bg-[#151E17] border-2 border-[#C6F45B]/45"
                  textClassName="text-lg font-mono font-medium text-[#C6F45B]"
                />
                <div>
                  <div className="text-xs font-medium text-[#F5F7F2]">Profile Avatar</div>
                  <div className="text-[11px] text-[#68736A] mt-0.5">
                    PNG, JPG, WEBP, or SVG (max 5MB)
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarUpload}
                  className="hidden"
                  aria-label="Upload profile avatar"
                />
                <Button
                  type="button"
                  variant="outlineLime"
                  size="sm"
                  onClick={() => fileInputRef.current?.click()}
                >
                  Upload Avatar
                </Button>
                {form.avatar && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => setForm((prev) => ({ ...prev, avatar: '' }))}
                  >
                    Use Initials
                  </Button>
                )}
              </div>
            </div>
            {errors.avatar && <p className="text-xs text-red-400">{errors.avatar}</p>}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="edit-name" className="block text-xs text-[#A1AAA1] mb-1.5">
                Full Name
              </label>
              <input
                id="edit-name"
                type="text"
                value={form.fullName || ''}
                onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                className="w-full rounded-xl bg-[#0B100D] border border-white/10 px-3 py-2 text-sm text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none"
              />
              {errors.fullName && <p className="text-xs text-red-400 mt-1">{errors.fullName}</p>}
            </div>

            <div>
              <label htmlFor="edit-location" className="block text-xs text-[#A1AAA1] mb-1.5">
                Location
              </label>
              <input
                id="edit-location"
                type="text"
                value={form.location || ''}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                className="w-full rounded-xl bg-[#0B100D] border border-white/10 px-3 py-2 text-sm text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <UniversitySelector
              id="edit-university"
              label="University"
              universityId={form.universityId || ''}
              universityName={form.university || ''}
              onChange={({ universityId, university }) =>
                setForm((prev) => ({ ...prev, universityId, university }))
              }
              placeholder="Search or enter your university"
            />

            <GenderSelect
              id="edit-gender"
              label="Gender"
              value={form.gender || 'others'}
              onChange={(val) => setForm({ ...form, gender: val })}
              buttonClassName="w-full rounded-xl bg-[#0B100D] border border-white/10 px-3 py-2 text-sm text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none transition-colors"
            />
          </div>

          <div>
            <label htmlFor="edit-intro" className="block text-xs text-[#A1AAA1] mb-1.5">
              Bio / Short Introduction
            </label>
            <textarea
              id="edit-intro"
              rows={3}
              value={form.intro || ''}
              onChange={(e) => setForm({ ...form, intro: e.target.value, bio: e.target.value })}
              className="w-full rounded-xl bg-[#0B100D] border border-white/10 px-3 py-2 text-sm text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none resize-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="edit-spec" className="block text-xs text-[#A1AAA1] mb-1.5">
                Primary Specialization
              </label>
              <input
                id="edit-spec"
                type="text"
                value={form.primarySpecialization || ''}
                onChange={(e) => setForm({ ...form, primarySpecialization: e.target.value })}
                className="w-full rounded-xl bg-[#0B100D] border border-white/10 px-3 py-2 text-sm text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="edit-sec-spec" className="block text-xs text-[#A1AAA1] mb-1.5">
                Secondary Specialization
              </label>
              <input
                id="edit-sec-spec"
                type="text"
                value={form.secondarySpecialization || ''}
                onChange={(e) => setForm({ ...form, secondarySpecialization: e.target.value })}
                className="w-full rounded-xl bg-[#0B100D] border border-white/10 px-3 py-2 text-sm text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="edit-exp" className="block text-xs text-[#A1AAA1] mb-1.5">
                Experience Level
              </label>
              <select
                id="edit-exp"
                value={form.experienceLevel || 'Intermediate'}
                onChange={(e) => setForm({ ...form, experienceLevel: e.target.value })}
                className="w-full rounded-xl bg-[#0B100D] border border-white/10 px-3 py-2 text-sm text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none"
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
                <option value="Expert">Expert</option>
              </select>
            </div>

            <div>
              <label htmlFor="edit-collab" className="block text-xs text-[#A1AAA1] mb-1.5">
                Collaboration Preferences
              </label>
              <input
                id="edit-collab"
                type="text"
                value={form.collaborationPreferences || ''}
                onChange={(e) => setForm({ ...form, collaborationPreferences: e.target.value })}
                placeholder="e.g. Remote · Async"
                className="w-full rounded-xl bg-[#0B100D] border border-white/10 px-3 py-2 text-sm text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="edit-interests" className="block text-xs text-[#A1AAA1] mb-1.5">
                Technical Interests (comma-separated)
              </label>
              <input
                id="edit-interests"
                type="text"
                value={interestsText}
                onChange={(e) => setInterestsText(e.target.value)}
                className="w-full rounded-xl bg-[#0B100D] border border-white/10 px-3 py-2 text-sm text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="edit-cats" className="block text-xs text-[#A1AAA1] mb-1.5">
                Preferred Categories (comma-separated)
              </label>
              <input
                id="edit-cats"
                type="text"
                value={categoriesText}
                onChange={(e) => setCategoriesText(e.target.value)}
                className="w-full rounded-xl bg-[#0B100D] border border-white/10 px-3 py-2 text-sm text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none"
              />
            </div>
          </div>

          {/* Profile Visibility */}
          <div className="rounded-xl bg-[#0B100D] border border-white/10 p-3.5 space-y-2">
            <div className="text-xs font-medium text-[#F5F7F2]">Profile Visibility</div>
            <div className="grid grid-cols-2 gap-2.5 text-xs text-[#A1AAA1]">
              {[
                { key: 'isPublic', label: 'Public Profile' },
                { key: 'showSkills', label: 'Show Skill Matrix' },
                { key: 'showPortfolio', label: 'Show Portfolio' },
                { key: 'showAvailability', label: 'Show Availability' },
              ].map((item) => (
                <label key={item.key} className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.profileVisibility?.[item.key] ?? true}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        profileVisibility: {
                          ...prev.profileVisibility,
                          [item.key]: e.target.checked,
                        },
                      }))
                    }
                    className="w-4 h-4 accent-[#C6F45B]"
                  />
                  <span>{item.label}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="pt-3 flex justify-end gap-2.5 border-t border-white/10">
            <Button variant="ghost" size="sm" onClick={() => setEditOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" disabled={savingProfile}>
              {savingProfile ? (
                <span className="inline-flex items-center gap-2">
                  <OrbitSpinner size="xs" tone="dark" />
                  <span>Saving...</span>
                </span>
              ) : (
                'Save Changes'
              )}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Portfolio Project Modal */}
      <Modal
        open={projectModalOpen}
        onClose={() => setProjectModalOpen(false)}
        title={editingProjectId ? 'Edit Portfolio Project' : 'Add Portfolio Project'}
      >
        <form onSubmit={handleSaveProject} className="space-y-4">
          {projectError && <p className="text-xs text-red-400">{projectError}</p>}

          <div>
            <label htmlFor="proj-title" className="block text-xs text-[#A1AAA1] mb-1.5">
              Project Title
            </label>
            <input
              id="proj-title"
              type="text"
              value={projectForm.title}
              onChange={(e) => setProjectForm((prev) => ({ ...prev, title: e.target.value }))}
              className="w-full rounded-xl bg-[#0B100D] border border-white/10 px-3 py-2 text-sm text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="proj-cat" className="block text-xs text-[#A1AAA1] mb-1.5">
                Category
              </label>
              <input
                id="proj-cat"
                type="text"
                value={projectForm.category}
                onChange={(e) => setProjectForm((prev) => ({ ...prev, category: e.target.value }))}
                className="w-full rounded-xl bg-[#0B100D] border border-white/10 px-3 py-2 text-sm text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="proj-status" className="block text-xs text-[#A1AAA1] mb-1.5">
                Status
              </label>
              <select
                id="proj-status"
                value={projectForm.status}
                onChange={(e) => setProjectForm((prev) => ({ ...prev, status: e.target.value }))}
                className="w-full rounded-xl bg-[#0B100D] border border-white/10 px-3 py-2 text-sm text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none"
              >
                <option value="Idea">Idea</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
                <option value="Archived">Archived</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="proj-desc" className="block text-xs text-[#A1AAA1] mb-1.5">
              Description
            </label>
            <textarea
              id="proj-desc"
              rows={3}
              value={projectForm.description}
              onChange={(e) => setProjectForm((prev) => ({ ...prev, description: e.target.value }))}
              className="w-full rounded-xl bg-[#0B100D] border border-white/10 px-3 py-2 text-sm text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none resize-none"
            />
          </div>

          <div>
            <label htmlFor="proj-tech" className="block text-xs text-[#A1AAA1] mb-1.5">
              Technologies (comma-separated)
            </label>
            <input
              id="proj-tech"
              type="text"
              value={projectForm.technologiesText}
              onChange={(e) =>
                setProjectForm((prev) => ({ ...prev, technologiesText: e.target.value }))
              }
              placeholder="React, Node.js, MongoDB"
              className="w-full rounded-xl bg-[#0B100D] border border-white/10 px-3 py-2 text-sm text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="proj-gh" className="block text-xs text-[#A1AAA1] mb-1.5">
                GitHub URL
              </label>
              <input
                id="proj-gh"
                type="url"
                value={projectForm.githubUrl}
                onChange={(e) => setProjectForm((prev) => ({ ...prev, githubUrl: e.target.value }))}
                placeholder="https://github.com/..."
                className="w-full rounded-xl bg-[#0B100D] border border-white/10 px-3 py-2 text-sm text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none"
              />
            </div>
            <div>
              <label htmlFor="proj-live" className="block text-xs text-[#A1AAA1] mb-1.5">
                Live Demo URL
              </label>
              <input
                id="proj-live"
                type="url"
                value={projectForm.liveUrl}
                onChange={(e) => setProjectForm((prev) => ({ ...prev, liveUrl: e.target.value }))}
                placeholder="https://..."
                className="w-full rounded-xl bg-[#0B100D] border border-white/10 px-3 py-2 text-sm text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" size="sm" onClick={() => setProjectModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" disabled={savingProject}>
              {savingProject ? (
                <span className="inline-flex items-center gap-2">
                  <OrbitSpinner size="xs" tone="dark" />
                  <span>Saving...</span>
                </span>
              ) : editingProjectId ? (
                'Save Project'
              ) : (
                'Add Project'
              )}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Confirm Delete Portfolio Project Modal */}
      <Modal
        open={Boolean(confirmDeleteProject)}
        onClose={() => setConfirmDeleteProject(null)}
        title="Delete Portfolio Project?"
      >
        <div className="space-y-4">
          <p className="text-sm text-[#A1AAA1]">
            Remove <strong className="text-[#F5F7F2]">{confirmDeleteProject?.title}</strong> from your
            portfolio?
          </p>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" size="sm" onClick={() => setConfirmDeleteProject(null)}>
              Cancel
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={handleConfirmDeleteProject}
              className="border-red-500/40 text-red-300 hover:bg-red-500/15"
            >
              Delete Project
            </Button>
          </div>
        </div>
      </Modal>
    </AppLayout>
  );
}
