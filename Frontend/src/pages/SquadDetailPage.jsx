import React, { useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { AppLayout } from '../layouts/AppLayout';
import { useGuildForge } from '../context/GuildForgeContext';
import { SKILL_KEYS } from '../data/skillDimensions';
import { SkillRadarChart } from '../components/skills/SkillRadarChart';
import { JoinRequestModal } from '../components/discovery/JoinRequestModal';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { Modal } from '../components/common/Modal';
import { UserAvatar } from '../components/common/UserAvatar';
import { SquadAvatarPicker } from '../components/squads/SquadAvatarPicker';

export function SquadDetailPage() {
  const { id } = useParams();
  const {
    userProfile,
    developers,
    squads,
    joinRequests,
    submitJoinRequest,
    updateSquad,
    handleIncomingRequest,
    inviteDeveloperToSquad,
    removeSquadMember,
    toggleOpenRoleStatus,
  } = useGuildForge();

  const squad = squads.find((s) => s.id === id);

  const [joinOpen, setJoinOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [confirmRemove, setConfirmRemove] = useState(null);

  const [editForm, setEditForm] = useState({ name: '', projectTitle: '', description: '', avatar: '' });
  const [inviteDevId, setInviteDevId] = useState(developers[0]?.id || '');
  const [inviteRole, setInviteRole] = useState('Collaborator');

  const members = useMemo(() => {
    if (!squad) return [];
    return squad.memberIds
      .map((mId) => {
        if (mId === 'dev-me') {
          return {
            id: 'dev-me',
            fullName: userProfile.fullName,
            username: userProfile.username,
            initials: userProfile.initials,
            avatar: userProfile.avatar,
            primarySpecialization: userProfile.primarySpecialization,
            skills: userProfile.skills,
          };
        }
        return developers.find((d) => d.id === mId);
      })
      .filter(Boolean);
  }, [squad, userProfile, developers]);

  // Existing member skill coverage (max proficiency across current members per axis)
  const existingCoverage = useMemo(() => {
    const cov = {};
    SKILL_KEYS.forEach((key) => {
      const scores = members.map((m) => m.skills?.[key] || 0);
      cov[key] = scores.length ? Math.max(...scores) : 0;
    });
    return cov;
  }, [members]);

  if (!squad) {
    return (
      <AppLayout pageTitle="Squad Not Found">
        <div className="forge-card rounded-2xl p-8 max-w-lg mx-auto text-center space-y-4">
          <h2 className="text-xl font-light text-[#F5F7F2]">Squad not found</h2>
          <Button variant="primary" size="sm" to="/discovery/teams">
            Browse Squads
          </Button>
        </div>
      </AppLayout>
    );
  }

  const isOwner = squad.isCreatedByMe || squad.leaderId === 'dev-me';
  const hasRequested = joinRequests.some((r) => r.squadId === squad.id);
  const nonMembers = developers.filter((d) => !squad.memberIds.includes(d.id));

  function openEditModal() {
    setEditForm({
      name: squad.name,
      projectTitle: squad.projectTitle,
      description: squad.description,
      avatar: squad.avatar || '',
    });
    setEditOpen(true);
  }

  function saveEdit(e) {
    e.preventDefault();
    if (!editForm.name.trim()) return;
    updateSquad(squad.id, editForm);
    setEditOpen(false);
  }

  function sendInvite(e) {
    e.preventDefault();
    const dev = developers.find((d) => d.id === inviteDevId);
    if (!dev) return;
    inviteDeveloperToSquad(squad.id, dev, inviteRole);
    setInviteOpen(false);
  }

  return (
    <AppLayout pageTitle={squad.name}>
      <div className="space-y-7">
        <div className="flex items-center justify-between">
          <Link
            to="/discovery/teams"
            className="text-xs text-[#A1AAA1] hover:text-[#C6F45B] transition-colors"
          >
            ← Back to Squad Discovery
          </Link>
          {isOwner && <Badge tone="lime">Owner Controls Active</Badge>}
        </div>

        {/* Squad Overview Header */}
        <section className="forge-card rounded-2xl p-6 sm:p-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="flex items-start gap-4">
              <UserAvatar
                src={squad.avatar}
                initials={squad.initials}
                alt={`${squad.name} team avatar`}
                className="w-16 h-16 rounded-2xl bg-[#151E17] border border-[#C6F45B]/40"
                textClassName="text-xl font-mono font-medium text-[#C6F45B]"
              />
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2
                    className="text-2xl sm:text-3xl font-light text-[#F5F7F2]"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    {squad.name}
                  </h2>
                  <Badge tone="lime" dot>
                    {squad.status}
                  </Badge>
                  <Badge tone="neutral">{squad.category}</Badge>
                </div>
                <div className="text-sm text-[#C6F45B]">{squad.projectTitle}</div>
                <p className="text-sm text-[#A1AAA1] max-w-2xl leading-relaxed">
                  {squad.projectDescription || squad.description}
                </p>
                <div className="flex flex-wrap gap-4 text-xs text-[#68736A] pt-1">
                  <span>Lead: {squad.leaderName}</span>
                  <span>·</span>
                  <span>
                    Capacity: {squad.memberIds.length} / {squad.maxSize}
                  </span>
                  <span>·</span>
                  <span>{squad.remote ? 'Remote' : 'On-site / Hybrid'}</span>
                  <span>·</span>
                  <span>Duration: {squad.duration}</span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              {isOwner ? (
                <>
                  <Button variant="secondary" size="sm" onClick={openEditModal}>
                    Edit Squad
                  </Button>
                  <Button variant="primary" size="sm" onClick={() => setInviteOpen(true)}>
                    + Invite Developer
                  </Button>
                </>
              ) : (
                <Button
                  variant={hasRequested || squad.isJoined ? 'outlineLime' : 'primary'}
                  size="md"
                  disabled={hasRequested || squad.isJoined}
                  onClick={() => setJoinOpen(true)}
                >
                  {squad.isJoined
                    ? 'Active Member'
                    : hasRequested
                      ? 'Request Pending'
                      : 'Request to Join'}
                </Button>
              )}
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-white/10 flex flex-wrap gap-1.5">
            {squad.technologies.map((tech) => (
              <Badge key={tech} tone="elevated">
                {tech}
              </Badge>
            ))}
          </div>
        </section>

        {/* Team Composition Visualization + Open Positions */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <section className="lg:col-span-7 forge-card rounded-2xl p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3
                  className="text-lg font-light text-[#F5F7F2]"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  Team Composition vs. Required Coverage
                </h3>
                <p className="text-xs text-[#A1AAA1] mt-0.5">
                  Demo visualization highlighting covered skills and missing expertise
                </p>
              </div>
              <Badge tone="neutral">Mock Coverage</Badge>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              <div className="md:col-span-5">
                <SkillRadarChart
                  skills={existingCoverage}
                  compareSkills={squad.requiredSkills}
                  primaryLabel="Existing Team"
                  compareLabel="Required"
                  size={250}
                />
              </div>

              <div className="md:col-span-7 space-y-3">
                {SKILL_KEYS.map((key) => {
                  const actual = existingCoverage[key] || 0;
                  const req = squad.requiredSkills?.[key] || 0;
                  const gap = req - actual;
                  return (
                    <div key={key} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-[#F5F7F2]">{key}</span>
                        <span
                          className={`font-mono ${
                            gap > 1 ? 'text-amber-300' : 'text-[#C6F45B]'
                          }`}
                        >
                          Team {actual} / Req {req} {gap > 1 ? `(Gap -${gap})` : '✓'}
                        </span>
                      </div>
                      <div className="relative w-full h-2 rounded-full bg-white/10 overflow-hidden">
                        <div
                          className="absolute inset-y-0 left-0 rounded-full bg-white/20"
                          style={{ width: `${req * 10}%` }}
                        />
                        <div
                          className="absolute inset-y-0 left-0 rounded-full bg-[#C6F45B]"
                          style={{ width: `${actual * 10}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Open Positions */}
          <section className="lg:col-span-5 forge-card rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3
                className="text-lg font-light text-[#F5F7F2]"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Open Positions
              </h3>
              {isOwner && <span className="text-[11px] text-[#68736A]">Click to toggle</span>}
            </div>

            <div className="space-y-2.5">
              {squad.openRoles.map((item, idx) => {
                const isOpen = item.status === 'Open';
                return (
                  <div
                    key={`${item.role}-${idx}`}
                    className={`rounded-xl p-3.5 border flex items-center justify-between gap-3 ${
                      isOpen
                        ? 'bg-[#C6F45B]/10 border-[#C6F45B]/30'
                        : 'bg-[#0B100D] border-white/10'
                    }`}
                  >
                    <div>
                      <div className="text-sm font-medium text-[#F5F7F2]">{item.role}</div>
                      <div className="text-[11px] text-[#68736A]">Primary axis: {item.skill}</div>
                    </div>

                    {isOwner ? (
                      <button
                        type="button"
                        onClick={() => toggleOpenRoleStatus(squad.id, idx)}
                        className={`px-2.5 py-1 rounded-lg text-xs font-mono border cursor-pointer ${
                          isOpen
                            ? 'border-[#C6F45B]/40 text-[#C6F45B] bg-[#050907]'
                            : 'border-white/15 text-[#A1AAA1] bg-[#101812]'
                        }`}
                      >
                        {item.status}
                      </button>
                    ) : (
                      <Badge tone={isOpen ? 'lime' : 'muted'}>{item.status}</Badge>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        {/* Team Members */}
        <section className="forge-card rounded-2xl p-6 space-y-4">
          <h3
            className="text-lg font-light text-[#F5F7F2]"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Team Members ({members.length})
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {members.map((member) => (
              <div
                key={member.id}
                className="rounded-xl bg-[#0B100D] border border-white/10 p-4 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <UserAvatar
                    src={member.avatar}
                    initials={member.initials}
                    alt={`${member.fullName} avatar`}
                    className="w-10 h-10 rounded-lg bg-[#151E17] border border-[#C6F45B]/30"
                    textClassName="text-xs font-mono text-[#C6F45B]"
                  />
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-[#F5F7F2] truncate">
                      {member.fullName}
                    </div>
                    <div className="text-xs text-[#A1AAA1] truncate">
                      {member.primarySpecialization}
                    </div>
                  </div>
                </div>

                {isOwner && member.id !== 'dev-me' ? (
                  <button
                    type="button"
                    onClick={() => setConfirmRemove(member)}
                    className="text-xs text-red-400 hover:text-red-300 cursor-pointer shrink-0"
                  >
                    Remove
                  </button>
                ) : (
                  <Link
                    to={`/profile/${member.username}`}
                    className="text-xs text-[#C6F45B] hover:underline shrink-0"
                  >
                    Profile
                  </Link>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* Owner-Only Incoming Requests & Invitations */}
        {isOwner && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <section className="forge-card rounded-2xl p-6 space-y-4">
              <h3
                className="text-lg font-light text-[#F5F7F2]"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Incoming Join Requests ({squad.incomingRequests?.length || 0})
              </h3>

              {!squad.incomingRequests?.length ? (
                <p className="text-xs text-[#68736A]">No incoming join requests right now.</p>
              ) : (
                <div className="space-y-3">
                  {squad.incomingRequests.map((req) => (
                    <div
                      key={req.id}
                      className="rounded-xl bg-[#0B100D] border border-white/10 p-4 space-y-2.5"
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="text-sm font-medium text-[#F5F7F2]">
                            {req.developerName}
                          </span>
                          <span className="text-xs font-mono text-[#68736A] ml-2">
                            @{req.username}
                          </span>
                        </div>
                        <Badge tone="lime">{req.matchScore}% Fit</Badge>
                      </div>
                      <div className="text-xs text-[#C6F45B]">Role: {req.role}</div>
                      <p className="text-xs text-[#A1AAA1]">{req.intro}</p>
                      <div className="flex justify-end gap-2 pt-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleIncomingRequest(squad.id, req.id, 'reject')}
                        >
                          Reject
                        </Button>
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => handleIncomingRequest(squad.id, req.id, 'accept')}
                        >
                          Accept
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="forge-card rounded-2xl p-6 space-y-4">
              <h3
                className="text-lg font-light text-[#F5F7F2]"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Pending Invitations ({squad.pendingInvitations?.length || 0})
              </h3>

              {!squad.pendingInvitations?.length ? (
                <p className="text-xs text-[#68736A]">No pending developer invitations.</p>
              ) : (
                <div className="space-y-2.5">
                  {squad.pendingInvitations.map((inv) => (
                    <div
                      key={inv.id}
                      className="rounded-xl bg-[#0B100D] border border-white/10 p-3.5 flex items-center justify-between text-xs"
                    >
                      <div>
                        <div className="text-[#F5F7F2] font-medium">{inv.developerName}</div>
                        <div className="text-[#68736A] mt-0.5">Role: {inv.role}</div>
                      </div>
                      <span className="font-mono text-[#A1AAA1]">{inv.sentAt}</span>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        )}
      </div>

      <JoinRequestModal
        squad={squad}
        open={joinOpen}
        onClose={() => setJoinOpen(false)}
        onSubmit={submitJoinRequest}
      />

      {/* Edit Squad Modal */}
      <Modal open={editOpen} onClose={() => setEditOpen(false)} title="Edit Squad Details" maxWidth="max-w-lg">
        <form onSubmit={saveEdit} className="space-y-4">
          <SquadAvatarPicker
            value={editForm.avatar}
            initials={squad.initials}
            onChange={(nextAvatar) => setEditForm((prev) => ({ ...prev, avatar: nextAvatar }))}
          />
          <div>
            <label htmlFor="ed-sq-name" className="block text-xs text-[#A1AAA1] mb-1.5">
              Squad Name
            </label>
            <input
              id="ed-sq-name"
              type="text"
              value={editForm.name}
              onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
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
              value={editForm.projectTitle}
              onChange={(e) => setEditForm({ ...editForm, projectTitle: e.target.value })}
              className="w-full rounded-xl bg-[#0B100D] border border-white/10 px-3 py-2 text-sm text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="ed-sq-desc" className="block text-xs text-[#A1AAA1] mb-1.5">
              Description
            </label>
            <textarea
              id="ed-sq-desc"
              rows={3}
              value={editForm.description}
              onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
              className="w-full rounded-xl bg-[#0B100D] border border-white/10 px-3 py-2 text-sm text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none resize-none"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" size="sm" onClick={() => setEditOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm">
              Save Changes
            </Button>
          </div>
        </form>
      </Modal>

      {/* Invite Developer Modal */}
      <Modal open={inviteOpen} onClose={() => setInviteOpen(false)} title="Invite Developer">
        <form onSubmit={sendInvite} className="space-y-4">
          <div>
            <label htmlFor="inv-dev" className="block text-xs text-[#A1AAA1] mb-1.5">
              Select Developer
            </label>
            <select
              id="inv-dev"
              value={inviteDevId}
              onChange={(e) => setInviteDevId(e.target.value)}
              className="w-full rounded-xl bg-[#0B100D] border border-white/10 px-3 py-2 text-sm text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none"
            >
              {nonMembers.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.fullName} ({d.primarySpecialization})
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="inv-role" className="block text-xs text-[#A1AAA1] mb-1.5">
              Role
            </label>
            <input
              id="inv-role"
              type="text"
              value={inviteRole}
              onChange={(e) => setInviteRole(e.target.value)}
              className="w-full rounded-xl bg-[#0B100D] border border-white/10 px-3 py-2 text-sm text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" size="sm" onClick={() => setInviteOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm">
              Send Invitation
            </Button>
          </div>
        </form>
      </Modal>

      {/* Confirm Remove Member Modal */}
      <Modal
        open={Boolean(confirmRemove)}
        onClose={() => setConfirmRemove(null)}
        title="Remove Squad Member"
        subtitle="This action removes the member from the current demo squad."
      >
        <div className="space-y-4">
          <p className="text-sm text-[#A1AAA1]">
            Are you sure you want to remove{' '}
            <strong className="text-[#F5F7F2]">{confirmRemove?.fullName}</strong> from{' '}
            {squad.name}?
          </p>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" size="sm" onClick={() => setConfirmRemove(null)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              size="sm"
              onClick={() => {
                removeSquadMember(squad.id, confirmRemove.id);
                setConfirmRemove(null);
              }}
            >
              Confirm Remove
            </Button>
          </div>
        </div>
      </Modal>
    </AppLayout>
  );
}
