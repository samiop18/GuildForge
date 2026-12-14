import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppLayout } from '../layouts/AppLayout';
import { useGuildForge } from '../context/GuildForgeContext';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { BellIcon, CloseIcon } from '../components/common/Icons';

const FILTER_TABS = ['All', 'Unread', 'Invitations', 'Projects', 'Messages'];
const GROUPS = ['Today', 'Yesterday', 'Earlier'];

export function NotificationsPage() {
  const navigate = useNavigate();
  const {
    notifications,
    unreadNotificationCount,
    markNotificationRead,
    markAllNotificationsRead,
    deleteNotification,
  } = useGuildForge();

  const [filter, setFilter] = useState('All');

  const filtered = useMemo(() => {
    return notifications.filter((n) => {
      if (filter === 'Unread') return !n.read;
      if (filter === 'All') return true;
      return n.category === filter;
    });
  }, [notifications, filter]);

  function handleOpenNotification(notif) {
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
                Notifications <span className="text-[#C6F45B]">Center</span>
              </h2>
              <Badge tone="lime">{unreadNotificationCount} Unread</Badge>
            </div>
            <p className="text-sm text-[#A1AAA1] mt-1">
              Stay synced on squad invitations, task updates, and messages.
            </p>
          </div>

          <Button
            variant="secondary"
            size="sm"
            disabled={unreadNotificationCount === 0}
            onClick={markAllNotificationsRead}
          >
            Mark All as Read
          </Button>
        </section>

        {/* Filter Pills */}
        <div className="flex flex-wrap items-center gap-2">
          {FILTER_TABS.map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`px-3.5 py-1.5 rounded-xl text-xs transition-colors cursor-pointer ${
                filter === tab
                  ? 'bg-[#C6F45B] text-[#050907] font-medium'
                  : 'bg-[#101812] border border-white/10 text-[#A1AAA1] hover:text-[#F5F7F2]'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Grouped List */}
        {filtered.length === 0 ? (
          <div className="forge-card rounded-2xl p-8 text-center text-sm text-[#A1AAA1]">
            No notifications match the selected filter.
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
                    {items.map((notif) => (
                      <article
                        key={notif.id}
                        className={`forge-card rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                          !notif.read ? 'border-[#C6F45B]/35' : ''
                        }`}
                      >
                        <div className="flex items-start gap-3.5 min-w-0">
                          <div
                            className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 ${
                              !notif.read
                                ? 'bg-[#C6F45B]/15 border-[#C6F45B]/40 text-[#C6F45B]'
                                : 'bg-[#0B100D] border-white/10 text-[#68736A]'
                            }`}
                          >
                            <BellIcon className="w-4 h-4" />
                          </div>

                          <div className="min-w-0 space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleOpenNotification(notif)}
                                className="text-sm font-medium text-[#F5F7F2] hover:text-[#C6F45B] text-left cursor-pointer transition-colors"
                              >
                                {notif.title}
                              </button>
                              {!notif.read && (
                                <span className="w-2 h-2 rounded-full bg-[#C6F45B]" />
                              )}
                              <Badge tone="neutral">{notif.category}</Badge>
                            </div>
                            <p className="text-xs text-[#A1AAA1]">{notif.description}</p>
                            <div className="text-[11px] font-mono text-[#68736A]">
                              {notif.actor} · {notif.timestamp}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                          {!notif.read && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => markNotificationRead(notif.id)}
                            >
                              Mark Read
                            </Button>
                          )}
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => handleOpenNotification(notif)}
                          >
                            Open
                          </Button>
                          <button
                            type="button"
                            onClick={() => deleteNotification(notif.id)}
                            aria-label={`Delete notification ${notif.title}`}
                            className="p-2 rounded-lg text-[#68736A] hover:text-red-400 hover:bg-white/5 cursor-pointer"
                          >
                            <CloseIcon className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </article>
                    ))}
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
