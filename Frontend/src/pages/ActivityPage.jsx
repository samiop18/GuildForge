import React, { useState, useMemo } from 'react';
import { AppLayout } from '../layouts/AppLayout';
import { useGuildForge } from '../context/GuildForgeContext';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';

const ACTIVITY_FILTERS = ['All', 'Tasks', 'Members', 'Projects', 'Milestones'];

export function ActivityPage() {
  const { activities } = useGuildForge();
  const [filter, setFilter] = useState('All');

  const filtered = useMemo(() => {
    if (filter === 'All') return activities;
    return activities.filter((a) => a.type === filter);
  }, [activities, filter]);

  return (
    <AppLayout pageTitle="Activity Feed">
      <div className="space-y-6">
        <section className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2
              className="text-2xl sm:text-3xl font-light text-[#F5F7F2]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Ecosystem <span className="text-[#C6F45B]">Activity Feed</span>
            </h2>
            <p className="text-sm text-[#A1AAA1] mt-1">
              Track squad joins, task transitions, milestones, and workspace updates.
            </p>
          </div>
          <Badge tone="neutral">{filtered.length} Events</Badge>
        </section>

        <div className="flex flex-wrap items-center gap-2">
          {ACTIVITY_FILTERS.map((tab) => (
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

        <div className="space-y-3">
          {filtered.length === 0 ? (
            <div className="forge-card rounded-2xl p-8 text-center text-sm text-[#A1AAA1]">
              No activity entries for this category.
            </div>
          ) : (
            filtered.map((act) => (
              <article
                key={act.id}
                className="forge-card rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="flex items-start gap-3.5 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-[#151E17] border border-[#C6F45B]/35 flex items-center justify-center text-xs font-mono text-[#C6F45B] shrink-0">
                    {act.userInitials}
                  </div>
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-medium text-[#F5F7F2]">{act.userName}</span>
                      <span className="text-sm text-[#A1AAA1]">{act.description}</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#68736A]">
                      <Badge tone="elevated">{act.type}</Badge>
                      <span>{act.targetTitle}</span>
                      <span>·</span>
                      <span className="font-mono">{act.timestamp}</span>
                    </div>
                  </div>
                </div>

                {act.targetLink && (
                  <Button variant="secondary" size="sm" to={act.targetLink} className="shrink-0">
                    Open
                  </Button>
                )}
              </article>
            ))
          )}
        </div>
      </div>
    </AppLayout>
  );
}
