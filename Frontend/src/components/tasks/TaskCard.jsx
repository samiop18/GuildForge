import React from 'react';
import { Badge } from '../common/Badge';
import { TASK_STATUSES } from '../../data/tasks';

const PRIORITY_STYLES = {
  Low: 'bg-white/5 text-[#A1AAA1] border-white/10',
  Medium: 'bg-[#151E17] text-[#F5F7F2] border-white/15',
  High: 'bg-[#C6F45B]/12 text-[#C6F45B] border-[#C6F45B]/30',
  Urgent: 'bg-amber-500/15 text-amber-300 border-amber-400/35',
};

export function TaskCard({ task, assignee, onOpenDetails, onStatusChange }) {
  return (
    <article className="rounded-xl bg-[#0B100D] border border-white/10 hover:border-[#C6F45B]/35 p-4 space-y-3 transition-colors">
      <div className="flex items-start justify-between gap-2">
        <span
          className={`px-2 py-0.5 rounded-full text-[10px] border font-mono ${
            PRIORITY_STYLES[task.priority] || PRIORITY_STYLES.Medium
          }`}
        >
          {task.priority}
        </span>

        <select
          aria-label={`Change status for ${task.title}`}
          value={task.status}
          onChange={(e) => onStatusChange(task.id, e.target.value)}
          className="rounded-lg bg-[#101812] border border-white/10 px-2 py-0.5 text-[10px] font-mono text-[#A1AAA1] focus:border-[#C6F45B] focus:outline-none cursor-pointer"
        >
          {TASK_STATUSES.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>
      </div>

      <button
        type="button"
        onClick={() => onOpenDetails(task)}
        className="text-left w-full group cursor-pointer"
      >
        <h4 className="text-sm font-medium text-[#F5F7F2] group-hover:text-[#C6F45B] transition-colors leading-snug">
          {task.title}
        </h4>
        <p className="text-xs text-[#A1AAA1] mt-1.5 line-clamp-2 leading-relaxed">
          {task.description}
        </p>
      </button>

      {task.labels?.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {task.labels.map((label) => (
            <Badge key={label} tone="elevated" className="text-[10px] px-2 py-0">
              {label}
            </Badge>
          ))}
        </div>
      )}

      <div className="pt-2.5 border-t border-white/10 flex items-center justify-between gap-2 text-[11px] text-[#68736A]">
        <div className="flex items-center gap-2 min-w-0">
          <span className="w-6 h-6 rounded-md bg-[#151E17] border border-[#C6F45B]/30 flex items-center justify-center font-mono text-[10px] text-[#C6F45B] shrink-0">
            {assignee?.initials || 'UN'}
          </span>
          <span className="truncate text-[#A1AAA1]">{assignee?.fullName || 'Unassigned'}</span>
        </div>

        <div className="flex items-center gap-2 font-mono shrink-0">
          {task.comments?.length > 0 && <span>💬 {task.comments.length}</span>}
          <span>{task.dueDate}</span>
        </div>
      </div>
    </article>
  );
}
