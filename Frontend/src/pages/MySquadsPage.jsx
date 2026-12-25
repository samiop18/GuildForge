import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AppLayout } from '../layouts/AppLayout';
import { buildRoleDiscoveryUrl } from '../utils/discoveryRedirect';
import { useGuildForge } from '../context/GuildForgeContext';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { UserAvatar } from '../components/common/UserAvatar';
import { PencilIcon } from '../components/common/Icons';
import { EditSquadModal } from '../components/squads/EditSquadModal';
import { RolePositionsModal } from '../components/squads/RolePositionsModal';
import { LeaveSquadModal } from '../components/squads/LeaveSquadModal';
import { IncomingJoinRequestCard } from '../components/squads/IncomingJoinRequestCard';

const TABS = [
  { id: 'all', label: 'My Squads' },
  { id: 'created', label: 'Created by Me' },
  { id: 'joined', label: 'Joined Squads' },
  { id: 'requests', label: 'Requests' },
  { id: 'invitations', label: 'Invitations' },
];

export function MySquadsPage() {
  const {
    userProfile,
    squads,
    joinRequests,
    leaderJoinRequests,
    incomingInvitations,
    respondToInvitation,
    handleIncomingRequest,
    cancelJoinRequest,
    updateSquad,
    leaveSquad,
  } = useGuildForge();

  const [activeTab, setActiveTab] = useState('all');
  const [editingSquadId, setEditingSquadId] = useState(null);
  const [roleModalSquadId, setRoleModalSquadId] = useState(null);
  const [leavingSquadId, setLeavingSquadId] = useState(null);

  const createdSquads = squads.filter((s) => s.isCreatedByMe);
  const joinedSquads = squads.filter((s) => s.isJoined && !s.isCreatedByMe);
  const allMySquads = squads.filter((s) => s.isJoined || s.isCreatedByMe);

  const pendingJoinRequests = joinRequests.filter((r) => r.status === 'pending');
  const pendingLeaderRequests = (leaderJoinRequests || []).filter((r) => r.status === 'pending');
  const pendingInvitations = incomingInvitations.filter((i) => i.status === 'pending');

  const displayedSquads =
    activeTab === 'created'
      ? createdSquads
      : activeTab === 'joined'
        ? joinedSquads
        : allMySquads;

  const tabCounts = {
    all: allMySquads.length,
    created: createdSquads.length,
    joined: joinedSquads.length,
    requests: pendingLeaderRequests.length + pendingJoinRequests.length,
    invitations: pendingInvitations.length,
  };

  const editingSquad = squads.find((s) => s.id === editingSquadId) || null;
  const roleModalSquad = squads.find((s) => s.id === roleModalSquadId) || null;
  const editingMembers = useMemo(
    () =>
      (editingSquad?.members || []).map((m) => ({
        id: m.userId,
        fullName: m.user?.fullName || 'Builder',
        gender: m.user?.gender || 'others',
      })),
    [editingSquad]
  );

  const leavingSquad = squads.find((s) => s.id === leavingSquadId) || null;
  const leavingOtherMembers = useMemo(
    () =>
      (leavingSquad?.members || [])
        .filter((m) => m.userId !== userProfile.id)
        .map((m) => ({
          id: m.userId,
          fullName: m.user?.fullName || 'Builder',
        })),
    [leavingSquad, userProfile.id]
  );

  return (
    <AppLayout pageTitle="My Squads">
      <div className="space-y-6">
        {/* Header */}
        <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2
              className="text-2xl sm:text-3xl font-light text-[#F5F7F2]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              My <span className="text-[#C6F45B]">Squads</span>
            </h2>
            <p className="text-sm text-[#A1AAA1] mt-1">
              Manage your squads, team avatars, constraints, leader role, and visibility.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <Button variant="secondary" size="sm" to="/discovery/teams">
              Browse Squads
            </Button>
            <Button variant="primary" size="sm" to="/squads/create">
              + Create Squad
            </Button>
          </div>
        </section>

        {/* Tabs */}
        <div className="flex flex-wrap items-center gap-2 border-b border-white/10 pb-3">
          {TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3.5 py-1.5 rounded-xl text-xs sm:text-sm transition-colors cursor-pointer inline-flex items-center gap-2 ${
                  active
                    ? 'bg-[#C6F45B] text-[#050907] font-medium'
                    : 'bg-[#101812] text-[#A1AAA1] border border-white/10 hover:text-[#F5F7F2]'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`font-mono text-[11px] ${
                    active ? 'text-[#050907]/80' : 'text-[#68736A]'
                  }`}
                >
                  {tabCounts[tab.id]}
                </span>
              </button>
            );
          })}
        </div>

        {/* Content */}
        {activeTab === 'requests' ? (
          <div className="space-y-6">
            {createdSquads.length > 0 && (
              <section className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-medium uppercase tracking-wider text-[#C6F45B]">
                    Incoming Join Requests · Your Led Squads ({pendingLeaderRequests.length})
                  </h2>
                </div>
                {pendingLeaderRequests.length === 0 ? (
                  <div className="forge-card rounded-2xl p-6 text-center text-sm text-[#A1AAA1]">
                    No pending incoming join requests for the squads you lead.
                  </div>
                ) : (
                  <div className="space-y-3">
                    {pendingLeaderRequests.map((req) => {
                      const matchedSquad = createdSquads.find((s) => s.id === req.squadId);
                      const openRoles = req.squad?.openRoles || matchedSquad?.openRoles || [];
                      return (
                        <IncomingJoinRequestCard
                          key={req.id}
                          request={req}
                          openRoles={openRoles}
                          showSquadInfo
                          onAccept={(sqId, reqId, assignedRole) =>
                            handleIncomingRequest(sqId, reqId, 'accept', assignedRole)
                          }
                          onReject={(sqId, reqId) => handleIncomingRequest(sqId, reqId, 'reject')}
                        />
                      );
                    })}
                  </div>
                )}
              </section>
            )}

            <section className="space-y-3">
              {createdSquads.length > 0 && (
                <h2 className="text-sm font-medium uppercase tracking-wider text-[#A1AAA1]">
                  My Sent Join Requests ({pendingJoinRequests.length})
                </h2>
              )}
              {pendingJoinRequests.length === 0 ? (
                <div className="forge-card rounded-2xl p-8 text-center text-sm text-[#A1AAA1]">
                  No pending outgoing join requests.
                </div>
              ) : (
                pendingJoinRequests.map((req) => (
                  <div
                    key={req.id}
                    className="forge-card rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3.5">
                      <UserAvatar
                        src={req.squad?.logo}
                        initials={
                          req.squad?.initials || req.squad?.name?.slice(0, 2).toUpperCase() || 'SQ'
                        }
                        alt={`${req.squad?.name || 'Squad'} team avatar`}
                        className="w-11 h-11 rounded-xl bg-[#151E17] border border-[#C6F45B]/35"
                        textClassName="text-xs font-mono font-medium text-[#C6F45B]"
                      />
                      <div>
                        <div className="flex flex-wrap items-center gap-2.5">
                          <h3 className="text-base font-medium text-[#F5F7F2]">
                            {req.squad?.name || 'Squad'}
                          </h3>
                          <Badge tone="lime" dot>
                            {req.status}
                          </Badge>
                          {req.role && (
                            <span className="text-[11px] font-mono text-[#A1AAA1]">
                              {req.role === 'Pending Leader Assignment'
                                ? 'Role assigned by leader on approval'
                                : `Role: ${req.role}`}
                            </span>
                          )}
                        </div>
                        {req.squad?.projectTitle && (
                          <p className="text-xs text-[#C6F45B] mt-0.5">{req.squad.projectTitle}</p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button variant="secondary" size="sm" to={`/squads/${req.squadId}`}>
                        View Squad
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => cancelJoinRequest(req.squadId, req.id)}
                        className="text-red-300 hover:text-red-200 hover:bg-red-500/10"
                      >
                        Cancel Request
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </section>
          </div>
        ) : activeTab === 'invitations' ? (
          <div className="space-y-3">
            {pendingInvitations.length === 0 ? (
              <div className="forge-card rounded-2xl p-8 text-center text-sm text-[#A1AAA1]">
                No pending squad invitations.
              </div>
            ) : (
              pendingInvitations.map((inv) => (
                <div
                  key={inv.id}
                  className="forge-card rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3.5">
                    <UserAvatar
                      src={inv.squad?.logo}
                      initials={
                        inv.squad?.initials || inv.squad?.name?.slice(0, 2).toUpperCase() || 'SQ'
                      }
                      alt={`${inv.squad?.name || 'Squad'} team avatar`}
                      className="w-11 h-11 rounded-xl bg-[#151E17] border border-[#C6F45B]/35"
                      textClassName="text-xs font-mono font-medium text-[#C6F45B]"
                    />
                    <div>
                      <h3 className="text-base font-medium text-[#F5F7F2]">
                        {inv.squad?.name || 'Squad'}
                      </h3>
                      <p className="text-xs text-[#A1AAA1] mt-1">
                        Invited by {inv.inviter?.fullName || 'Squad Leader'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => respondToInvitation(inv.id, false)}
                    >
                      Decline
                    </Button>
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => respondToInvitation(inv.id, true)}
                    >
                      Accept Invite
                    </Button>
                  </div>
                </div>
              ))
            )}
          </div>
        ) : displayedSquads.length === 0 ? (
          <div className="forge-card rounded-2xl p-8 text-center space-y-3">
            <p className="text-sm text-[#A1AAA1]">You are not part of any squads yet.</p>
            <Button variant="primary" size="sm" to="/squads/create">
              Create Your First Squad
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {displayedSquads.map((squad) => {
              const isManager = squad.isCreatedByMe || squad.myPermissionRole === 'Admin';
              const activeCount = squad.members?.length || squad.memberIds?.length || 1;
              const isFull = activeCount >= squad.maximumMembers;
              const squadPendingCount = squad.isCreatedByMe
                ? pendingLeaderRequests.filter((r) => r.squadId === squad.id).length
                : 0;
              const targetNetworkLabel =
                squad.targetNetwork === 'within_university'
                  ? squad.universityName || userProfile.university || 'Within University'
                  : 'Any University';

              return (
                <article
                  key={squad.id}
                  className="squad-radial-card rounded-2xl p-6 flex flex-col justify-between gap-5"
                >
                  <div className="space-y-4">
                    {/* 1. Squad Name, 2. Team Avatar, 3. Project Title, 6. Public/Private */}
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3.5 min-w-0">
                        <UserAvatar
                          src={squad.logo || squad.avatar}
                          initials={squad.initials}
                          alt={`${squad.name} team avatar`}
                          className="w-14 h-14 rounded-2xl bg-[#151E17] border border-[#C6F45B]/40"
                          textClassName="text-base font-mono font-medium text-[#C6F45B]"
                        />
                        <div className="min-w-0">
                          <h3 className="text-lg font-medium text-[#F5F7F2] truncate">
                            {squad.name}
                          </h3>
                          <p className="text-xs sm:text-sm text-[#C6F45B] truncate">
                            {squad.projectTitle}
                          </p>
                        </div>
                      </div>

                      <Badge
                        tone={squad.visibility === 'private' ? 'lime' : 'neutral'}
                        className="shrink-0 capitalize"
                      >
                        {squad.visibility === 'private' ? 'Private (Full)' : 'Public'}
                      </Badge>
                    </div>

                    {/* 5. Leader Role */}
                    <div className="rounded-xl bg-[#0B100D]/80 border border-white/10 px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs">
                      <span className="text-[#68736A]">Leader Role</span>
                      <span className="text-[#F5F7F2] font-medium truncate">
                        {squad.leaderRole || 'Squad Lead'}{' '}
                        <span className="text-[#A1AAA1] font-normal">· {squad.leaderName}</span>
                      </span>
                    </div>

                    {/* 4. Squad Constraints */}
                    <div className="grid grid-cols-2 gap-2.5 text-xs">
                      <div className="rounded-xl bg-[#0B100D]/80 border border-white/10 p-3">
                        <div className="text-[11px] text-[#68736A]">Max Members</div>
                        <div className="font-mono text-[#F5F7F2] mt-0.5">
                          <span className={isFull ? 'text-[#C6F45B]' : ''}>{activeCount}</span> /{' '}
                          {squad.maximumMembers}
                        </div>
                      </div>

                      <div className="rounded-xl bg-[#0B100D]/80 border border-white/10 p-3">
                        <div className="text-[11px] text-[#68736A]">Min Members</div>
                        <div className="font-mono text-[#F5F7F2] mt-0.5">
                          {squad.minimumMembers ?? 2} required
                        </div>
                      </div>

                      <div className="rounded-xl bg-[#0B100D]/80 border border-white/10 p-3">
                        <div className="text-[11px] text-[#68736A]">Min Female Members</div>
                        <div className="font-mono text-[#F5F7F2] mt-0.5">
                          {squad.minFemaleMembers > 0 ? (
                            <>
                              <span className="text-[#C6F45B]">{squad.femaleMemberCount ?? 0}</span>{' '}
                              / {squad.minFemaleMembers} min
                            </>
                          ) : (
                            'No minimum'
                          )}
                        </div>
                      </div>

                      <div className="rounded-xl bg-[#0B100D]/80 border border-white/10 p-3">
                        <div className="text-[11px] text-[#68736A]">Target Network</div>
                        <div
                          className="text-[#F5F7F2] mt-0.5 truncate"
                          title={targetNetworkLabel}
                        >
                          {targetNetworkLabel}
                        </div>
                      </div>
                    </div>

                    {/* Team Members & Empty Slots */}
                    <div className="rounded-xl bg-[#0B100D]/80 border border-white/10 p-3 space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] text-[#68736A]">Team Roles &amp; Slots</span>
                          <span className="text-[11px] font-mono text-[#A1AAA1]">
                            {activeCount}/{squad.maximumMembers} filled
                          </span>
                        </div>
                        {isManager && (
                          <button
                            type="button"
                            onClick={() => setRoleModalSquadId(squad.id)}
                            aria-label={`Edit role positions for ${squad.name}`}
                            title="Specify or add role slots"
                            className="inline-flex items-center gap-1 rounded-lg bg-[#151E17] border border-[#C6F45B]/35 px-2 py-1 text-[11px] text-[#C6F45B] hover:bg-[#C6F45B]/15 transition-colors cursor-pointer"
                          >
                            <PencilIcon className="w-3 h-3" />
                            <span>Edit Roles</span>
                          </button>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-1.5">
                        {(squad.requiredRoles || squad.openRoles || []).map((item, idx) => {
                          const slots = item.slots ?? 1;
                          const filled = item.filledSlots ?? (item.status === 'Filled' ? slots : 0);
                          const isOpen = filled < slots && !item.isLeaderSlot;
                          const badgeContent = (
                            <>
                              <span>{item.role}</span>
                              {item.isLeaderSlot && (
                                <span className="text-[10px] font-mono text-[#C6F45B]">· Lead</span>
                              )}
                              <span
                                className={`font-mono text-[10px] ${
                                  isOpen ? 'text-[#C6F45B]' : 'text-[#68736A]'
                                }`}
                              >
                                {filled}/{slots}
                              </span>
                              {isManager && isOpen && (
                                <span className="text-[10px] text-[#C6F45B]">→</span>
                              )}
                            </>
                          );

                          if (isManager && isOpen) {
                            return (
                              <Link
                                key={`${item.role}-${idx}`}
                                to={buildRoleDiscoveryUrl({ squad, roleSlot: item })}
                                title={`Find and invite ${item.role} in Discovery`}
                                className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] border bg-[#C6F45B]/10 border-[#C6F45B]/35 text-[#F5F7F2] hover:border-[#C6F45B] hover:bg-[#C6F45B]/20 transition-colors"
                              >
                                {badgeContent}
                              </Link>
                            );
                          }

                          return (
                            <span
                              key={`${item.role}-${idx}`}
                              className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] border ${
                                isOpen
                                  ? 'bg-[#C6F45B]/10 border-[#C6F45B]/35 text-[#F5F7F2]'
                                  : 'bg-[#101812] border-white/10 text-[#A1AAA1]'
                              }`}
                            >
                              {badgeContent}
                            </span>
                          );
                        })}

                        {(() => {
                          const minM = squad.minimumMembers ?? 2;
                          const allocated = squad.totalAllocatedSlots ?? 1;
                          const unnamedMin = Math.max(0, minM - Math.max(activeCount, allocated));
                          return unnamedMin > 0 ? (
                            <span className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] border border-dashed border-white/20 text-[#68736A]">
                              +{unnamedMin} Empty Min Slot{unnamedMin === 1 ? '' : 's'}
                            </span>
                          ) : null;
                        })()}
                      </div>
                    </div>
                  </div>

                  {/* Actions Footer */}
                  <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex -space-x-2">
                      {(squad.members || []).map((member) => (
                        <UserAvatar
                          key={member.userId}
                          src={member.user?.avatar}
                          initials={member.user?.initials || 'DV'}
                          alt={`${member.user?.fullName || 'Member'} avatar`}
                          className="w-7 h-7 rounded-lg bg-[#151E17] border border-[#050907]"
                          textClassName="text-[10px] font-mono text-[#C6F45B]"
                        />
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {squadPendingCount > 0 && (
                        <Button
                          type="button"
                          variant="secondary"
                          size="sm"
                          onClick={() => setActiveTab('requests')}
                          className="!border-[#C6F45B]/50 !text-[#C6F45B]"
                        >
                          {squadPendingCount} Join Request{squadPendingCount === 1 ? '' : 's'}
                        </Button>
                      )}
                      {isManager && (
                        <Button
                          type="button"
                          variant="secondary"
                          size="sm"
                          onClick={() => setEditingSquadId(squad.id)}
                        >
                          Edit Squad
                        </Button>
                      )}
                      <Button variant="primary" size="sm" to={`/squads/${squad.id}`}>
                        View Squad
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setLeavingSquadId(squad.id)}
                        className="text-red-300 hover:text-red-200 hover:bg-red-500/10"
                      >
                        Leave
                      </Button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>

      <EditSquadModal
        open={Boolean(editingSquad)}
        onClose={() => setEditingSquadId(null)}
        squad={editingSquad}
        members={editingMembers}
        isOwner={Boolean(editingSquad?.isCreatedByMe)}
        userUniversityId={userProfile.universityId}
        userUniversityName={userProfile.university}
        onSave={updateSquad}
      />

      <RolePositionsModal
        open={Boolean(roleModalSquad)}
        onClose={() => setRoleModalSquadId(null)}
        squad={roleModalSquad}
        onSave={updateSquad}
      />

      <LeaveSquadModal
        open={Boolean(leavingSquad)}
        onClose={() => setLeavingSquadId(null)}
        squad={leavingSquad}
        currentUserId={userProfile.id}
        otherMembers={leavingOtherMembers}
        onConfirmLeave={leaveSquad}
      />
    </AppLayout>
  );
}
