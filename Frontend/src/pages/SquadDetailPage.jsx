import React, { useEffect, useMemo, useState, useCallback } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { AppLayout } from '../layouts/AppLayout';
import { useGuildForge } from '../context/GuildForgeContext';
import { SKILL_KEYS } from '../data/skillDimensions';
import { SkillRadarChart } from '../components/skills/SkillRadarChart';
import { JoinRequestModal } from '../components/discovery/JoinRequestModal';
import { EditSquadModal } from '../components/squads/EditSquadModal';
import { RolePositionsModal } from '../components/squads/RolePositionsModal';
import { LeaveSquadModal } from '../components/squads/LeaveSquadModal';
import { IncomingJoinRequestCard } from '../components/squads/IncomingJoinRequestCard';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { Modal } from '../components/common/Modal';
import { UserAvatar } from '../components/common/UserAvatar';
import { ForgeLoadingPanel, OrbitSpinner } from '../components/common/Loaders';
import { PencilIcon } from '../components/common/Icons';
import { squadService } from '../services/squad.service';
import { mapApiSquadToUi } from '../utils/mappers';
import { buildRoleDiscoveryUrl } from '../utils/discoveryRedirect';
import '../components/dashboard/DeveloperMatches.css';

export function SquadDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    userProfile,
    developers,
    joinRequests,
    submitJoinRequest,
    updateSquad,
    deleteSquad,
    handleIncomingRequest,
    inviteDeveloperToSquad,
    removeSquadMember,
    updateSquadMemberRole,
    leaveSquad,
    addToast,
  } = useGuildForge();

  const [squad, setSquad] = useState(null);
  const [incomingRequests, setIncomingRequests] = useState([]);
  const [pendingInvitations, setPendingInvitations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [joinOpen, setJoinOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);
  const [rolesOpen, setRolesOpen] = useState(false);
  const [leaveOpen, setLeaveOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [inviteOpen, setInviteOpen] = useState(false);
  const [confirmRemove, setConfirmRemove] = useState(null);

  const [inviteDevId, setInviteDevId] = useState('');
  const [inviteRole, setInviteRole] = useState('');
  const [sendingInvite, setSendingInvite] = useState(false);
  const [deletingSquad, setDeletingSquad] = useState(false);
  const [editingSlotKey, setEditingSlotKey] = useState(null);
  const [slotRoleInput, setSlotRoleInput] = useState('');
  const [slotSkillInput, setSlotSkillInput] = useState('Backend');
  const [savingSlotInline, setSavingSlotInline] = useState(false);

  const loadSquadDetails = useCallback(async () => {
    await Promise.resolve();
    setLoading(true);
    setError('');
    try {
      const res = await squadService.getSquadById(id);
      const mapped = mapApiSquadToUi(res.data?.squad);
      setSquad(mapped);

      if (mapped) {
        const isSquadLeader = Boolean(mapped.isCreatedByMe);
        const isSquadManager = isSquadLeader || mapped.myPermissionRole === 'Admin';

        const [reqRes, invRes] = await Promise.allSettled([
          isSquadLeader ? squadService.getSquadJoinRequests(id) : Promise.resolve(null),
          isSquadManager ? squadService.getSquadInvitations(id) : Promise.resolve(null),
        ]);
        if (isSquadLeader && reqRes.status === 'fulfilled' && reqRes.value) {
          setIncomingRequests(reqRes.value.data?.joinRequests || []);
        } else if (!isSquadLeader) {
          setIncomingRequests([]);
        }
        if (isSquadManager && invRes.status === 'fulfilled' && invRes.value) {
          setPendingInvitations(invRes.value.data?.invitations || []);
        } else if (!isSquadManager) {
          setPendingInvitations([]);
        }
      }
    } catch (err) {
      setSquad(null);
      setError(err.message || 'Squad could not be loaded.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadSquadDetails();
  }, [loadSquadDetails]);

  const members = useMemo(() => {
    if (!squad) return [];
    return (squad.members || []).map((m) => ({
      id: m.userId,
      role: m.role,
      positionTitle: m.positionTitle,
      fullName: m.user?.fullName || 'Builder',
      username: m.user?.username || 'builder',
      initials: m.user?.initials || 'DV',
      avatar: m.user?.avatar || '',
      primarySpecialization: m.user?.primarySpecialization || 'Developer',
      skills: m.user?.skills || null,
    }));
  }, [squad]);

  const existingCoverage = useMemo(() => {
    const cov = {};
    SKILL_KEYS.forEach((key) => {
      const scores = members.map((m) => m.skills?.[key] || 0);
      cov[key] = scores.length ? Math.max(...scores) : 0;
    });
    return cov;
  }, [members]);

  if (loading) {
    return (
      <AppLayout pageTitle="Loading Squad">
        <ForgeLoadingPanel
          variant="diamond"
          size="md"
          title="Loading Squad Workspace"
          subtitle="Retrieving members, role slots, and readiness intelligence..."
        />
      </AppLayout>
    );
  }

  if (!squad) {
    return (
      <AppLayout pageTitle="Squad Unavailable">
        <div className="forge-card rounded-2xl p-8 max-w-lg mx-auto text-center space-y-4">
          <h2 className="text-xl font-light text-[#F5F7F2]">Squad unavailable</h2>
          <p className="text-sm text-[#A1AAA1]">{error || 'This squad could not be found.'}</p>
          <Button variant="primary" size="sm" to="/discovery/teams">
            Browse Squads
          </Button>
        </div>
      </AppLayout>
    );
  }

  const isOwner = Boolean(squad.isCreatedByMe);
  const isManager = isOwner || squad.myPermissionRole === 'Admin';
  const isMember = Boolean(squad.isJoined);
  const hasRequested = joinRequests.some(
    (r) => r.squadId === squad.id && r.status === 'pending'
  );
  const nonMembers = developers.filter((d) => !squad.memberIds.includes(d.id));
  const roles = squad.openRoles || squad.requiredRoles || [];
  const minMembers = squad.minimumMembers ?? 2;
  const maxMembers = squad.maxSize || squad.maximumMembers || 4;

  const namedOpenSlots = [];
  roles.forEach((roleItem, roleIdx) => {
    const total = Math.max(1, Number(roleItem.slots) || 1);
    const filled = Math.min(
      total,
      Math.max(0, Number(roleItem.filledSlots) || (roleItem.status === 'Filled' ? total : 0))
    );
    const openCount = total - filled;
    for (let seat = 0; seat < openCount; seat += 1) {
      namedOpenSlots.push({
        key: `named-${roleIdx}-${seat}`,
        roleIdx,
        role: roleItem.role,
        skill: roleItem.skill || 'Frontend',
        totalSlotsInRole: total,
      });
    }
  });

  const emptyMinSlotsCount = Math.max(0, minMembers - members.length);
  const unnamedEmptySlotsCount = Math.max(
    0,
    minMembers - (members.length + namedOpenSlots.length)
  );
  const totalDisplayedSlots =
    members.length + namedOpenSlots.length + unnamedEmptySlotsCount;
  const optionalRemainingSlots = Math.max(0, maxMembers - (members.length + namedOpenSlots.length));

  const minFemale = squad.minFemaleMembers ?? 0;
  const femaleCount = squad.femaleMemberCount ?? 0;
  const namedTotalSlots = roles.reduce((sum, r) => sum + (Number(r.slots) || 1), 0);
  const namedFilledSlots = roles.reduce(
    (sum, r) => sum + Math.min(Number(r.slots) || 1, Number(r.filledSlots) || 0),
    0
  );

  const skillScores = SKILL_KEYS.map((key) => existingCoverage[key] || 0);
  const teamSkillAvg = Number((skillScores.reduce((a, b) => a + b, 0) / SKILL_KEYS.length).toFixed(1));
  const coveredAxes = SKILL_KEYS.filter((key) => (existingCoverage[key] || 0) >= 5);
  const gapAxes = SKILL_KEYS.filter((key) => (existingCoverage[key] || 0) < 5);
  const strongestAxis = SKILL_KEYS.reduce(
    (best, key) => ((existingCoverage[key] || 0) > (existingCoverage[best] || 0) ? key : best),
    SKILL_KEYS[0]
  );

  const minHeadcountRatio = Math.min(1, members.length / Math.max(1, minMembers));
  const roleFillRatio = Math.min(1, namedFilledSlots / Math.max(1, minMembers));
  const femaleConstraintRatio = minFemale === 0 ? 1 : Math.min(1, femaleCount / minFemale);
  const skillBalanceRatio = coveredAxes.length / SKILL_KEYS.length;

  const squadCompletenessPct = Math.round(
    minHeadcountRatio * 35 +
      roleFillRatio * 25 +
      femaleConstraintRatio * 20 +
      skillBalanceRatio * 20
  );
  const minHeadcountMet = members.length >= minMembers;
  const femaleConstraintMet = minFemale === 0 || femaleCount >= minFemale;

  function startInlineSlotEdit(slotKey, currentRole = '', currentSkill = 'Backend') {
    setEditingSlotKey(slotKey);
    setSlotRoleInput(currentRole);
    setSlotSkillInput(currentSkill);
  }

  async function handleSaveInlineSlot(e, slotInfo) {
    e.preventDefault();
    const trimmed = slotRoleInput.trim();
    if (!trimmed) return;

    setSavingSlotInline(true);
    try {
      let nextRoles;
      if (slotInfo.kind === 'named') {
        const target = roles[slotInfo.roleIdx];
        if (!target) return;
        const targetSlots = Math.max(1, Number(target.slots) || 1);
        const targetFilled = Math.max(0, Number(target.filledSlots) || 0);
        if (targetSlots === 1 && targetFilled === 0) {
          nextRoles = roles.map((r, i) =>
            i === slotInfo.roleIdx ? { ...r, role: trimmed, skill: slotSkillInput } : r
          );
        } else {
          // Split 1 open seat out into the renamed role
          nextRoles = roles.map((r, i) =>
            i === slotInfo.roleIdx ? { ...r, slots: targetSlots - 1 } : r
          );
          nextRoles.push({
            role: trimmed,
            skill: slotSkillInput,
            slots: 1,
            filledSlots: 0,
            isLeaderSlot: false,
          });
        }
      } else {
        // Assign role name to an unnamed minimum empty slot
        const existingIdx = roles.findIndex(
          (r) => !r.isLeaderSlot && r.role.toLowerCase() === trimmed.toLowerCase()
        );
        if (existingIdx !== -1) {
          nextRoles = roles.map((r, i) =>
            i === existingIdx ? { ...r, slots: (Number(r.slots) || 1) + 1 } : r
          );
        } else {
          nextRoles = [
            ...roles,
            {
              role: trimmed,
              skill: slotSkillInput,
              slots: 1,
              filledSlots: 0,
              isLeaderSlot: false,
            },
          ];
        }
      }

      const updated = await updateSquad(squad.id, { requiredRoles: nextRoles });
      setSquad(updated);
      setEditingSlotKey(null);
    } catch (err) {
      addToast(err.message || 'Unable to save role slot.', 'neutral');
    } finally {
      setSavingSlotInline(false);
    }
  }

  async function handleSaveSquad(squadId, updates) {
    const updated = await updateSquad(squadId, updates);
    setSquad(updated);
  }

  async function handleSendInvite(e) {
    e.preventDefault();
    const targetId = inviteDevId || nonMembers[0]?.id;
    const dev = developers.find((d) => d.id === targetId);
    const openRolesList = (squad?.openRoles || squad?.requiredRoles || []).filter((r) => {
      const slots = Number(r.slots ?? 1);
      const filled = Number(r.filledSlots ?? (r.status === 'Filled' ? slots : 0));
      return !r.isLeaderSlot && filled < slots;
    });
    const resolvedInviteRole =
      openRolesList.find((r) => r.role === inviteRole)?.role || openRolesList[0]?.role || '';
    if (!dev || !resolvedInviteRole) {
      addToast('Select one of your open role positions before inviting.', 'neutral');
      return;
    }

    setSendingInvite(true);
    try {
      const createdInv = await inviteDeveloperToSquad(squad.id, dev, resolvedInviteRole);
      if (createdInv) {
        setPendingInvitations((prev) => [createdInv, ...prev]);
      }
      setInviteOpen(false);
    } catch (err) {
      addToast(err.message || 'Failed to send invitation.', 'neutral');
    } finally {
      setSendingInvite(false);
    }
  }

  async function handleRequestDecision(requestId, action, assignedRole) {
    try {
      await handleIncomingRequest(squad.id, requestId, action, assignedRole);
      await loadSquadDetails();
    } catch (err) {
      addToast(err.message || 'Unable to process join request.', 'neutral');
    }
  }

  async function handleRoleChange(memberId, nextRole) {
    try {
      const updated = await updateSquadMemberRole(squad.id, memberId, { role: nextRole });
      setSquad(updated);
    } catch (err) {
      addToast(err.message || 'Unable to update member role.', 'neutral');
    }
  }

  async function handleConfirmRemove() {
    if (!confirmRemove) return;
    try {
      const updated = await removeSquadMember(squad.id, confirmRemove.id);
      setSquad(updated);
      setConfirmRemove(null);
    } catch (err) {
      addToast(err.message || 'Unable to remove member.', 'neutral');
    }
  }

  async function handleConfirmDeleteSquad() {
    setDeletingSquad(true);
    try {
      await deleteSquad(squad.id);
      navigate('/squads', { replace: true });
    } catch (err) {
      addToast(err.message || 'Unable to delete squad.', 'neutral');
      setDeletingSquad(false);
    }
  }

  return (
    <AppLayout pageTitle={squad.name}>
      <div className="space-y-7">
        <div className="flex items-center justify-between">
          <Link
            to="/squads"
            className="text-xs text-[#A1AAA1] hover:text-[#C6F45B] transition-colors"
          >
            ← Back to My Squads
          </Link>
          {isManager && <Badge tone="lime">{isOwner ? 'Owner Controls' : 'Admin Controls'}</Badge>}
        </div>

        {/* Squad Overview Header */}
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
            <div className="flex items-start gap-4">
              <UserAvatar
                src={squad.logo || squad.avatar}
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
                  <Badge tone="elevated">{squad.visibility}</Badge>
                </div>
                <div className="text-sm text-[#C6F45B]">{squad.projectTitle}</div>
                <p className="text-sm text-[#A1AAA1] max-w-2xl leading-relaxed">
                  {squad.projectDescription || squad.description}
                </p>
                <div className="flex flex-wrap gap-4 text-xs text-[#68736A] pt-1">
                  <span>
                    Leader Role:{' '}
                    <span className="text-[#F5F7F2]">{squad.leaderRole || 'Squad Lead'}</span> (
                    {squad.leaderName})
                  </span>
                  <span>·</span>
                  <span>
                    Capacity: {members.length} / {squad.maxSize} (Min {squad.minimumMembers ?? 2})
                  </span>
                  <span>·</span>
                  <span>
                    Min Female:{' '}
                    {squad.minFemaleMembers > 0
                      ? `${squad.femaleMemberCount ?? 0} / ${squad.minFemaleMembers}`
                      : 'None'}
                  </span>
                  <span>·</span>
                  <span>
                    Network:{' '}
                    {squad.targetNetwork === 'within_university'
                      ? squad.universityName || 'Within University'
                      : 'Any University'}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              {isManager ? (
                <>
                  <Button variant="secondary" size="sm" onClick={() => setEditOpen(true)}>
                    Edit Squad
                  </Button>
                  {isOwner || isManager ? (
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => {
                        if (namedOpenSlots.length > 0) {
                          navigate(buildRoleDiscoveryUrl({ squad, roleSlot: namedOpenSlots[0] }));
                          return;
                        }
                        if (nonMembers.length > 0) {
                          setInviteDevId(nonMembers[0].id);
                        }
                        setInviteRole('');
                        setInviteOpen(true);
                      }}
                    >
                      + Invite Developer
                    </Button>
                  ) : null}
                  {isOwner && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setDeleteOpen(true)}
                      className="text-red-300 hover:text-red-200 hover:bg-red-500/10"
                    >
                      Delete Squad
                    </Button>
                  )}
                </>
              ) : (
                <Button
                  variant={hasRequested || isMember ? 'outlineLime' : 'primary'}
                  size="md"
                  disabled={hasRequested || isMember || squad.status === 'full'}
                  onClick={() => setJoinOpen(true)}
                >
                  {isMember
                    ? 'Active Member'
                    : hasRequested
                      ? 'Request Pending'
                      : squad.status === 'full'
                        ? 'Squad Full'
                        : 'Request to Join'}
                </Button>
              )}

              {isMember && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setLeaveOpen(true)}
                  className="text-red-300 hover:text-red-200 hover:bg-red-500/10"
                >
                  Leave Team
                </Button>
              )}
            </div>
          </div>

          {(squad.technologies || []).length > 0 && (
            <div className="mt-5 pt-4 border-t border-white/10 flex flex-wrap gap-1.5">
              {squad.technologies.map((tech) => (
                <Badge key={tech} tone="elevated">
                  {tech}
                </Badge>
              ))}
            </div>
          )}
            </div>
          </div>
        </section>



        {/* Merged Team Members & Role Slots */}
        <section className="forge-card rounded-2xl p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex flex-wrap items-center gap-2.5">
                <h3
                  className="text-lg font-light text-[#F5F7F2]"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  Team Members ({members.length} / {maxMembers})
                </h3>
                <Badge tone="neutral">Min {minMembers}</Badge>
                {emptyMinSlotsCount > 0 && (
                  <Badge tone="lime">{emptyMinSlotsCount} Empty Min Slot{emptyMinSlotsCount === 1 ? '' : 's'}</Badge>
                )}
              </div>
              <p className="text-xs text-[#68736A] mt-1">
                Active members with their roles, minimum empty member slots ({minMembers - members.length > 0 ? `${minMembers - members.length} needed` : 'min met'}), and up to {maxMembers} total slots ({optionalRemainingSlots} unallocated).
              </p>
            </div>

            {isManager && (
              <button
                type="button"
                onClick={() => setRolesOpen(true)}
                aria-label="Edit role positions and add roles up to max members"
                title="Add or edit role positions"
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#151E17] border border-[#C6F45B]/40 px-3.5 py-2 text-xs text-[#C6F45B] hover:bg-[#C6F45B]/15 transition-colors cursor-pointer shrink-0"
              >
                <PencilIcon className="w-3.5 h-3.5" />
                <span>Add / Edit Roles</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Filled Member Slots */}
            {members.map((member) => {
              const isSquadOwner = member.id === squad.leaderId;
              return (
                <div
                  key={member.id}
                  className="rounded-xl bg-[#0B100D] border border-white/10 p-4 space-y-3"
                >
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <UserAvatar
                        src={member.avatar}
                        initials={member.initials}
                        alt={`${member.fullName} avatar`}
                        className="w-10 h-10 rounded-lg bg-[#151E17] border border-[#C6F45B]/30"
                        textClassName="text-xs font-mono text-[#C6F45B]"
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-medium text-[#F5F7F2] truncate">
                            {member.fullName}
                          </span>
                          {isSquadOwner && <Badge tone="lime">Lead</Badge>}
                        </div>
                        <div className="text-xs text-[#C6F45B] truncate">
                          {isSquadOwner ? squad.leaderRole || member.positionTitle : member.positionTitle}
                          <span className="text-[#68736A]"> · {member.role}</span>
                        </div>
                      </div>
                    </div>

                    <Link
                      to={`/profile/${member.username}`}
                      className="text-xs text-[#C6F45B] hover:underline shrink-0"
                    >
                      Profile
                    </Link>
                  </div>

                  {isManager && !isSquadOwner && (
                    <div className="pt-2 border-t border-white/10 flex items-center justify-between gap-2 text-xs">
                      {isOwner ? (
                        <select
                          value={member.role}
                          onChange={(e) => handleRoleChange(member.id, e.target.value)}
                          aria-label={`Change role for ${member.fullName}`}
                          className="rounded-lg bg-[#101812] border border-white/10 px-2 py-1 text-xs text-[#F5F7F2]"
                        >
                          <option value="Member">Member</option>
                          <option value="Admin">Admin</option>
                          <option value="Owner">Transfer Ownership</option>
                        </select>
                      ) : (
                        <span className="text-[#68736A]">{member.role}</span>
                      )}

                      {(isOwner || member.role === 'Member') && (
                        <button
                          type="button"
                          onClick={() => setConfirmRemove(member)}
                          className="text-red-400 hover:text-red-300 cursor-pointer"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}

            {/* Named Open Role Slots */}
            {namedOpenSlots.map((slot, idx) => {
              const isEditingThis = editingSlotKey === slot.key;
              return (
                <div
                  key={slot.key}
                  className="rounded-xl bg-[#C6F45B]/5 border border-dashed border-[#C6F45B]/35 p-4 flex flex-col justify-between gap-3"
                >
                  {isEditingThis ? (
                    <form
                      onSubmit={(e) => handleSaveInlineSlot(e, { kind: 'named', roleIdx: slot.roleIdx })}
                      className="space-y-2.5"
                    >
                      <input
                        type="text"
                        value={slotRoleInput}
                        onChange={(e) => setSlotRoleInput(e.target.value)}
                        placeholder="Specify role name"
                        autoFocus
                        className="w-full rounded-lg bg-[#0B100D] border border-white/15 px-2.5 py-1.5 text-xs text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none"
                      />
                      <div className="flex items-center gap-2">
                        <select
                          value={slotSkillInput}
                          onChange={(e) => setSlotSkillInput(e.target.value)}
                          className="flex-1 rounded-lg bg-[#0B100D] border border-white/15 px-2 py-1.5 text-xs text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none"
                        >
                          {SKILL_KEYS.map((sk) => (
                            <option key={sk} value={sk}>
                              {sk}
                            </option>
                          ))}
                        </select>
                        <Button type="submit" variant="primary" size="sm" disabled={savingSlotInline}>
                          Save
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => setEditingSlotKey(null)}
                        >
                          Cancel
                        </Button>
                      </div>
                    </form>
                  ) : (
                    <>
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-10 h-10 rounded-lg bg-[#151E17] border border-dashed border-[#C6F45B]/45 flex items-center justify-center text-xs font-mono text-[#C6F45B] shrink-0">
                            +{members.length + idx + 1}
                          </div>
                          <div className="min-w-0">
                            <div className="text-sm font-medium text-[#F5F7F2] truncate">
                              {slot.role}
                            </div>
                            <div className="text-[11px] text-[#A1AAA1]">
                              Open Role · {slot.skill}
                            </div>
                          </div>
                        </div>

                        {isManager && (
                          <button
                            type="button"
                            onClick={() => startInlineSlotEdit(slot.key, slot.role, slot.skill)}
                            aria-label={`Edit role name for ${slot.role}`}
                            title="Rename role"
                            className="p-1.5 rounded-lg bg-[#151E17] border border-white/10 text-[#C6F45B] hover:border-[#C6F45B]/45 cursor-pointer shrink-0"
                          >
                            <PencilIcon className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>

                      <div className="flex items-center justify-between pt-1">
                        <Badge tone="lime">Open Slot</Badge>
                        {isManager && (
                          <button
                            type="button"
                            onClick={() =>
                              navigate(buildRoleDiscoveryUrl({ squad, roleSlot: slot }))
                            }
                            className="text-xs text-[#C6F45B] hover:underline cursor-pointer"
                          >
                            Invite for Role →
                          </button>
                        )}
                      </div>
                    </>
                  )}
                </div>
              );
            })}

            {/* Unnamed Empty Minimum Member Slots */}
            {Array.from({ length: unnamedEmptySlotsCount }).map((_, idx) => {
              const slotNum = members.length + namedOpenSlots.length + idx + 1;
              const slotKey = `unnamed-${idx}`;
              const isEditingThis = editingSlotKey === slotKey;

              return (
                <div
                  key={slotKey}
                  className="rounded-xl bg-[#0B100D]/60 border border-dashed border-white/15 p-4 flex flex-col justify-between gap-3"
                >
                  {isEditingThis ? (
                    <form
                      onSubmit={(e) => handleSaveInlineSlot(e, { kind: 'unnamed' })}
                      className="space-y-2.5"
                    >
                      <input
                        type="text"
                        value={slotRoleInput}
                        onChange={(e) => setSlotRoleInput(e.target.value)}
                        placeholder={`Specify role #${slotNum} (e.g. Backend Dev)`}
                        autoFocus
                        className="w-full rounded-lg bg-[#101812] border border-white/15 px-2.5 py-1.5 text-xs text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none"
                      />
                      <div className="flex items-center gap-2">
                        <select
                          value={slotSkillInput}
                          onChange={(e) => setSlotSkillInput(e.target.value)}
                          className="flex-1 rounded-lg bg-[#101812] border border-white/15 px-2 py-1.5 text-xs text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none"
                        >
                          {SKILL_KEYS.map((sk) => (
                            <option key={sk} value={sk}>
                              {sk}
                            </option>
                          ))}
                        </select>
                        <Button type="submit" variant="primary" size="sm" disabled={savingSlotInline}>
                          Save
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => setEditingSlotKey(null)}
                        >
                          Cancel
                        </Button>
                      </div>
                    </form>
                  ) : (
                    <>
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-10 h-10 rounded-lg bg-[#101812] border border-dashed border-white/20 flex items-center justify-center text-xs font-mono text-[#68736A] shrink-0">
                            #{slotNum}
                          </div>
                          <div className="min-w-0">
                            <div className="text-sm font-medium text-[#A1AAA1] truncate">
                              Empty Member Slot
                            </div>
                            <div className="text-[11px] text-[#68736A]">
                              Min requirement ({slotNum}/{minMembers})
                            </div>
                          </div>
                        </div>

                        {isManager && (
                          <button
                            type="button"
                            onClick={() => startInlineSlotEdit(slotKey, '', 'Backend')}
                            aria-label={`Specify role for empty slot ${slotNum}`}
                            title="Specify role name"
                            className="p-1.5 rounded-lg bg-[#151E17] border border-[#C6F45B]/35 text-[#C6F45B] hover:bg-[#C6F45B]/15 cursor-pointer shrink-0"
                          >
                            <PencilIcon className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>

                      <div className="flex items-center justify-between pt-1">
                        <Badge tone="muted">Role Unassigned</Badge>
                        {isManager && (
                          <button
                            type="button"
                            onClick={() => startInlineSlotEdit(slotKey, '', 'Backend')}
                            className="text-xs text-[#C6F45B] hover:underline cursor-pointer"
                          >
                            + Name Role
                          </button>
                        )}
                      </div>
                    </>
                  )}
                </div>
              );
            })}

            {/* Add Optional Role Slot Card (up to maxMembers) */}
            {isManager && totalDisplayedSlots < maxMembers && (
              <button
                type="button"
                onClick={() => setRolesOpen(true)}
                className="rounded-xl bg-[#0B100D]/40 border border-dashed border-white/15 hover:border-[#C6F45B]/45 p-4 flex flex-col items-center justify-center text-center gap-1.5 transition-colors cursor-pointer min-h-[104px]"
              >
                <span className="text-sm font-medium text-[#C6F45B]">+ Add Role Slot</span>
                <span className="text-[11px] text-[#68736A]">
                  {maxMembers - totalDisplayedSlots} more optional slot{maxMembers - totalDisplayedSlots === 1 ? '' : 's'} (max {maxMembers})
                </span>
              </button>
            )}
          </div>
        </section>
        {/* Team Skill Matrix & Squad Completeness */}
        <section className="forge-card rounded-2xl p-6 sm:p-7 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/10 pb-5">
            <div>
              <div className="text-[11px] font-mono uppercase tracking-wider text-[#C6F45B]">
                Squad Intelligence &amp; Readiness
              </div>
              <h3
                className="text-xl font-light text-[#F5F7F2] mt-1"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Team Skill Matrix &amp; Squad Completeness
              </h3>
              <p className="text-xs text-[#A1AAA1] mt-0.5">
                Combined member capability across 6 axes alongside headcount, role, and diversity readiness.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <div className="rounded-xl bg-[#0B100D] border border-[#C6F45B]/35 px-3.5 py-2 flex items-center gap-2.5">
                <span className="text-xs text-[#A1AAA1]">Squad Completeness</span>
                <span className="text-sm font-mono font-semibold text-[#C6F45B]">
                  {squadCompletenessPct}%
                </span>
              </div>
              <Badge tone={minHeadcountMet && femaleConstraintMet ? 'lime' : 'neutral'} dot>
                {members.length}/{maxMembers} Builders
              </Badge>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
            {/* Column 1: 6-Axis Radar */}
            <div className="lg:col-span-4 rounded-xl bg-[#0B100D] border border-white/10 p-5 flex flex-col justify-between gap-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-[#F5F7F2]">6-Axis Team Shape</span>
                <span className="text-[11px] font-mono text-[#C6F45B] bg-[#C6F45B]/10 border border-[#C6F45B]/25 rounded-md px-2 py-0.5">
                  Peak: {strongestAxis} ({existingCoverage[strongestAxis]}/10)
                </span>
              </div>

              <div className="flex justify-center py-1">
                <SkillRadarChart skills={existingCoverage} size={235} />
              </div>

              <div className="grid grid-cols-2 gap-2.5 pt-3 border-t border-white/10 text-xs">
                <div className="rounded-lg bg-[#101812] border border-white/10 px-3 py-2">
                  <div className="text-[10px] text-[#68736A]">Team Avg Score</div>
                  <div className="font-mono text-[#F5F7F2] mt-0.5">{teamSkillAvg} / 10</div>
                </div>
                <div className="rounded-lg bg-[#101812] border border-white/10 px-3 py-2">
                  <div className="text-[10px] text-[#68736A]">Covered Axes (≥5)</div>
                  <div className="font-mono text-[#C6F45B] mt-0.5">{coveredAxes.length} / 6</div>
                </div>
              </div>
            </div>

            {/* Column 2: Dimension Proficiency Bars */}
            <div className="lg:col-span-4 rounded-xl bg-[#0B100D] border border-white/10 p-5 flex flex-col justify-between gap-4">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-[#F5F7F2]">Dimension Breakdown</span>
                <span className="text-[11px] font-mono text-[#A1AAA1]">
                  {gapAxes.length === 0 ? 'All Balanced' : `${gapAxes.length} Gap${gapAxes.length === 1 ? '' : 's'}`}
                </span>
              </div>

              <div className="space-y-3">
                {SKILL_KEYS.map((key) => {
                  const score = existingCoverage[key] || 0;
                  const isGap = score < 5;
                  const tier =
                    score >= 8
                      ? 'Strong'
                      : score >= 5
                        ? 'Covered'
                        : score >= 3
                          ? 'Developing'
                          : 'Gap';

                  return (
                    <div key={key} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-[#F5F7F2]">{key}</span>
                        <div className="flex items-center gap-2 font-mono text-[11px]">
                          <span className={isGap ? 'text-amber-300' : 'text-[#A1AAA1]'}>
                            {tier}
                          </span>
                          <span className={isGap ? 'text-amber-300' : 'text-[#C6F45B]'}>
                            {score}/10
                          </span>
                        </div>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${
                            isGap ? 'bg-amber-400/80' : 'bg-[#C6F45B]'
                          }`}
                          style={{ width: `${Math.min(100, score * 10)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="rounded-lg bg-[#101812] border border-white/10 px-3 py-2 text-[11px] text-[#A1AAA1]">
                <span className="text-[#68736A]">Priority Skill Gaps: </span>
                <span className={gapAxes.length ? 'text-amber-300' : 'text-[#C6F45B]'}>
                  {gapAxes.length ? gapAxes.join(', ') : 'None — strong 6-axis coverage'}
                </span>
              </div>
            </div>

            {/* Column 3: Squad Completeness Checklist */}
            <div className="lg:col-span-4 rounded-xl bg-[#0B100D] border border-white/10 p-5 flex flex-col justify-between gap-4">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-[#F5F7F2]">Squad Completeness</span>
                  <span className="text-base font-mono font-semibold text-[#C6F45B]">
                    {squadCompletenessPct}%
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#C6F45B] transition-all duration-500"
                    style={{ width: `${squadCompletenessPct}%` }}
                  />
                </div>
              </div>

              <div className="space-y-2 text-xs">
                <div className="rounded-lg bg-[#101812] border border-white/10 px-3 py-2 flex items-center justify-between gap-2">
                  <span className="text-[#A1AAA1]">Min Members</span>
                  <span className={`font-mono ${minHeadcountMet ? 'text-[#C6F45B]' : 'text-amber-300'}`}>
                    {members.length}/{minMembers} {minHeadcountMet ? '· Met' : `· Need ${minMembers - members.length}`}
                  </span>
                </div>

                <div className="rounded-lg bg-[#101812] border border-white/10 px-3 py-2 flex items-center justify-between gap-2">
                  <span className="text-[#A1AAA1]">Role Slots Filled</span>
                  <span className="font-mono text-[#F5F7F2]">
                    {namedFilledSlots}/{Math.max(minMembers, namedTotalSlots)}{' '}
                    <span className="text-[#68736A]">({namedTotalSlots}/{maxMembers} named)</span>
                  </span>
                </div>

                <div className="rounded-lg bg-[#101812] border border-white/10 px-3 py-2 flex items-center justify-between gap-2">
                  <span className="text-[#A1AAA1]">Min Female Members</span>
                  <span className={`font-mono ${femaleConstraintMet ? 'text-[#C6F45B]' : 'text-amber-300'}`}>
                    {minFemale > 0
                      ? `${femaleCount}/${minFemale} ${femaleConstraintMet ? '· Met' : `· Need ${minFemale - femaleCount}`}`
                      : 'No minimum · Met'}
                  </span>
                </div>

                <div className="rounded-lg bg-[#101812] border border-white/10 px-3 py-2 flex items-center justify-between gap-2">
                  <span className="text-[#A1AAA1]">Target Network</span>
                  <span className="text-[#F5F7F2] truncate max-w-[165px]">
                    {squad.targetNetwork === 'within_university'
                      ? squad.universityName || 'Within University'
                      : 'Any University'}
                  </span>
                </div>

                <div className="rounded-lg bg-[#101812] border border-white/10 px-3 py-2 flex items-center justify-between gap-2">
                  <span className="text-[#A1AAA1]">Visibility State</span>
                  <span className="font-mono text-[#F5F7F2] capitalize">
                    {squad.visibility === 'private'
                      ? 'Private (Full)'
                      : members.length >= maxMembers
                        ? 'Full · Ready for Private'
                        : `Public (${maxMembers - members.length} open)`}
                  </span>
                </div>
              </div>

              <div className="rounded-lg bg-[#151E17] border border-[#C6F45B]/25 px-3 py-2.5 text-[11px] text-[#A1AAA1] leading-relaxed">
                {!minHeadcountMet
                  ? `Recruit ${minMembers - members.length} more member${minMembers - members.length === 1 ? '' : 's'} to satisfy the minimum squad size.`
                  : !femaleConstraintMet
                    ? `Add ${minFemale - femaleCount} more female builder${minFemale - femaleCount === 1 ? '' : 's'} to meet squad diversity rules.`
                    : gapAxes.length > 0
                      ? `Minimum squad rules met. Consider adding ${gapAxes.slice(0, 2).join(' & ')} strength.`
                      : 'All squad size, diversity, and 6-axis coverage criteria are satisfied.'}
              </div>
            </div>
          </div>
        </section>

        {/* Leader-Only Incoming Requests & Manager Pending Invitations */}
        {(isOwner || isManager) && (
          <div className={`grid grid-cols-1 ${isOwner ? 'lg:grid-cols-2' : ''} gap-6`}>
            {isOwner && (
              <section className="forge-card rounded-2xl p-6 space-y-4">
                <h3 className="text-base font-medium text-[#F5F7F2]">
                  Incoming Join Requests ({incomingRequests.filter((r) => r.status === 'pending').length})
                </h3>
                {incomingRequests.filter((r) => r.status === 'pending').length === 0 ? (
                  <p className="text-xs text-[#68736A]">No pending join requests right now.</p>
                ) : (
                  <div className="space-y-3">
                    {incomingRequests
                      .filter((r) => r.status === 'pending')
                      .map((req) => (
                        <IncomingJoinRequestCard
                          key={req.id}
                          request={req}
                          openRoles={roles}
                          showSquadInfo={false}
                          onAccept={(_sqId, reqId, assignedRole) =>
                            handleRequestDecision(reqId, 'accept', assignedRole)
                          }
                          onReject={(_sqId, reqId) => handleRequestDecision(reqId, 'reject')}
                        />
                      ))}
                  </div>
                )}
              </section>
            )}

            {isManager && (
              <section className="forge-card rounded-2xl p-6 space-y-4">
                <h3 className="text-base font-medium text-[#F5F7F2]">
                  Pending Invitations ({pendingInvitations.filter((i) => i.status === 'pending').length})
                </h3>
                {pendingInvitations.filter((i) => i.status === 'pending').length === 0 ? (
                  <p className="text-xs text-[#68736A]">No outgoing invitations sent yet.</p>
                ) : (
                  <div className="space-y-2.5">
                    {pendingInvitations
                      .filter((i) => i.status === 'pending')
                      .map((inv) => (
                        <div
                          key={inv.id}
                          className="rounded-xl bg-[#0B100D] border border-white/10 p-3.5 flex items-center justify-between text-xs"
                        >
                          <div>
                            <div className="text-[#F5F7F2] font-medium">
                              {inv.invitee?.fullName || 'Developer'}
                            </div>
                            <div className="text-[#68736A] mt-0.5">Role: {inv.role}</div>
                          </div>
                          <Badge tone="lime">{inv.status}</Badge>
                        </div>
                      ))}
                  </div>
                )}
              </section>
            )}
          </div>
        )}
      </div>

      <JoinRequestModal
        squad={squad}
        open={joinOpen}
        onClose={() => setJoinOpen(false)}
        onSubmit={submitJoinRequest}
      />

      <EditSquadModal
        open={editOpen}
        onClose={() => setEditOpen(false)}
        squad={squad}
        members={members}
        isOwner={isOwner}
        userUniversityId={userProfile.universityId}
        userUniversityName={userProfile.university}
        onSave={handleSaveSquad}
      />

      <RolePositionsModal
        open={rolesOpen}
        onClose={() => setRolesOpen(false)}
        squad={squad}
        onSave={handleSaveSquad}
      />

      <LeaveSquadModal
        open={leaveOpen}
        onClose={() => setLeaveOpen(false)}
        squad={squad}
        currentUserId={userProfile.id}
        otherMembers={members.filter((m) => m.id !== userProfile.id)}
        onConfirmLeave={async (squadId, nextLeaderId) => {
          await leaveSquad(squadId, nextLeaderId);
          navigate('/squads', { replace: true });
        }}
      />

      {/* Invite Developer Modal */}
      <Modal open={inviteOpen} onClose={() => setInviteOpen(false)} title="Invite Developer">
        <form onSubmit={handleSendInvite} className="space-y-4">
          {(() => {
            const openRoleOptions = roles.filter((r) => {
              const s = Number(r.slots ?? 1);
              const f = Number(r.filledSlots ?? (r.status === 'Filled' ? s : 0));
              return !r.isLeaderSlot && f < s;
            });
            const selectedOpenRole =
              openRoleOptions.find((r) => r.role === inviteRole)?.role ||
              openRoleOptions[0]?.role ||
              '';

            return (
              <>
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
                        {d.fullName} (@{d.username})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="inv-role" className="block text-xs text-[#A1AAA1] mb-1.5">
                    Open Role Position (Opened by Squad Leader)
                  </label>
                  {openRoleOptions.length === 0 ? (
                    <div className="rounded-xl bg-[#0B100D] border border-amber-400/30 px-3.5 py-3 space-y-2 text-xs text-amber-200">
                      <p>
                        No open role positions are available in this squad. Open a role slot first
                        to invite builders.
                      </p>
                      <Button
                        type="button"
                        variant="outlineLime"
                        size="sm"
                        onClick={() => {
                          setInviteOpen(false);
                          setRolesOpen(true);
                        }}
                      >
                        Open Role Positions →
                      </Button>
                    </div>
                  ) : (
                    <select
                      id="inv-role"
                      value={selectedOpenRole}
                      onChange={(e) => setInviteRole(e.target.value)}
                      className="w-full rounded-xl bg-[#0B100D] border border-white/10 px-3 py-2 text-sm text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none"
                    >
                      {openRoleOptions.map((item) => {
                        const s = Number(item.slots ?? 1);
                        const f = Number(item.filledSlots ?? 0);
                        return (
                          <option key={item.role} value={item.role}>
                            {item.role} ({f}/{s} filled · Open)
                          </option>
                        );
                      })}
                    </select>
                  )}
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <Button variant="ghost" size="sm" onClick={() => setInviteOpen(false)}>
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    variant="primary"
                    size="sm"
                    disabled={sendingInvite || openRoleOptions.length === 0}
                  >
                    {sendingInvite ? (
                      <span className="inline-flex items-center gap-2">
                        <OrbitSpinner size="xs" tone="dark" />
                        <span>Sending...</span>
                      </span>
                    ) : (
                      'Send Invitation'
                    )}
                  </Button>
                </div>
              </>
            );
          })()}
        </form>
      </Modal>

      {/* Confirm Remove Member Modal */}
      <Modal
        open={Boolean(confirmRemove)}
        onClose={() => setConfirmRemove(null)}
        title="Remove Squad Member"
      >
        <div className="space-y-4">
          <p className="text-sm text-[#A1AAA1]">
            Remove <strong className="text-[#F5F7F2]">{confirmRemove?.fullName}</strong> from{' '}
            {squad.name}?
          </p>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" size="sm" onClick={() => setConfirmRemove(null)}>
              Cancel
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={handleConfirmRemove}
              className="border-red-500/40 text-red-300 hover:bg-red-500/15"
            >
              Confirm Remove
            </Button>
          </div>
        </div>
      </Modal>

      {/* Confirm Delete Squad Modal */}
      <Modal
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        title={`Delete ${squad.name}?`}
        subtitle="This permanently deletes the squad and its pending requests/invitations."
      >
        <div className="space-y-4">
          <p className="text-sm text-[#A1AAA1]">
            Are you sure you want to permanently delete{' '}
            <strong className="text-[#F5F7F2]">{squad.name}</strong>?
          </p>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" size="sm" onClick={() => setDeleteOpen(false)}>
              Cancel
            </Button>
            <Button
              variant="secondary"
              size="sm"
              disabled={deletingSquad}
              onClick={handleConfirmDeleteSquad}
              className="border-red-500/40 text-red-300 hover:bg-red-500/15"
            >
              {deletingSquad ? (
                <span className="inline-flex items-center gap-2">
                  <OrbitSpinner size="xs" tone="lime" />
                  <span>Deleting...</span>
                </span>
              ) : (
                'Delete Squad'
              )}
            </Button>
          </div>
        </div>
      </Modal>
    </AppLayout>
  );
}
