import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppLayout } from '../layouts/AppLayout';
import { useGuildForge } from '../context/GuildForgeContext';
import { SKILL_KEYS } from '../data/skillDimensions';
import { Button } from '../components/common/Button';
import { Badge } from '../components/common/Badge';
import { UserAvatar } from '../components/common/UserAvatar';
import { SquadAvatarPicker } from '../components/squads/SquadAvatarPicker';
import { TEAM_AVATAR_PRESETS } from '../data/teamAvatars';

export function CreateSquadPage() {
  const navigate = useNavigate();
  const { createSquad } = useGuildForge();

  const [form, setForm] = useState({
    name: '',
    initials: '',
    avatar: TEAM_AVATAR_PRESETS[0].src,
    description: '',
    projectTitle: '',
    category: 'AI/ML',
    projectDescription: '',
    technologiesText: 'React, Node.js, Python',
    expectedOutcome: '',
    requiredRolesText: 'Backend Developer, UI/UX Designer',
    maxSize: 4,
    availablePositions: 2,
    remote: true,
    preferredExperience: 'Intermediate',
    duration: '4 Weeks',
    hackathonParticipation: true,
    requiredSkills: {
      Frontend: 7,
      Backend: 8,
      'AI/ML': 7,
      'UI/UX': 7,
      DevOps: 5,
      'Vibe Coding': 6,
    },
  });

  const [errors, setErrors] = useState({});

  const parsedTechs = form.technologiesText
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean);

  const parsedRoles = form.requiredRolesText
    .split(',')
    .map((r) => r.trim())
    .filter(Boolean);

  function updateSkill(key, val) {
    setForm((prev) => ({
      ...prev,
      requiredSkills: { ...prev.requiredSkills, [key]: Number(val) },
    }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    const nextErrors = {};
    if (!form.name.trim()) nextErrors.name = 'Squad name is required.';
    if (!form.projectTitle.trim()) nextErrors.projectTitle = 'Project title is required.';
    if (!form.description.trim()) nextErrors.description = 'Squad description is required.';
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const openRoles = parsedRoles.map((role) => {
      const lower = role.toLowerCase();
      const skill = lower.includes('ui') || lower.includes('ux')
        ? 'UI/UX'
        : lower.includes('back')
          ? 'Backend'
          : lower.includes('ai') || lower.includes('ml')
            ? 'AI/ML'
            : lower.includes('devops')
              ? 'DevOps'
              : 'Frontend';
      return { role, status: 'Open', skill };
    });

    const created = createSquad({
      name: form.name.trim(),
      initials: form.initials.trim().toUpperCase().slice(0, 2),
      avatar: form.avatar,
      description: form.description.trim(),
      projectTitle: form.projectTitle.trim(),
      category: form.category,
      projectDescription: form.projectDescription.trim() || form.description.trim(),
      technologies: parsedTechs.length ? parsedTechs : ['React', 'Node.js'],
      expectedOutcome: form.expectedOutcome.trim() || 'Working MVP',
      maxSize: Number(form.maxSize),
      openRoles: openRoles.length
        ? openRoles
        : [{ role: 'Full-Stack Collaborator', status: 'Open', skill: 'Frontend' }],
      requiredSkills: form.requiredSkills,
      remote: form.remote,
      preferredExperience: form.preferredExperience,
      duration: form.duration,
      hackathonParticipation: form.hackathonParticipation,
    });

    navigate(`/squads/${created.id}`);
  }

  return (
    <AppLayout pageTitle="Create Squad">
      <div className="space-y-6">
        <div>
          <h2
            className="text-2xl sm:text-3xl font-light text-[#F5F7F2]"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Create a <span className="text-[#C6F45B]">New Squad</span>
          </h2>
          <p className="text-sm text-[#A1AAA1] mt-1">
            Define your project scope, required 6-axis skills, and open roles.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Form */}
          <form onSubmit={handleSubmit} className="lg:col-span-8 space-y-6">
            {/* Section 1: Basic Info */}
            <section className="forge-card rounded-2xl p-6 space-y-4">
              <div className="text-xs font-mono uppercase tracking-wider text-[#C6F45B]">
                Section 01 — Basic Information
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div className="sm:col-span-2">
                  <label htmlFor="sq-name" className="block text-xs text-[#A1AAA1] mb-1.5">
                    Squad Name
                  </label>
                  <input
                    id="sq-name"
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. QuantumForge"
                    className="w-full rounded-xl bg-[#0B100D] border border-white/10 px-3.5 py-2 text-sm text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none"
                  />
                  {errors.name && <p className="text-xs text-red-400 mt-1">{errors.name}</p>}
                </div>

                <div>
                  <label htmlFor="sq-init" className="block text-xs text-[#A1AAA1] mb-1.5">
                    Initials (2 chars)
                  </label>
                  <input
                    id="sq-init"
                    type="text"
                    maxLength={2}
                    value={form.initials}
                    onChange={(e) => setForm({ ...form, initials: e.target.value })}
                    placeholder="QF"
                    className="w-full rounded-xl bg-[#0B100D] border border-white/10 px-3.5 py-2 text-sm text-[#F5F7F2] uppercase font-mono focus:border-[#C6F45B] focus:outline-none"
                  />
                </div>
              </div>

              <SquadAvatarPicker
                value={form.avatar}
                initials={(form.initials || form.name.slice(0, 2) || 'SQ').toUpperCase()}
                onChange={(nextAvatar) => setForm((prev) => ({ ...prev, avatar: nextAvatar }))}
              />

              <div>
                <label htmlFor="sq-proj" className="block text-xs text-[#A1AAA1] mb-1.5">
                  Project Title
                </label>
                <input
                  id="sq-proj"
                  type="text"
                  value={form.projectTitle}
                  onChange={(e) => setForm({ ...form, projectTitle: e.target.value })}
                  placeholder="e.g. Autonomous PR Reviewer"
                  className="w-full rounded-xl bg-[#0B100D] border border-white/10 px-3.5 py-2 text-sm text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none"
                />
                {errors.projectTitle && (
                  <p className="text-xs text-red-400 mt-1">{errors.projectTitle}</p>
                )}
              </div>

              <div>
                <label htmlFor="sq-desc" className="block text-xs text-[#A1AAA1] mb-1.5">
                  Squad Description
                </label>
                <textarea
                  id="sq-desc"
                  rows={2}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Short pitch describing your squad's mission..."
                  className="w-full rounded-xl bg-[#0B100D] border border-white/10 px-3.5 py-2 text-sm text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none resize-none"
                />
                {errors.description && (
                  <p className="text-xs text-red-400 mt-1">{errors.description}</p>
                )}
              </div>
            </section>

            {/* Section 2: Project Info */}
            <section className="forge-card rounded-2xl p-6 space-y-4">
              <div className="text-xs font-mono uppercase tracking-wider text-[#C6F45B]">
                Section 02 — Project Information
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="sq-cat" className="block text-xs text-[#A1AAA1] mb-1.5">
                    Project Category
                  </label>
                  <select
                    id="sq-cat"
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full rounded-xl bg-[#0B100D] border border-white/10 px-3 py-2 text-sm text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none"
                  >
                    <option value="AI/ML">AI/ML</option>
                    <option value="Web Development">Web Development</option>
                    <option value="Open Innovation">Open Innovation</option>
                    <option value="FinTech">FinTech</option>
                    <option value="Social Impact">Social Impact</option>
                    <option value="Robotics">Robotics</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="sq-outcome" className="block text-xs text-[#A1AAA1] mb-1.5">
                    Expected Outcome
                  </label>
                  <input
                    id="sq-outcome"
                    type="text"
                    value={form.expectedOutcome}
                    onChange={(e) => setForm({ ...form, expectedOutcome: e.target.value })}
                    placeholder="e.g. Open-source beta + Hackathon demo"
                    className="w-full rounded-xl bg-[#0B100D] border border-white/10 px-3.5 py-2 text-sm text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="sq-tech" className="block text-xs text-[#A1AAA1] mb-1.5">
                  Technologies (comma-separated)
                </label>
                <input
                  id="sq-tech"
                  type="text"
                  value={form.technologiesText}
                  onChange={(e) => setForm({ ...form, technologiesText: e.target.value })}
                  className="w-full rounded-xl bg-[#0B100D] border border-white/10 px-3.5 py-2 text-sm text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none"
                />
              </div>

              <div>
                <label htmlFor="sq-pdesc" className="block text-xs text-[#A1AAA1] mb-1.5">
                  Detailed Project Scope
                </label>
                <textarea
                  id="sq-pdesc"
                  rows={2}
                  value={form.projectDescription}
                  onChange={(e) => setForm({ ...form, projectDescription: e.target.value })}
                  placeholder="Architecture goals, target users, or milestone plan..."
                  className="w-full rounded-xl bg-[#0B100D] border border-white/10 px-3.5 py-2 text-sm text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none resize-none"
                />
              </div>
            </section>

            {/* Section 3: Team Requirements */}
            <section className="forge-card rounded-2xl p-6 space-y-4">
              <div className="text-xs font-mono uppercase tracking-wider text-[#C6F45B]">
                Section 03 — Team Requirements
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="sq-roles" className="block text-xs text-[#A1AAA1] mb-1.5">
                    Required Open Roles (comma-separated)
                  </label>
                  <input
                    id="sq-roles"
                    type="text"
                    value={form.requiredRolesText}
                    onChange={(e) => setForm({ ...form, requiredRolesText: e.target.value })}
                    className="w-full rounded-xl bg-[#0B100D] border border-white/10 px-3.5 py-2 text-sm text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label htmlFor="sq-max" className="block text-xs text-[#A1AAA1] mb-1.5">
                      Max Team Size
                    </label>
                    <input
                      id="sq-max"
                      type="number"
                      min="2"
                      max="8"
                      value={form.maxSize}
                      onChange={(e) => setForm({ ...form, maxSize: e.target.value })}
                      className="w-full rounded-xl bg-[#0B100D] border border-white/10 px-3 py-2 text-sm text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="sq-avail" className="block text-xs text-[#A1AAA1] mb-1.5">
                      Open Seats
                    </label>
                    <input
                      id="sq-avail"
                      type="number"
                      min="1"
                      max="7"
                      value={form.availablePositions}
                      onChange={(e) => setForm({ ...form, availablePositions: e.target.value })}
                      className="w-full rounded-xl bg-[#0B100D] border border-white/10 px-3 py-2 text-sm text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-3 pt-2">
                <div className="text-xs text-[#A1AAA1]">Minimum Proficiency per Dimension</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {SKILL_KEYS.map((key) => (
                    <div
                      key={key}
                      className="rounded-xl bg-[#0B100D] border border-white/10 p-3 space-y-1.5"
                    >
                      <div className="flex justify-between text-xs">
                        <span className="text-[#F5F7F2]">{key}</span>
                        <span className="font-mono text-[#C6F45B]">
                          {form.requiredSkills[key]}/10
                        </span>
                      </div>
                      <input
                        type="range"
                        min="0"
                        max="10"
                        value={form.requiredSkills[key]}
                        onChange={(e) => updateSkill(key, e.target.value)}
                        aria-label={`Minimum ${key} proficiency`}
                        className="w-full accent-[#C6F45B]"
                      />
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Section 4: Collaboration */}
            <section className="forge-card rounded-2xl p-6 space-y-4">
              <div className="text-xs font-mono uppercase tracking-wider text-[#C6F45B]">
                Section 04 — Collaboration
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label htmlFor="sq-exp" className="block text-xs text-[#A1AAA1] mb-1.5">
                    Preferred Experience
                  </label>
                  <select
                    id="sq-exp"
                    value={form.preferredExperience}
                    onChange={(e) => setForm({ ...form, preferredExperience: e.target.value })}
                    className="w-full rounded-xl bg-[#0B100D] border border-white/10 px-3 py-2 text-sm text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none"
                  >
                    <option value="Beginner+">Beginner+</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="sq-dur" className="block text-xs text-[#A1AAA1] mb-1.5">
                    Project Duration
                  </label>
                  <input
                    id="sq-dur"
                    type="text"
                    value={form.duration}
                    onChange={(e) => setForm({ ...form, duration: e.target.value })}
                    className="w-full rounded-xl bg-[#0B100D] border border-white/10 px-3.5 py-2 text-sm text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-6 pt-1 text-xs text-[#A1AAA1]">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.remote}
                    onChange={(e) => setForm({ ...form, remote: e.target.checked })}
                    className="w-4 h-4 accent-[#C6F45B]"
                  />
                  <span>Remote Collaboration</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.hackathonParticipation}
                    onChange={(e) =>
                      setForm({ ...form, hackathonParticipation: e.target.checked })
                    }
                    className="w-4 h-4 accent-[#C6F45B]"
                  />
                  <span>Participating in Hackathons</span>
                </label>
              </div>
            </section>

            <div className="flex justify-end gap-3">
              <Button variant="ghost" size="md" to="/squads">
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="md">
                Create Squad
              </Button>
            </div>
          </form>

          {/* Live Preview */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 forge-card rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono uppercase tracking-wider text-[#C6F45B]">
                Live Squad Preview
              </span>
              <Badge tone="neutral">{form.category}</Badge>
            </div>

            <div className="flex items-center gap-3">
              <UserAvatar
                src={form.avatar}
                initials={(form.initials || form.name.slice(0, 2) || 'SQ').toUpperCase()}
                alt="Live squad avatar preview"
                className="w-12 h-12 rounded-xl bg-[#151E17] border border-[#C6F45B]/40"
                textClassName="text-sm font-mono text-[#C6F45B]"
              />
              <div className="min-w-0">
                <div className="text-base font-medium text-[#F5F7F2] truncate">
                  {form.name || 'Your Squad Name'}
                </div>
                <div className="text-xs text-[#C6F45B] truncate">
                  {form.projectTitle || 'Project Title'}
                </div>
              </div>
            </div>

            <p className="text-xs text-[#A1AAA1] leading-relaxed">
              {form.description || 'Your squad mission statement will appear here.'}
            </p>

            <div className="flex flex-wrap gap-1.5">
              {parsedTechs.map((tech) => (
                <Badge key={tech} tone="elevated">
                  {tech}
                </Badge>
              ))}
            </div>

            <div className="pt-3 border-t border-white/10 space-y-1.5">
              <div className="text-[11px] text-[#68736A]">Open Roles</div>
              {parsedRoles.map((role) => (
                <div
                  key={role}
                  className="rounded-lg bg-[#0B100D] border border-[#C6F45B]/25 px-2.5 py-1.5 text-xs flex justify-between"
                >
                  <span className="text-[#F5F7F2]">{role}</span>
                  <span className="font-mono text-[#C6F45B]">Open</span>
                </div>
              ))}
            </div>
          </aside>
        </div>
      </div>
    </AppLayout>
  );
}
