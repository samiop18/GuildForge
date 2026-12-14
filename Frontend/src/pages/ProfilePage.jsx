import React, { useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import { AppLayout } from '../layouts/AppLayout';
import { useGuildForge, calculateProfileCompletion } from '../context/GuildForgeContext';
import { DEFAULT_USER_PROFILE } from '../data/developers';
import { SKILL_DIMENSION_META, getProficiencyLabel } from '../data/skillDimensions';
import { SAMPLE_PROJECTS } from '../data/projects';
import { SkillRadarChart } from '../components/skills/SkillRadarChart';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { Modal } from '../components/common/Modal';
import { UserAvatar } from '../components/common/UserAvatar';
import { ArrowRightIcon } from '../components/common/Icons';
import '../components/dashboard/DeveloperMatches.css';

const AVATAR_PRESETS = [
  { id: 'lime-hex', label: 'Lime Forge', bg: 'bg-[#151E17]', border: 'border-[#C6F45B]/50', text: 'text-[#C6F45B]' },
  { id: 'emerald-core', label: 'Deep Emerald', bg: 'bg-[#0E2016]', border: 'border-emerald-400/50', text: 'text-emerald-300' },
  { id: 'obsidian', label: 'Obsidian', bg: 'bg-[#141715]', border: 'border-white/30', text: 'text-[#F5F7F2]' },
  { id: 'volt', label: 'Volt Ring', bg: 'bg-[#1B2412]', border: 'border-[#A8D83E]/60', text: 'text-[#C6F45B]' },
];

export function ProfilePage() {
  const { userProfile, updateUserProfile, addToast } = useGuildForge();
  const [editOpen, setEditOpen] = useState(false);
  const [form, setForm] = useState(userProfile);
  const [errors, setErrors] = useState({});
  const fileInputRef = useRef(null);

  const completion = calculateProfileCompletion(userProfile);
  const activePreset = AVATAR_PRESETS.find((p) => p.id === userProfile.avatarPreset) || AVATAR_PRESETS[0];
  const portfolioProjects = SAMPLE_PROJECTS.filter((p) => userProfile.projectIds?.includes(p.id));

  function openEditModal() {
    setForm(userProfile);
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

  function handleSave(e) {
    e.preventDefault();
    const nextErrors = {};
    if (!form.fullName?.trim()) nextErrors.fullName = 'Full name is required.';
    if (!form.username?.trim() || !/^[a-zA-Z0-9_]{3,20}$/.test(form.username)) {
      nextErrors.username = 'Username must be 3–20 letters, numbers, or underscores.';
    }
    if (!form.intro?.trim()) nextErrors.intro = 'Short introduction is required.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const initials = form.fullName
      .split(' ')
      .map((w) => w[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);

    updateUserProfile({
      ...form,
      initials: initials || userProfile.initials,
    });
    setEditOpen(false);
  }

  function handleAvatarUpload(e) {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      setErrors((prev) => ({ ...prev, avatar: 'Please choose an image file (PNG, JPG, WEBP, SVG).' }));
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setErrors((prev) => ({ ...prev, avatar: 'Image size must be under 5MB.' }));
      return;
    }

    setErrors((prev) => ({ ...prev, avatar: undefined }));

    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result;
      if (typeof dataUrl !== 'string') return;

      // SVG or GIF can be stored directly; resize larger raster photos for light localStorage usage
      if (file.type === 'image/svg+xml' || file.type === 'image/gif') {
        setForm((prev) => ({ ...prev, avatar: dataUrl }));
        return;
      }

      const img = new Image();
      img.onload = () => {
        const maxDim = 256;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, w, h);
          const compressed = canvas.toDataURL('image/webp', 0.86);
          setForm((prev) => ({ ...prev, avatar: compressed }));
        } else {
          setForm((prev) => ({ ...prev, avatar: dataUrl }));
        }
      };
      img.onerror = () => {
        setForm((prev) => ({ ...prev, avatar: dataUrl }));
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  }

  return (
    <AppLayout pageTitle="Developer Profile">
      <div className="space-y-7">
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
                    className={`w-20 h-20 rounded-2xl ${activePreset.bg} border-2 ${activePreset.border}`}
                    textClassName={`text-2xl font-mono font-medium ${activePreset.text}`}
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
                      <Badge tone={userProfile.availability === 'Available' ? 'lime' : 'neutral'} dot>
                        {userProfile.availability}
                      </Badge>
                    </div>

                    <p className="text-sm text-[#A1AAA1] max-w-2xl leading-relaxed">
                      {userProfile.intro}
                    </p>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs text-[#68736A] pt-1">
                      <span>{userProfile.location}</span>
                      <span className="hidden sm:inline">·</span>
                      <span>Experience: {userProfile.experienceLevel}</span>
                      <span className="hidden sm:inline">·</span>
                      <span className="text-[#C6F45B] font-mono">
                        Profile Completion: {completion}%
                      </span>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5 w-full lg:w-auto shrink-0">
                  <Button variant="primary" size="sm" onClick={openEditModal} className="w-full sm:w-auto">
                    Edit Profile
                  </Button>
                  <Button variant="secondary" size="sm" onClick={handleShare} className="w-full sm:w-auto">
                    Share Profile
                  </Button>
                  <Button
                    variant="outlineLime"
                    size="sm"
                    to={`/profile/${userProfile.username}`}
                    className="col-span-2 sm:col-span-1 w-full sm:w-auto"
                  >
                    View Public Profile
                  </Button>
                </div>
              </div>

              {/* Profile Completion Bar */}
              <div className="mt-6 pt-5 border-t border-white/10">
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

        {/* B. Technical Identity + C. Skill Overview */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-6">
          {/* Technical Identity */}
          <section className="lg:col-span-5 rounded-2xl bg-[#101812] border border-white/10 hover:border-[#C6F45B]/30 transition-colors p-5 sm:p-6 space-y-5">
            <div className="flex items-center justify-between">
              <h3
                className="text-lg font-light text-[#F5F7F2]"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Technical Identity
              </h3>
              <Badge tone="neutral">Preferences</Badge>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div className="rounded-xl bg-[#0B100D] border border-white/10 p-3.5">
                <div className="text-[11px] text-[#68736A]">Primary Specialization</div>
                <div className="text-[#F5F7F2] font-medium mt-1">
                  {userProfile.primarySpecialization}
                </div>
              </div>
              <div className="rounded-xl bg-[#0B100D] border border-white/10 p-3.5">
                <div className="text-[11px] text-[#68736A]">Secondary Specialization</div>
                <div className="text-[#F5F7F2] font-medium mt-1">
                  {userProfile.secondarySpecialization}
                </div>
              </div>
              <div className="rounded-xl bg-[#0B100D] border border-white/10 p-3.5">
                <div className="text-[11px] text-[#68736A]">Preferred Team Size</div>
                <div className="text-[#F5F7F2] mt-1">{userProfile.preferredTeamSize}</div>
              </div>
              <div className="rounded-xl bg-[#0B100D] border border-white/10 p-3.5">
                <div className="text-[11px] text-[#68736A]">Collaboration Mode</div>
                <div className="text-[#F5F7F2] mt-1">{userProfile.collaborationPreferences}</div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-xs text-[#68736A]">Technical Interests</div>
              <div className="flex flex-wrap gap-1.5">
                {userProfile.interests?.map((interest) => (
                  <Badge key={interest} tone="elevated">
                    {interest}
                  </Badge>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-xs text-[#68736A]">Preferred Project Categories</div>
              <div className="flex flex-wrap gap-1.5">
                {userProfile.preferredCategories?.map((cat) => (
                  <Badge key={cat} tone="lime">
                    {cat}
                  </Badge>
                ))}
              </div>
            </div>
          </section>

          {/* 6-Dimensional Skill Overview */}
          <section className="lg:col-span-7 skill-matrix-prism-card p-5 sm:p-6 space-y-5 overflow-hidden">
            {/* Subtle dark contrast veil so text remains crisp across shifting highlights */}
            <div
              className="absolute inset-0 bg-[#050907]/45 pointer-events-none"
              aria-hidden="true"
            />

            <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h3
                  className="text-lg font-medium text-[#F5F7F2] drop-shadow-xs"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  Six-Dimensional Skill Matrix
                </h3>
                <p className="text-xs text-[#DCE6DC] mt-0.5">
                  Self-assessed proficiency across core GuildForge dimensions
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
              <div className="md:col-span-5 flex justify-center rounded-2xl bg-[#050907]/40 border border-white/10 p-3">
                <SkillRadarChart skills={userProfile.skills} size={250} labelColor="#E5EDE5" />
              </div>

              <div className="md:col-span-7 space-y-3">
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
        </div>

        {/* D. Projects & Portfolio */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3
                className="text-xl font-light text-[#F5F7F2]"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Projects &amp; Portfolio
              </h3>
              <p className="text-xs text-[#A1AAA1] mt-0.5">
                Representative builds and sample project links
              </p>
            </div>
            <Badge tone="neutral">{portfolioProjects.length} Projects</Badge>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {portfolioProjects.map((project) => (
              <div
                key={project.id}
                className="squad-radial-card rounded-2xl p-5 sm:p-6 space-y-4 min-w-0"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h4 className="text-base font-medium text-[#F5F7F2] truncate">{project.title}</h4>
                    <span className="text-xs text-[#68736A]">{project.category}</span>
                  </div>
                  <Badge tone="lime" className="shrink-0">{project.status}</Badge>
                </div>

                <p className="text-sm text-[#A1AAA1] leading-relaxed">{project.description}</p>

                <div className="flex flex-wrap gap-1.5">
                  {project.techStack.map((tech) => (
                    <Badge key={tech} tone="elevated">
                      {tech}
                    </Badge>
                  ))}
                </div>

                <div className="pt-3 border-t border-white/10 flex flex-col xs:flex-row sm:flex-row items-stretch sm:items-center gap-2.5">
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    onClick={() =>
                      addToast(`Sample repository placeholder: ${project.githubPlaceholder}`)
                    }
                    className="flex-1"
                  >
                    <svg viewBox="0 0 24 24" fill="currentColor" className="w-4 h-4" aria-hidden="true">
                      <path
                        fillRule="evenodd"
                        clipRule="evenodd"
                        d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z"
                      />
                    </svg>
                    <span>Source Code</span>
                  </Button>

                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    onClick={() =>
                      addToast(`Sample live demo placeholder: ${project.demoPlaceholder}`)
                    }
                    className="flex-1"
                  >
                    <span>Live Link</span>
                    <svg viewBox="0 0 20 20" fill="none" className="w-4 h-4" aria-hidden="true">
                      <path
                        d="M5.5 14.5L14.5 5.5M14.5 5.5H7.5M14.5 5.5V12.5"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* E. Achievements, Hackathons, Collaboration History */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <section className="rounded-2xl bg-[#101812] border border-white/10 hover:border-[#C6F45B]/30 transition-colors p-5 space-y-3">
            <h3 className="text-sm font-medium text-[#F5F7F2]">Achievements (Sample)</h3>
            <ul className="space-y-2 text-xs text-[#A1AAA1]">
              {userProfile.achievements?.map((ach) => (
                <li key={ach} className="flex items-start gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#C6F45B] mt-1.5 shrink-0" />
                  <span>{ach}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-2xl bg-[#101812] border border-white/10 hover:border-[#C6F45B]/30 transition-colors p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-medium text-[#F5F7F2]">Hackathons &amp; Builds</h3>
              <Link to="/hackathons" className="text-xs text-[#C6F45B] hover:underline">
                Explore
              </Link>
            </div>
            <div className="rounded-xl bg-[#0B100D] border border-white/10 p-3 flex items-center justify-between text-xs">
              <span className="text-[#A1AAA1]">Projects Completed (Sample)</span>
              <span className="font-mono text-[#C6F45B] font-medium">
                {userProfile.projectsCompleted}
              </span>
            </div>
            <ul className="space-y-1.5 text-xs text-[#A1AAA1]">
              {userProfile.hackathonsParticipated?.map((h) => (
                <li key={h} className="flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#A1AAA1]" />
                  <span>{h}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="md:col-span-2 lg:col-span-1 rounded-2xl bg-[#101812] border border-white/10 hover:border-[#C6F45B]/30 transition-colors p-5 space-y-3">
            <h3 className="text-sm font-medium text-[#F5F7F2]">Collaboration History</h3>
            <div className="space-y-2.5">
              {userProfile.collaborationHistory?.map((item) => (
                <div
                  key={item.squad}
                  className="rounded-xl bg-[#0B100D] border border-white/10 p-3 text-xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-[#F5F7F2]">{item.squad}</span>
                    <span className="text-[#68736A] font-mono">{item.period}</span>
                  </div>
                  <div className="text-[#C6F45B] mt-1">{item.role}</div>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>

      {/* Edit Profile Modal */}
      <Modal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        title="Edit Developer Profile"
        subtitle="Changes are saved locally in your browser (demo persistence)."
      >
        <form onSubmit={handleSave} className="space-y-4">
          {/* Avatar Upload System */}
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
                    PNG, JPG, WEBP, or SVG · Saved locally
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
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setForm((prev) => ({ ...prev, avatar: DEFAULT_USER_PROFILE.avatar }))}
                >
                  Default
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
              <label htmlFor="edit-username" className="block text-xs text-[#A1AAA1] mb-1.5">
                Username
              </label>
              <input
                id="edit-username"
                type="text"
                value={form.username || ''}
                onChange={(e) => setForm({ ...form, username: e.target.value })}
                className="w-full rounded-xl bg-[#0B100D] border border-white/10 px-3 py-2 text-sm text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none"
              />
              {errors.username && <p className="text-xs text-red-400 mt-1">{errors.username}</p>}
            </div>
          </div>

          <div>
            <label htmlFor="edit-intro" className="block text-xs text-[#A1AAA1] mb-1.5">
              Short Introduction
            </label>
            <textarea
              id="edit-intro"
              rows={3}
              value={form.intro || ''}
              onChange={(e) => setForm({ ...form, intro: e.target.value })}
              className="w-full rounded-xl bg-[#0B100D] border border-white/10 px-3 py-2 text-sm text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none resize-none"
            />
            {errors.intro && <p className="text-xs text-red-400 mt-1">{errors.intro}</p>}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="edit-location" className="block text-xs text-[#A1AAA1] mb-1.5">
                Location (Sample)
              </label>
              <input
                id="edit-location"
                type="text"
                value={form.location || ''}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                className="w-full rounded-xl bg-[#0B100D] border border-white/10 px-3 py-2 text-sm text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="edit-availability" className="block text-xs text-[#A1AAA1] mb-1.5">
                Availability
              </label>
              <select
                id="edit-availability"
                value={form.availability || 'Available'}
                onChange={(e) => setForm({ ...form, availability: e.target.value })}
                className="w-full rounded-xl bg-[#0B100D] border border-white/10 px-3 py-2 text-sm text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none"
              >
                <option value="Available">Available</option>
                <option value="Evenings & Weekends">Evenings &amp; Weekends</option>
                <option value="Weekends Only">Weekends Only</option>
                <option value="Busy">Busy</option>
              </select>
            </div>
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
          </div>

          {/* Avatar Preset Selection */}
          <div>
            <div className="text-xs text-[#A1AAA1] mb-2">Avatar Style</div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {AVATAR_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => setForm({ ...form, avatarPreset: preset.id })}
                  className={`rounded-xl p-2.5 border text-xs flex items-center gap-2 cursor-pointer transition-colors ${
                    form.avatarPreset === preset.id
                      ? 'border-[#C6F45B] bg-[#151E17] text-[#F5F7F2]'
                      : 'border-white/10 bg-[#0B100D] text-[#A1AAA1]'
                  }`}
                >
                  <span
                    className={`w-6 h-6 rounded-md ${preset.bg} border ${preset.border} flex items-center justify-center font-mono text-[10px] ${preset.text}`}
                  >
                    {userProfile.initials}
                  </span>
                  <span className="truncate">{preset.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="pt-3 flex justify-end gap-2.5 border-t border-white/10">
            <Button variant="ghost" size="sm" onClick={() => setEditOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm">
              Save Changes
            </Button>
          </div>
        </form>
      </Modal>
    </AppLayout>
  );
}
