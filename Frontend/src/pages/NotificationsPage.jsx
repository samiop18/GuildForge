import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppLayout } from '../layouts/AppLayout';
import { useGuildForge } from '../context/GuildForgeContext';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { UserAvatar } from '../components/common/UserAvatar';
import { BellIcon } from '../components/common/Icons';

const FILTER_TABS = [
  { key: 'all', label: 'All' },
  { key: 'pending', label: 'Pending' },
  { key: 'accepted', label: 'Accepted' },
  { key: 'rejected', label: 'Declined' },
];
const GROUPS = ['Today', 'Yesterday', 'Earlier'];

export function NotificationsPage() {
  const navigate = useNavigate();
  const {
    notifications,
    unreadNotificationCount,
    markNotificationRead,
    respondToInvitation,
    refreshInvitations,
    addToast,
  } = useGuildForge();

  const [filter, setFilter] = useState('all');
  const [busyId, setBusyId] = useState('');

  useEffect(() => {
    void refreshInvitations();
  }, [refreshInvitations]);

  const filtered = useMemo(() => {
    if (filter === 'all') return notifications;
    return notifications.filter((n) => n.status === filter);
  }, [notifications, filter]);

  async function handleRespond(invId, accept) {
    setBusyId(invId);
    try {
      await respondToInvitation(invId, accept);
    } catch (err) {
      addToast(err.message || 'Unable to update invitation.', 'neutral');
    } finally {
      setBusyId('');
    }
  }

  function handleOpenSquad(notif) {
    if (!notif.read) markNotificationRead(notif.id);
    if (notif.link) navigate(notif.link);
  }

  return (
    <AppLayout pageTitle="Notifications">
      <div className="space-y-6">
        {/* Header */}
        <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2.5">
              <h2
                className="text-2xl sm:text-3xl font-light text-[#F5F7F2]"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Squad <span className="text-[#C6F45B]">Invitations</span>
              </h2>
              <Badge tone="lime">{unreadNotificationCount} Pending</Badge>
            </div>
            <p className="text-sm text-[#A1AAA1] mt-1">
              Incoming squad invitations sent to you by squad leaders.
            </p>
          </div>

          <Button variant="secondary" size="sm" onClick={() => void refreshInvitations()}>
            Refresh
          </Button>
        </section>

        {/* Status Filter Pills */}
        <div className="flex flex-wrap items-center gap-2">
          {FILTER_TABS.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setFilter(tab.key)}
              className={`px-3.5 py-1.5 rounded-xl text-xs transition-colors cursor-pointer ${
                filter === tab.key
                  ? 'bg-[#C6F45B] text-[#050907] font-medium'
                  : 'bg-[#101812] border border-white/10 text-[#A1AAA1] hover:text-[#F5F7F2]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Grouped Invitations */}
        {filtered.length === 0 ? (
          <div className="forge-card rounded-2xl p-10 text-center space-y-3">
            <div className="w-11 h-11 rounded-2xl bg-[#151E17] border border-white/10 flex items-center justify-center mx-auto text-[#68736A]">
              <BellIcon className="w-5 h-5" />
            </div>
            <h3 className="text-base font-light text-[#F5F7F2]">
              {notifications.length === 0
                ? 'No squad invitations yet'
                : 'No invitations match this filter'}
            </h3>
            <p className="text-xs text-[#A1AAA1]">
              When a squad owner invites you to join their team, it will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {GROUPS.map((group) => {
              const items = filtered.filter((n) => n.group === group);
              if (items.length === 0) return null;
              return (
                <section key={group} className="space-y-3">
                  <h3 className="text-xs font-mono uppercase tracking-wider text-[#68736A]">
                    {group}
                  </h3>
                  <div className="space-y-2.5">
                    {items.map((notif) => {
                      const isPending = notif.status === 'pending';
                      const isBusy = busyId === notif.id;
                      const statusTone =
                        notif.status === 'accepted' || isPending ? 'lime' : 'neutral';

                      return (
                        <article
                          key={notif.id}
                          className={`forge-card rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                            isPending ? 'border-[#C6F45B]/35' : ''
                          }`}
                        >
                          <div className="flex items-start gap-3.5 min-w-0">
                            <UserAvatar
                              src={notif.squad?.logo || notif.inviter?.avatar}
                              initials={notif.squad?.initials || 'SQ'}
                              alt={notif.squad?.name || 'Squad'}
                              className="w-11 h-11 rounded-xl bg-[#151E17] border border-[#C6F45B]/35 shrink-0"
                              textClassName="text-xs font-mono text-[#C6F45B]"
                            />

                            <div className="min-w-0 space-y-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => handleOpenSquad(notif)}
                                  className="text-sm font-medium text-[#F5F7F2] hover:text-[#C6F45B] text-left cursor-pointer transition-colors"
                                >
                                  {notif.title}
                                </button>
                                <Badge tone={statusTone} className="capitalize">
                                  {notif.status === 'rejected' ? 'Declined' : notif.status}
                                </Badge>
                              </div>
                              <p className="text-xs text-[#A1AAA1]">{notif.description}</p>
                              <div className="text-[11px] font-mono text-[#68736A]">
                                {notif.actor} · {notif.timestamp}
                              </div>
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 shrink-0 self-end sm:self-center">
                            {isPending && (
                              <>
                                <Button
                                  variant="primary"
                                  size="sm"
                                  disabled={isBusy}
                                  onClick={() => handleRespond(notif.id, true)}
                                >
                                  {isBusy ? 'Processing...' : 'Accept'}
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  disabled={isBusy}
                                  onClick={() => handleRespond(notif.id, false)}
                                  className="text-red-300 hover:text-red-200 hover:bg-red-500/10"
                                >
                                  Decline
                                </Button>
                              </>
                            )}
                            <Button
                              variant="secondary"
                              size="sm"
                              onClick={() => handleOpenSquad(notif)}
                            >
                              View Squad
                            </Button>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
