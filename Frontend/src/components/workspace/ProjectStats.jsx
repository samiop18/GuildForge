import React from 'react';

export function ProjectStats({ projectTasks }) {
  const total = projectTasks.length;
  const completed = projectTasks.filter((t) => t.status === 'COMPLETED').length;
  const inProgress = projectTasks.filter(
    (t) => t.status === 'IN PROGRESS' || t.status === 'IN REVIEW'
  ).length;
  const pending = projectTasks.filter((t) => t.status === 'TO DO').length;
  const completionPct = total > 0 ? Math.round((completed / total) * 100) : 0;

  const stats = [
    { label: 'Total Tasks', value: total, tone: 'text-[#F5F7F2]' },
    { label: 'Completed', value: completed, tone: 'text-[#C6F45B]' },
    { label: 'In Progress / Review', value: inProgress, tone: 'text-[#F5F7F2]' },
    { label: 'Pending (To Do)', value: pending, tone: 'text-[#A1AAA1]' },
  ];

  return (
    <section aria-label="Project task statistics" className="grid grid-cols-2 lg:grid-cols-5 gap-4">
      {stats.map((item) => (
        <div key={item.label} className="forge-card rounded-2xl p-4">
          <div className="text-xs text-[#A1AAA1]">{item.label}</div>
          <div className={`text-2xl font-mono mt-1 ${item.tone}`}>{item.value}</div>
        </div>
      ))}

      <div className="col-span-2 lg:col-span-1 forge-card rounded-2xl p-4 border-[#C6F45B]/30 flex flex-col justify-between">
        <div className="flex items-center justify-between text-xs">
          <span className="text-[#A1AAA1]">Completion</span>
          <span className="font-mono text-[#C6F45B]">{completionPct}%</span>
        </div>
        <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden mt-3">
          <div
            className="h-full rounded-full bg-[#C6F45B] transition-all duration-300"
            style={{ width: `${completionPct}%` }}
          />
        </div>
      </div>
    </section>
  );
}
