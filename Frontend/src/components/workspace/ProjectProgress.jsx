import React from 'react';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';

export function ProjectProgress({
  project,
  completionPct,
  onToggleMilestone,
  onOpenAddMilestone,
}) {
  const milestones = project.milestones || [];
  const completedCount = milestones.filter((m) => m.completed).length;

  return (
    <section className="forge-card rounded-2xl p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3
            className="text-lg font-light text-[#F5F7F2]"
            style={{ fontFamily: 'var(--font-display)' }}
          >
            Project Progress &amp; Milestones
          </h3>
          <p className="text-xs text-[#A1AAA1] mt-0.5">
            {completedCount} of {milestones.length} milestones completed · Task completion{' '}
            <span className="text-[#C6F45B] font-mono">{completionPct}%</span>
          </p>
        </div>

        <Button variant="outlineLime" size="sm" onClick={onOpenAddMilestone}>
          + Add Milestone
        </Button>
      </div>

      {/* Overall progress bar */}
      <div className="space-y-1.5">
        <div className="flex justify-between text-xs">
          <span className="text-[#A1AAA1]">Overall Build Progress</span>
          <span className="font-mono text-[#C6F45B]">{completionPct}%</span>
        </div>
        <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
          <div
            className="h-full rounded-full bg-[#C6F45B] transition-all duration-300"
            style={{ width: `${completionPct}%` }}
          />
        </div>
      </div>

      {/* Milestone List */}
      <div className="space-y-2.5">
        {milestones.map((ms) => (
          <div
            key={ms.id}
            className="rounded-xl bg-[#0B100D] border border-white/10 px-4 py-3 flex items-center justify-between gap-3"
          >
            <label className="flex items-center gap-3 cursor-pointer min-w-0 flex-1">
              <input
                type="checkbox"
                checked={ms.completed}
                onChange={() => onToggleMilestone(project.id, ms.id)}
                className="w-4 h-4 accent-[#C6F45B] rounded shrink-0"
              />
              <span
                className={`text-sm truncate ${
                  ms.completed ? 'line-through text-[#68736A]' : 'text-[#F5F7F2]'
                }`}
              >
                {ms.title}
              </span>
            </label>

            <div className="flex items-center gap-2.5 shrink-0">
              <span className="text-xs font-mono text-[#68736A]">{ms.dueDate}</span>
              <Badge tone={ms.completed ? 'lime' : 'neutral'}>
                {ms.completed ? 'Done' : 'Upcoming'}
              </Badge>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
