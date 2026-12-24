import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { OrbitSpinner } from '../common/Loaders';
import { UniversitySelector } from '../common/UniversitySelector';
import { SquadAvatarPicker } from './SquadAvatarPicker';

const LEADER_ROLE_SUGGESTIONS = [
  'Squad Lead',
  'Full-Stack Lead',
  'Frontend Lead',
  'Backend Lead',
  'AI/ML Lead',
  'UI/UX Lead',
  'DevOps Lead',
];

function EditSquadForm({
  onClose,
  squad,
  members,
  isOwner,
  userUniversityId,
  userUniversityName,
  onSave,
}) {
  const activeCount = Math.max(1, squad.members?.length || squad.memberIds?.length || 1);
  const minAllowedMax = Math.max(2, activeCount);

  const [form, setForm] = useState({
    avatar: squad.logo || squad.avatar || '',
    name: squad.name || '',
    projectTitle: squad.projectTitle || '',
    maximumMembers: squad.maximumMembers || squad.maxSize || 4,
    minimumMembers: squad.minimumMembers ?? 2,
    minFemaleMembers: squad.minFemaleMembers ?? 0,
    targetNetwork: squad.targetNetwork || 'any_university',
    universityId: squad.universityId || userUniversityId || '',
    universityName: squad.universityName || userUniversityName || '',
    leaderRole: squad.leaderRole || 'Squad Lead',
    leaderId: squad.leaderId || members[0]?.id || '',
    visibility: squad.visibility || 'public',
  });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const maxMembersNum = Number(form.maximumMembers) || minAllowedMax;
  const isSquadFull = activeCount >= maxMembersNum;

  async function handleSubmit(e) {
    e.preventDefault();
    const trimmedName = form.name.trim();
    const trimmedProject = form.projectTitle.trim();
    const trimmedLeaderRole = form.leaderRole.trim();
    const maxMembers = Number(form.maximumMembers);
    const minMembers = Number(form.minimumMembers);
    const minFemale = Number(form.minFemaleMembers);

    if (!trimmedName) {
      setError('Squad name is required.');
      return;
    }
    if (!trimmedProject) {
      setError('Project title is required.');
      return;
    }
    if (!trimmedLeaderRole) {
      setError('Leader role is required.');
      return;
    }
    if (!Number.isInteger(maxMembers) || maxMembers < minAllowedMax || maxMembers > 12) {
      setError(`Max members must be between ${minAllowedMax} and 12.`);
      return;
    }
    if (!Number.isInteger(minMembers) || minMembers < 1 || minMembers > maxMembers) {
      setError(`Min members must be between 1 and ${maxMembers}.`);
      return;
    }
    if (!Number.isInteger(minFemale) || minFemale < 0 || minFemale > maxMembers) {
      setError(`Min female members must be between 0 and ${maxMembers}.`);
      return;
    }
    if (form.targetNetwork === 'within_university' && !form.universityName.trim() && !form.universityId) {
      setError('Please select or enter a university for a within-university squad.');
      return;
    }
    if (form.visibility === 'private' && activeCount < maxMembers) {
      setError('Private squads are only allowed when the squad is full.');
      return;
    }

    setSaving(true);
    setError('');
    try {
      await onSave(squad.id, {
        logo: form.avatar,
        name: trimmedName,
        projectTitle: trimmedProject,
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
        leaderRole: trimmedLeaderRole,
        ...(isOwner && form.leaderId ? { ownerId: form.leaderId } : {}),
        visibility: activeCount >= maxMembers ? form.visibility : 'public',
      });
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to update squad.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <SquadAvatarPicker
        value={form.avatar}
        initials={squad.initials}
        onChange={(nextAvatar) => setForm((prev) => ({ ...prev, avatar: nextAvatar }))}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div>
          <label htmlFor="ed-sq-name" className="block text-xs text-[#A1AAA1] mb-1.5">
            Squad Name
          </label>
          <input
            id="ed-sq-name"
            type="text"
            value={form.name}
            onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
            className="w-full rounded-xl bg-[#0B100D] border border-white/10 px-3 py-2 text-sm text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="ed-sq-proj" className="block text-xs text-[#A1AAA1] mb-1.5">
            Project Title
          </label>
          <input
            id="ed-sq-proj"
            type="text"
            value={form.projectTitle}
            onChange={(e) => setForm((prev) => ({ ...prev, projectTitle: e.target.value }))}
            className="w-full rounded-xl bg-[#0B100D] border border-white/10 px-3 py-2 text-sm text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none"
          />
        </div>
      </div>

      {/* Squad Constraints */}
      <div className="rounded-xl bg-[#0B100D] border border-white/10 p-4 space-y-4">
        <div className="text-xs font-mono uppercase tracking-wider text-[#C6F45B]">
          Squad Constraints
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <div>
            <label htmlFor="ed-sq-max" className="block text-xs text-[#A1AAA1] mb-1.5">
              Max Members
            </label>
            <input
              id="ed-sq-max"
              type="number"
              min={minAllowedMax}
              max={12}
              value={form.maximumMembers}
              onChange={(e) => {
                const nextMax = Number(e.target.value) || minAllowedMax;
                setForm((prev) => ({
                  ...prev,
                  maximumMembers: e.target.value,
                  minimumMembers: Math.min(Number(prev.minimumMembers) || 1, nextMax),
                  minFemaleMembers: Math.min(Number(prev.minFemaleMembers) || 0, nextMax),
                  visibility: activeCount >= nextMax ? prev.visibility : 'public',
                }));
              }}
              className="w-full rounded-xl bg-[#101812] border border-white/10 px-3 py-2 text-sm font-mono text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="ed-sq-min" className="block text-xs text-[#A1AAA1] mb-1.5">
              Min Members
            </label>
            <input
              id="ed-sq-min"
              type="number"
              min={1}
              max={maxMembersNum}
              value={form.minimumMembers}
              onChange={(e) => setForm((prev) => ({ ...prev, minimumMembers: e.target.value }))}
              className="w-full rounded-xl bg-[#101812] border border-white/10 px-3 py-2 text-sm font-mono text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none"
            />
          </div>

          <div>
            <label htmlFor="ed-sq-female" className="block text-xs text-[#A1AAA1] mb-1.5">
              Min Female Members
            </label>
            <input
              id="ed-sq-female"
              type="number"
              min={0}
              max={maxMembersNum}
              value={form.minFemaleMembers}
              onChange={(e) => setForm((prev) => ({ ...prev, minFemaleMembers: e.target.value }))}
              className="w-full rounded-xl bg-[#101812] border border-white/10 px-3 py-2 text-sm font-mono text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none"
            />
          </div>
        </div>

        <div className="space-y-2">
          <div className="text-xs text-[#A1AAA1]">Target Network</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {[
              {
                id: 'within_university',
                title: "Within User's University",
                desc: 'Only builders from your linked university can join',
              },
              {
                id: 'any_university',
                title: 'Any University',
                desc: 'Open to builders across all universities',
              },
            ].map((option) => {
              const selected = form.targetNetwork === option.id;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setForm((prev) => ({ ...prev, targetNetwork: option.id }))}
                  className={`text-left rounded-xl p-3 border transition-colors cursor-pointer ${
                    selected
                      ? 'bg-[#C6F45B]/12 border-[#C6F45B]/50'
                      : 'bg-[#101812] border-white/10 hover:border-white/25'
                  }`}
                >
                  <div className="text-xs font-medium text-[#F5F7F2]">{option.title}</div>
                  <div className="text-[11px] text-[#68736A] mt-0.5">{option.desc}</div>
                </button>
              );
            })}
          </div>

          {form.targetNetwork === 'within_university' && (
            <div className="pt-2">
              <UniversitySelector
                id="ed-sq-uni"
                label="Linked University"
                universityId={form.universityId}
                universityName={form.universityName}
                onChange={({ universityId, university }) =>
                  setForm((prev) => ({
                    ...prev,
                    universityId,
                    universityName: university,
                  }))
                }
                placeholder="Select or enter your university"
              />
            </div>
          )}
        </div>
      </div>

      {/* Leader Role & Ownership */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div>
          <label htmlFor="ed-sq-lrole" className="block text-xs text-[#A1AAA1] mb-1.5">
            Leader Role
          </label>
          <input
            id="ed-sq-lrole"
            type="text"
            list="leader-role-presets"
            value={form.leaderRole}
            onChange={(e) => setForm((prev) => ({ ...prev, leaderRole: e.target.value }))}
            placeholder="e.g. Full-Stack Lead"
            className="w-full rounded-xl bg-[#0B100D] border border-white/10 px-3 py-2 text-sm text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none"
          />
          <datalist id="leader-role-presets">
            {LEADER_ROLE_SUGGESTIONS.map((role) => (
              <option key={role} value={role} />
            ))}
          </datalist>
        </div>

        <div>
          <label htmlFor="ed-sq-leader" className="block text-xs text-[#A1AAA1] mb-1.5">
            Squad Leader
          </label>
          <select
            id="ed-sq-leader"
            disabled={!isOwner}
            value={form.leaderId}
            onChange={(e) => setForm((prev) => ({ ...prev, leaderId: e.target.value }))}
            className="w-full rounded-xl bg-[#0B100D] border border-white/10 px-3 py-2 text-sm text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none disabled:opacity-50"
          >
            {members.map((member) => (
              <option key={member.id} value={member.id}>
                {member.fullName}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Visibility */}
      <div className="rounded-xl bg-[#0B100D] border border-white/10 p-4 space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-medium text-[#F5F7F2]">Squad Visibility</span>
          <span className="text-[11px] font-mono text-[#A1AAA1]">
            {activeCount} / {maxMembersNum} filled
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => setForm((prev) => ({ ...prev, visibility: 'public' }))}
            className={`rounded-xl px-3 py-2 text-xs border text-left cursor-pointer transition-colors ${
              form.visibility === 'public'
                ? 'bg-[#C6F45B]/15 border-[#C6F45B]/50 text-[#F5F7F2]'
                : 'bg-[#101812] border-white/10 text-[#A1AAA1]'
            }`}
          >
            <div className="font-medium">Public</div>
            <div className="text-[11px] text-[#68736A]">Discoverable by builders</div>
          </button>

          <button
            type="button"
            disabled={!isSquadFull}
            onClick={() => setForm((prev) => ({ ...prev, visibility: 'private' }))}
            className={`rounded-xl px-3 py-2 text-xs border text-left transition-colors ${
              !isSquadFull
                ? 'opacity-45 cursor-not-allowed bg-[#101812] border-white/10 text-[#68736A]'
                : form.visibility === 'private'
                  ? 'bg-[#C6F45B]/15 border-[#C6F45B]/50 text-[#F5F7F2] cursor-pointer'
                  : 'bg-[#101812] border-white/10 text-[#A1AAA1] cursor-pointer'
            }`}
          >
            <div className="font-medium">Private</div>
            <div className="text-[11px] text-[#68736A]">
              {isSquadFull ? 'Squad is full — hidden from discovery' : 'Available only when full'}
            </div>
          </button>
        </div>
      </div>

      {error && <p className="text-xs text-red-400">{error}</p>}

      <div className="pt-2 flex justify-end gap-2.5 border-t border-white/10">
        <Button variant="ghost" size="sm" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" variant="primary" size="sm" disabled={saving}>
          {saving ? (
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
  );
}

export function EditSquadModal({
  open,
  onClose,
  squad,
  members = [],
  isOwner = false,
  userUniversityId = '',
  userUniversityName = '',
  onSave,
}) {
  if (!squad) return null;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Edit ${squad.name}`}
      subtitle="Update squad name, team avatar, constraints, leader role, and visibility."
      maxWidth="max-w-2xl"
    >
      <EditSquadForm
        key={`${squad.id}-${squad.updatedAt || squad.maximumMembers}`}
        onClose={onClose}
        squad={squad}
        members={members}
        isOwner={isOwner}
        userUniversityId={userUniversityId}
        userUniversityName={userUniversityName}
        onSave={onSave}
      />
    </Modal>
  );
}
