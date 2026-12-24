import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppLayout } from '../layouts/AppLayout';
import { useGuildForge } from '../context/GuildForgeContext';
import { Button } from '../components/common/Button';
import { Badge } from '../components/common/Badge';
import { UserAvatar } from '../components/common/UserAvatar';
import { OrbitSpinner } from '../components/common/Loaders';
import { UniversitySelector } from '../components/common/UniversitySelector';
import { SquadAvatarPicker } from '../components/squads/SquadAvatarPicker';
import { TEAM_AVATAR_PRESETS } from '../data/teamAvatars';
import { SKILL_KEYS } from '../data/skillDimensions';

const LEADER_ROLES = [
  'Squad Lead',
  'Full-Stack Lead',
  'Frontend Lead',
  'Backend Lead',
  'AI/ML Lead',
  'UI/UX Lead',
  'DevOps Lead',
];

export function CreateSquadPage() {
  const navigate = useNavigate();
  const { userProfile, createSquad } = useGuildForge();

  const [form, setForm] = useState({
    name: '',
    avatar: TEAM_AVATAR_PRESETS[0].src,
    projectTitle: '',
    maximumMembers: 4,
    minimumMembers: 2,
    minFemaleMembers: 0,
    targetNetwork: 'any_university',
    universityId: userProfile.universityId || '',
    universityName: userProfile.university || '',
    leaderRole: 'Squad Lead',
    visibility: 'public',
  });

  const [extraRoles, setExtraRoles] = useState([]);
  const [newRoleTitle, setNewRoleTitle] = useState('');
  const [newRoleSkill, setNewRoleSkill] = useState('Backend');
  const [newRoleSlots, setNewRoleSlots] = useState(1);

  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const initials = (
    form.name
      .trim()
      .split(/\s+/)
      .map((w) => w[0])
      .join('')
      .slice(0, 2) || 'SQ'
  ).toUpperCase();

  const maxMembersNum = Number(form.maximumMembers) || 4;
  const allocatedExtraSlots = extraRoles.reduce((sum, r) => sum + r.slots, 0);
  const totalAllocatedSlots = 1 + allocatedExtraSlots;
  const remainingSlots = Math.max(0, maxMembersNum - totalAllocatedSlots);

  function handleAddExtraRole() {
    const trimmed = newRoleTitle.trim();
    if (!trimmed) return;
    const requested = Math.max(1, Number(newRoleSlots) || 1);
    if (totalAllocatedSlots + requested > maxMembersNum) {
      setErrors((prev) => ({
        ...prev,
        roles: `Only ${remainingSlots} slot(s) remaining in this ${maxMembersNum}-member squad.`,
      }));
      return;
    }
    setExtraRoles((prev) => [
      ...prev,
      { role: trimmed, skill: newRoleSkill, slots: requested, filledSlots: 0, isLeaderSlot: false },
    ]);
    setNewRoleTitle('');
    setNewRoleSlots(1);
    setErrors((prev) => ({ ...prev, roles: undefined }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const nextErrors = {};
    const maxMembers = Number(form.maximumMembers);
    const minMembers = Number(form.minimumMembers);
    const minFemale = Number(form.minFemaleMembers);

    if (!form.name.trim()) nextErrors.name = 'Squad name is required.';
    if (!form.projectTitle.trim()) nextErrors.projectTitle = 'Project title is required.';
    if (!form.leaderRole.trim()) nextErrors.leaderRole = 'Leader role is required.';
    if (!Number.isInteger(maxMembers) || maxMembers < 2 || maxMembers > 12) {
      nextErrors.maximumMembers = 'Max members must be between 2 and 12.';
    }
    if (!Number.isInteger(minMembers) || minMembers < 1 || minMembers > maxMembers) {
      nextErrors.minimumMembers = `Min members must be between 1 and ${maxMembers || 12}.`;
    }
    if (!Number.isInteger(minFemale) || minFemale < 0 || minFemale > maxMembers) {
      nextErrors.minFemaleMembers = `Min female members must be between 0 and ${maxMembers || 12}.`;
    }
    if (
      form.targetNetwork === 'within_university' &&
      !form.universityName.trim() &&
      !form.universityId
    ) {
      nextErrors.university = 'Please select or enter your university for university-only squads.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    try {
      const pendingRole = newRoleTitle.trim();
      const allExtraRoles = pendingRole
        ? [
            ...extraRoles,
            {
              role: pendingRole,
              skill: newRoleSkill,
              slots: Math.max(1, Number(newRoleSlots) || 1),
              filledSlots: 0,
              isLeaderSlot: false,
            },
          ]
        : extraRoles;

      const requiredRolesPayload = [
        {
          role: form.leaderRole.trim(),
          skill: 'Frontend',
          slots: 1,
          filledSlots: 1,
          isLeaderSlot: true,
        },
        ...allExtraRoles,
      ];

      const totalRoleSlots = requiredRolesPayload.reduce((sum, r) => sum + r.slots, 0);
      if (totalRoleSlots > maxMembers) {
        setErrors({
          roles: `Total role slots (${totalRoleSlots}) cannot exceed max members (${maxMembers}).`,
        });
        setSubmitting(false);
        return;
      }

      const created = await createSquad({
        name: form.name.trim(),
        initials,
        logo: form.avatar,
        projectTitle: form.projectTitle.trim(),
        maximumMembers: maxMembers,
        minimumMembers: minMembers,
        minFemaleMembers: minFemale,
        targetNetwork: form.targetNetwork,
        ...(form.targetNetwork === 'within_university'
          ? {
              ...(form.universityId ? { universityId: form.universityId } : {}),
              universityName: form.universityName.trim(),
            }
          : {}),
        leaderRole: form.leaderRole.trim(),
        requiredRoles: requiredRolesPayload,
        visibility: 'public',
      });

      navigate(`/squads/${created.id}`);
    } catch (err) {
      setErrors({ submit: err.message || 'Unable to create squad.' });
    } finally {
      setSubmitting(false);
    }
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
            Set your squad identity, team avatar, membership constraints, target university network, and leader role.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Form */}
          <form onSubmit={handleSubmit} className="lg:col-span-8 space-y-6">
            {/* Identity & Avatar */}
            <section className="forge-card rounded-2xl p-6 space-y-4">
              <div className="text-xs font-mono uppercase tracking-wider text-[#C6F45B]">
                01 — Squad Identity &amp; Team Avatar
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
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
              </div>

              <SquadAvatarPicker
                value={form.avatar}
                initials={initials}
                onChange={(nextAvatar) => setForm((prev) => ({ ...prev, avatar: nextAvatar }))}
              />
            </section>

            {/* Squad Constraints */}
            <section className="forge-card rounded-2xl p-6 space-y-5">
              <div className="text-xs font-mono uppercase tracking-wider text-[#C6F45B]">
                02 — Squad Constraints
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div>
                  <label htmlFor="sq-max" className="block text-xs text-[#A1AAA1] mb-1.5">
                    Max Members
                  </label>
                  <input
                    id="sq-max"
                    type="number"
                    min="2"
                    max="12"
                    value={form.maximumMembers}
                    onChange={(e) => {
                      const nextMax = Number(e.target.value) || 2;
                      setForm((prev) => ({
                        ...prev,
                        maximumMembers: e.target.value,
                        minimumMembers: Math.min(Number(prev.minimumMembers) || 1, nextMax),
                        minFemaleMembers: Math.min(Number(prev.minFemaleMembers) || 0, nextMax),
                      }));
                    }}
                    className="w-full rounded-xl bg-[#0B100D] border border-white/10 px-3 py-2 text-sm font-mono text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none"
                  />
                  {errors.maximumMembers && (
                    <p className="text-xs text-red-400 mt-1">{errors.maximumMembers}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="sq-min" className="block text-xs text-[#A1AAA1] mb-1.5">
                    Min Members
                  </label>
                  <input
                    id="sq-min"
                    type="number"
                    min="1"
                    max={maxMembersNum}
                    value={form.minimumMembers}
                    onChange={(e) => setForm({ ...form, minimumMembers: e.target.value })}
                    className="w-full rounded-xl bg-[#0B100D] border border-white/10 px-3 py-2 text-sm font-mono text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none"
                  />
                  {errors.minimumMembers && (
                    <p className="text-xs text-red-400 mt-1">{errors.minimumMembers}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="sq-female" className="block text-xs text-[#A1AAA1] mb-1.5">
                    Min Female Members
                  </label>
                  <input
                    id="sq-female"
                    type="number"
                    min="0"
                    max={maxMembersNum}
                    value={form.minFemaleMembers}
                    onChange={(e) => setForm({ ...form, minFemaleMembers: e.target.value })}
                    className="w-full rounded-xl bg-[#0B100D] border border-white/10 px-3 py-2 text-sm font-mono text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none"
                  />
                  {errors.minFemaleMembers && (
                    <p className="text-xs text-red-400 mt-1">{errors.minFemaleMembers}</p>
                  )}
                </div>
              </div>

              <div className="space-y-3">
                <div className="text-xs text-[#A1AAA1]">Target Network</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {[
                    {
                      id: 'within_university',
                      title: "Within User's University",
                      desc: 'Restrict joining to builders from your university',
                    },
                    {
                      id: 'any_university',
                      title: 'Any University',
                      desc: 'Allow builders from any university to join',
                    },
                  ].map((option) => {
                    const selected = form.targetNetwork === option.id;
                    return (
                      <button
                        key={option.id}
                        type="button"
                        onClick={() => setForm((prev) => ({ ...prev, targetNetwork: option.id }))}
                        className={`text-left rounded-xl p-3.5 border transition-colors cursor-pointer ${
                          selected
                            ? 'bg-[#C6F45B]/12 border-[#C6F45B]/50'
                            : 'bg-[#0B100D] border-white/10 hover:border-white/25'
                        }`}
                      >
                        <div className="text-xs font-medium text-[#F5F7F2]">{option.title}</div>
                        <div className="text-[11px] text-[#68736A] mt-0.5">{option.desc}</div>
                      </button>
                    );
                  })}
                </div>

                {form.targetNetwork === 'within_university' && (
                  <div className="pt-1">
                    <UniversitySelector
                      id="sq-uni"
                      label="Your University"
                      universityId={form.universityId}
                      universityName={form.universityName}
                      onChange={({ universityId, university }) =>
                        setForm((prev) => ({
                          ...prev,
                          universityId,
                          universityName: university,
                        }))
                      }
                      placeholder="Search or enter your university"
                      helperText="Linked to the Universities directory and your profile."
                    />
                    {errors.university && (
                      <p className="text-xs text-red-400 mt-1">{errors.university}</p>
                    )}
                  </div>
                )}
              </div>
            </section>

            {/* Leader Role & Visibility */}
            <section className="forge-card rounded-2xl p-6 space-y-5">
              <div className="text-xs font-mono uppercase tracking-wider text-[#C6F45B]">
                03 — Leader Role &amp; Visibility
              </div>

              <div className="space-y-2.5">
                <label htmlFor="sq-lrole" className="block text-xs text-[#A1AAA1]">
                  Leader Role
                </label>
                <input
                  id="sq-lrole"
                  type="text"
                  value={form.leaderRole}
                  onChange={(e) => setForm({ ...form, leaderRole: e.target.value })}
                  placeholder="e.g. Full-Stack Lead"
                  className="w-full rounded-xl bg-[#0B100D] border border-white/10 px-3.5 py-2 text-sm text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none"
                />
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {LEADER_ROLES.map((role) => (
                    <button
                      key={role}
                      type="button"
                      onClick={() => setForm((prev) => ({ ...prev, leaderRole: role }))}
                      className={`px-2.5 py-1 rounded-lg text-[11px] border cursor-pointer transition-colors ${
                        form.leaderRole === role
                          ? 'bg-[#C6F45B]/15 border-[#C6F45B]/45 text-[#C6F45B]'
                          : 'bg-[#0B100D] border-white/10 text-[#A1AAA1] hover:text-[#F5F7F2]'
                      }`}
                    >
                      {role}
                    </button>
                  ))}
                </div>
                {errors.leaderRole && (
                  <p className="text-xs text-red-400 mt-1">{errors.leaderRole}</p>
                )}
              </div>

              {/* Initial Role Positions & Slots (1 slot reserved for Leader Role) */}
              <div className="rounded-xl bg-[#0B100D] border border-white/10 p-4 space-y-3">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[#F5F7F2]">
                    Role Positions &amp; Slots
                  </span>
                  <span className="font-mono text-[#C6F45B]">
                    {totalAllocatedSlots} / {maxMembersNum} allocated
                  </span>
                </div>

                <div className="space-y-2">
                  <div className="rounded-lg bg-[#C6F45B]/10 border border-[#C6F45B]/35 px-3 py-2 flex items-center justify-between text-xs">
                    <div>
                      <span className="font-medium text-[#F5F7F2]">
                        {form.leaderRole.trim() || 'Squad Lead'}
                      </span>
                      <span className="ml-2 text-[10px] font-mono text-[#C6F45B]">
                        Your Lead Slot
                      </span>
                    </div>
                    <span className="font-mono text-[11px] text-[#C6F45B]">1/1 Filled</span>
                  </div>

                  {extraRoles.map((item, idx) => (
                    <div
                      key={`${item.role}-${idx}`}
                      className="rounded-lg bg-[#101812] border border-white/10 px-3 py-2 flex items-center justify-between text-xs"
                    >
                      <div>
                        <span className="text-[#F5F7F2]">{item.role}</span>
                        <span className="ml-2 text-[11px] text-[#68736A]">
                          {item.skill} · {item.slots} slot{item.slots === 1 ? '' : 's'}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setExtraRoles((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="text-xs text-[#68736A] hover:text-red-400 cursor-pointer"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 pt-1">
                  <input
                    type="text"
                    value={newRoleTitle}
                    onChange={(e) => setNewRoleTitle(e.target.value)}
                    placeholder="Add open role (optional)"
                    aria-label="Add open role title"
                    className="sm:col-span-5 rounded-lg bg-[#101812] border border-white/10 px-2.5 py-1.5 text-xs text-[#F5F7F2] placeholder:text-[#68736A] focus:border-[#C6F45B] focus:outline-none"
                  />
                  <select
                    value={newRoleSkill}
                    onChange={(e) => setNewRoleSkill(e.target.value)}
                    aria-label="New role skill axis"
                    className="sm:col-span-3 rounded-lg bg-[#101812] border border-white/10 px-2 py-1.5 text-xs text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none"
                  >
                    {SKILL_KEYS.map((sk) => (
                      <option key={sk} value={sk}>
                        {sk}
                      </option>
                    ))}
                  </select>
                  <input
                    type="number"
                    min="1"
                    max={Math.max(1, remainingSlots)}
                    value={newRoleSlots}
                    onChange={(e) => setNewRoleSlots(e.target.value)}
                    aria-label="Slots count"
                    className="sm:col-span-2 rounded-lg bg-[#101812] border border-white/10 px-2 py-1.5 text-xs font-mono text-center text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none"
                  />
                  <Button
                    type="button"
                    variant="outlineLime"
                    size="sm"
                    disabled={remainingSlots === 0}
                    onClick={handleAddExtraRole}
                    className="sm:col-span-2"
                  >
                    + Add
                  </Button>
                </div>
                {errors.roles && <p className="text-xs text-red-400">{errors.roles}</p>}
              </div>

              <div className="space-y-2">
                <div className="text-xs text-[#A1AAA1]">Visibility</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="rounded-xl p-3.5 border bg-[#C6F45B]/12 border-[#C6F45B]/45">
                    <div className="text-xs font-medium text-[#F5F7F2]">Public</div>
                    <div className="text-[11px] text-[#A1AAA1] mt-0.5">
                      Open for builders to discover and join
                    </div>
                  </div>
                  <div className="rounded-xl p-3.5 border bg-[#0B100D] border-white/10 opacity-55">
                    <div className="text-xs font-medium text-[#A1AAA1]">Private (Locked)</div>
                    <div className="text-[11px] text-[#68736A] mt-0.5">
                      Private squads are enabled only once full (1/{maxMembersNum})
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {errors.submit && (
              <div className="rounded-xl bg-red-500/10 border border-red-500/30 px-4 py-2.5 text-xs text-red-300">
                {errors.submit}
              </div>
            )}

            <div className="flex justify-end gap-3">
              <Button variant="ghost" size="md" to="/squads">
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="md" disabled={submitting}>
                {submitting ? (
                  <span className="inline-flex items-center gap-2">
                    <OrbitSpinner size="xs" tone="dark" />
                    <span>Creating Squad...</span>
                  </span>
                ) : (
                  'Create Squad'
                )}
              </Button>
            </div>
          </form>

          {/* Live Preview */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 forge-card rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono uppercase tracking-wider text-[#C6F45B]">
                Live Squad Preview
              </span>
              <Badge tone="neutral">Public</Badge>
            </div>

            <div className="flex items-center gap-3.5">
              <UserAvatar
                src={form.avatar}
                initials={initials}
                alt="Live squad avatar preview"
                className="w-13 h-13 rounded-2xl bg-[#151E17] border border-[#C6F45B]/40"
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

            <div className="rounded-xl bg-[#0B100D] border border-white/10 px-3 py-2 flex justify-between text-xs">
              <span className="text-[#68736A]">Leader Role</span>
              <span className="text-[#F5F7F2] font-medium">{form.leaderRole || 'Squad Lead'}</span>
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="rounded-xl bg-[#0B100D] border border-white/10 p-2.5">
                <div className="text-[11px] text-[#68736A]">Max Members</div>
                <div className="font-mono text-[#F5F7F2] mt-0.5">1 / {maxMembersNum}</div>
              </div>
              <div className="rounded-xl bg-[#0B100D] border border-white/10 p-2.5">
                <div className="text-[11px] text-[#68736A]">Min Members</div>
                <div className="font-mono text-[#F5F7F2] mt-0.5">{form.minimumMembers}</div>
              </div>
              <div className="rounded-xl bg-[#0B100D] border border-white/10 p-2.5">
                <div className="text-[11px] text-[#68736A]">Min Female</div>
                <div className="font-mono text-[#F5F7F2] mt-0.5">
                  {Number(form.minFemaleMembers) > 0 ? form.minFemaleMembers : 'No min'}
                </div>
              </div>
              <div className="rounded-xl bg-[#0B100D] border border-white/10 p-2.5">
                <div className="text-[11px] text-[#68736A]">Target Network</div>
                <div className="text-[#F5F7F2] mt-0.5 truncate">
                  {form.targetNetwork === 'within_university'
                    ? form.universityName || 'Within University'
                    : 'Any University'}
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-white/10 space-y-1.5">
              <div className="flex justify-between text-[11px] text-[#68736A]">
                <span>Role Slots</span>
                <span className="font-mono">
                  {totalAllocatedSlots}/{maxMembersNum}
                </span>
              </div>
              <div className="rounded-lg bg-[#C6F45B]/10 border border-[#C6F45B]/30 px-2.5 py-1.5 text-xs flex justify-between">
                <span className="text-[#F5F7F2]">{form.leaderRole || 'Squad Lead'}</span>
                <span className="font-mono text-[#C6F45B]">1/1 Lead</span>
              </div>
              {extraRoles.map((item, idx) => (
                <div
                  key={`${item.role}-${idx}`}
                  className="rounded-lg bg-[#0B100D] border border-white/10 px-2.5 py-1.5 text-xs flex justify-between"
                >
                  <span className="text-[#F5F7F2]">{item.role}</span>
                  <span className="font-mono text-[#A1AAA1]">0/{item.slots} Open</span>
                </div>
              ))}
            </div>
          </aside>
        </div>
      </div>
    </AppLayout>
  );
}
