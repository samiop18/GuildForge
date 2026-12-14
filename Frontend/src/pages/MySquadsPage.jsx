import React, { useState } from 'react';
import { AppLayout } from '../layouts/AppLayout';
import { useGuildForge } from '../context/GuildForgeContext';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { Modal } from '../components/common/Modal';
import { UserAvatar } from '../components/common/UserAvatar';
import { SquadAvatarPicker } from '../components/squads/SquadAvatarPicker';

const TABS = [
  { id: 'all', label: 'My Squads' },
  { id: 'created', label: 'Created by Me' },
  { id: 'joined', label: 'Joined Squads' },
  { id: 'requests', label: 'Pending Requests' },
  { id: 'invitations', label: 'Invitations' },
];

export function MySquadsPage() {
  const {
    userProfile,
    developers,
    squads,
    joinRequests,
    incomingInvitations,
    respondToInvitation,
    updateSquad,
  } = useGuildForge();

  const [activeTab, setActiveTab] = useState('all');
  const [avatarEditSquad, setAvatarEditSquad] = useState(null);
  const [draftAvatar, setDraftAvatar] = useState('');

  const createdSquads = squads.filter((s) => s.isCreatedByMe);
  const joinedSquads = squads.filter((s) => s.isJoined && !s.isCreatedByMe);
  const allMySquads = squads.filter((s) => s.isJoined || s.isCreatedByMe);

  function getMemberInfo(memberId) {
    if (memberId === 'dev-me') {
      return {
        initials: userProfile.initials,
        avatar: userProfile.avatar,
        name: userProfile.fullName,
      };
    }
    const found = developers.find((d) => d.id === memberId);
    return found
      ? { initials: found.initials, avatar: found.avatar, name: found.fullName }
      : { initials: 'DV', avatar: '', name: 'Developer' };
  }

  function openAvatarEditor(squad) {
    setAvatarEditSquad(squad);
    setDraftAvatar(squad.avatar || '');
  }

  function saveSquadAvatar(e) {
    e.preventDefault();
    if (!avatarEditSquad) return;
    updateSquad(avatarEditSquad.id, { avatar: draftAvatar });
    setAvatarEditSquad(null);
  }

  const displayedSquads =
    activeTab === 'created'
      ? createdSquads
      : activeTab === 'joined'
        ? joinedSquads
        : allMySquads;

  return (
    <AppLayout pageTitle="My Squads">
      <div className="space-y-7">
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
              Manage your created squads, active teams, join requests, and invitations.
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

        {/* Summary Counters */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="forge-card rounded-2xl p-4">
            <div className="text-xs text-[#A1AAA1]">Squads Created</div>
            <div className="text-2xl font-mono text-[#C6F45B] mt-1">{createdSquads.length}</div>
          </div>
          <div className="forge-card rounded-2xl p-4">
            <div className="text-xs text-[#A1AAA1]">Squads Joined</div>
            <div className="text-2xl font-mono text-[#F5F7F2] mt-1">{joinedSquads.length}</div>
          </div>
          <div className="forge-card rounded-2xl p-4">
            <div className="text-xs text-[#A1AAA1]">Pending Invitations</div>
            <div className="text-2xl font-mono text-[#F5F7F2] mt-1">
              {incomingInvitations.length}
            </div>
          </div>
          <div className="forge-card rounded-2xl p-4">
            <div className="text-xs text-[#A1AAA1]">Pending Join Requests</div>
            <div className="text-2xl font-mono text-[#F5F7F2] mt-1">{joinRequests.length}</div>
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
                className={`px-3.5 py-1.5 rounded-xl text-xs sm:text-sm transition-colors cursor-pointer ${active
                  ? 'bg-[#C6F45B] text-[#050907] font-medium'
                  : 'bg-[#101812] text-[#A1AAA1] border border-white/10 hover:text-[#F5F7F2]'
                  }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Tab Content */}
        {activeTab === 'requests' ? (
          <div className="space-y-3">
            {joinRequests.length === 0 ? (
              <div className="forge-card rounded-2xl p-8 text-center text-sm text-[#A1AAA1]">
                No pending join requests.
              </div>
            ) : (
              joinRequests.map((req) => {
                const targetSquad = squads.find((s) => s.id === req.squadId);
                return (
                  <div
                    key={req.id}
                    className="forge-card rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3.5">
                      <UserAvatar
                        src={targetSquad?.avatar}
                        initials={targetSquad?.initials || req.squadName.slice(0, 2).toUpperCase()}
                        alt={`${req.squadName} team avatar`}
                        className="w-11 h-11 rounded-xl bg-[#151E17] border border-[#C6F45B]/35"
                        textClassName="text-xs font-mono font-medium text-[#C6F45B]"
                      />
                      <div>
                        <div className="flex items-center gap-2.5">
                          <h3 className="text-base font-medium text-[#F5F7F2]">{req.squadName}</h3>
                          <Badge tone="lime" dot>
                            {req.status}
                          </Badge>
                        </div>
                        <p className="text-xs text-[#A1AAA1] mt-1">
                          Requested role: <span className="text-[#F5F7F2]">{req.role}</span> ·{' '}
                          {req.createdAt}
                        </p>
                      </div>
                    </div>
                    <Button variant="secondary" size="sm" to={`/squads/${req.squadId}`}>
                      View Squad
                    </Button>
                  </div>
                );
              })
            )}
          </div>
        ) : activeTab === 'invitations' ? (
          <div className="space-y-3">
            {incomingInvitations.length === 0 ? (
              <div className="forge-card rounded-2xl p-8 text-center text-sm text-[#A1AAA1]">
                No pending squad invitations.
              </div>
            ) : (
              incomingInvitations.map((inv) => {
                const targetSquad = squads.find((s) => s.id === inv.squadId);
                return (
                  <div
                    key={inv.id}
                    className="forge-card rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3.5">
                      <UserAvatar
                        src={targetSquad?.avatar}
                        initials={targetSquad?.initials || inv.squadName.slice(0, 2).toUpperCase()}
                        alt={`${inv.squadName} team avatar`}
                        className="w-11 h-11 rounded-xl bg-[#151E17] border border-[#C6F45B]/35"
                        textClassName="text-xs font-mono font-medium text-[#C6F45B]"
                      />
                      <div>
                        <div className="flex items-center gap-2.5">
                          <h3 className="text-base font-medium text-[#F5F7F2]">{inv.squadName}</h3>
                          <Badge tone="lime">Invited as {inv.role}</Badge>
                        </div>
                        <p className="text-xs text-[#A1AAA1] mt-1">
                          Invited by {inv.from} · {inv.sentAt}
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
                );
              })
            )}
          </div>
        ) : displayedSquads.length === 0 ? (
          <div className="forge-card rounded-2xl p-8 text-center space-y-3">
            <p className="text-sm text-[#A1AAA1]">No squads in this view yet.</p>
            <Button variant="primary" size="sm" to="/squads/create">
              Create Your First Squad
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {displayedSquads.map((squad) => (
              <article
                key={squad.id}
                className="squad-radial-card rounded-2xl p-6 flex flex-col justify-between gap-5"
              >
                <div className="space-y-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="relative shrink-0">
                        <UserAvatar
                          src={squad.avatar}
                          initials={squad.initials}
                          alt={`${squad.name} team avatar`}
                          className="w-12 h-12 rounded-xl bg-[#151E17] border border-[#C6F45B]/35"
                          textClassName="text-sm font-mono font-medium text-[#C6F45B]"
                        />
                        {(squad.isCreatedByMe || squad.leaderId === 'dev-me') && (
                          <button
                            type="button"
                            onClick={() => openAvatarEditor(squad)}
                            title="Change team avatar"
                            aria-label={`Change team avatar for ${squad.name}`}
                            className="absolute -bottom-1.5 -right-1.5 w-5 h-5 rounded-md bg-[#151E17] border border-[#C6F45B]/50 text-[#C6F45B] hover:bg-[#C6F45B] hover:text-[#050907] flex items-center justify-center transition-colors cursor-pointer"
                          >
                            <svg
                              viewBox="0 0 16 16"
                              fill="currentColor"
                              className="w-2.5 h-2.5"
                              aria-hidden="true"
                            >
                              <path d="M11.013 1.427a1.75 1.75 0 0 1 2.474 0l1.086 1.086a1.75 1.75 0 0 1 0 2.474l-8.61 8.61c-.21.21-.47.364-.756.445l-3.251.93a.75.75 0 0 1-.927-.928l.929-3.25c.081-.286.235-.547.445-.758l8.61-8.61Zm1.414 1.06a.25.25 0 0 0-.354 0L10.811 3.75l1.439 1.44 1.263-1.263a.25.25 0 0 0 0-.354l-1.086-1.086ZM11.189 6.25 9.75 4.81l-6.286 6.287a.25.25 0 0 0-.064.108l-.558 1.953 1.953-.558a.25.25 0 0 0 .108-.064L11.189 6.25Z" />
                            </svg>
                          </button>
                        )}
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-base font-medium text-[#F5F7F2] truncate">
                          {squad.name}
                        </h3>
                        <p className="text-xs text-[#C6F45B] truncate">{squad.projectTitle}</p>
                      </div>
                    </div>
                    <Badge tone={squad.isCreatedByMe ? 'lime' : 'neutral'} className="shrink-0">
                      {squad.isCreatedByMe ? 'Owner' : squad.myRole || 'Member'}
                    </Badge>
                  </div>

                  <p className="text-sm text-[#A1AAA1] leading-relaxed">{squad.description}</p>

                  <div className="flex flex-wrap gap-1.5">
                    {squad.technologies.map((tech) => (
                      <Badge key={tech} tone="elevated">
                        {tech}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="flex -space-x-2">
                      {squad.memberIds.map((mId) => {
                        const member = getMemberInfo(mId);
                        return (
                          <UserAvatar
                            key={mId}
                            src={member.avatar}
                            initials={member.initials}
                            alt={`${member.name} avatar`}
                            className="w-7 h-7 rounded-lg bg-[#151E17] border border-[#050907]"
                            textClassName="text-[10px] font-mono text-[#C6F45B]"
                          />
                        );
                      })}
                    </div>
                    <span className="text-xs text-[#A1AAA1] font-mono">
                      {squad.memberIds.length} / {squad.maxSize}
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {(squad.isCreatedByMe || squad.leaderId === 'dev-me') && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => openAvatarEditor(squad)}
                      >
                        Team Avatar
                      </Button>
                    )}
                    <Button variant="primary" size="sm" to={`/squads/${squad.id}`}>
                      {squad.isCreatedByMe ? 'Manage Squad' : 'View Squad'}
                    </Button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>

      {/* Team Avatar Picker Modal */}
      <Modal
        open={Boolean(avatarEditSquad)}
        onClose={() => setAvatarEditSquad(null)}
        title={avatarEditSquad ? `Update Avatar — ${avatarEditSquad.name}` : 'Update Team Avatar'}
        maxWidth="max-w-lg"
      >
        <form onSubmit={saveSquadAvatar} className="space-y-4">
          <SquadAvatarPicker
            value={draftAvatar}
            initials={avatarEditSquad?.initials || 'SQ'}
            onChange={setDraftAvatar}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" size="sm" onClick={() => setAvatarEditSquad(null)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm">
              Save Team Avatar
            </Button>
          </div>
        </form>
      </Modal>
    </AppLayout>
  );
}
