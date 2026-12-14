import React, { useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { AppLayout } from '../layouts/AppLayout';
import { useGuildForge } from '../context/GuildForgeContext';
import { TASK_STATUSES, TASK_PRIORITIES } from '../data/tasks';
import { TaskCard } from '../components/tasks/TaskCard';
import { TaskModal } from '../components/tasks/TaskModal';
import { TaskDetailsModal } from '../components/tasks/TaskDetailsModal';
import { Button } from '../components/common/Button';
import { Badge } from '../components/common/Badge';
import { SearchIcon } from '../components/common/Icons';

export function TasksPage() {
  const { projectId } = useParams();
  const {
    userProfile,
    developers,
    workspaceProjects,
    tasks,
    createTask,
    updateTask,
    changeTaskStatus,
    deleteTask,
    addTaskComment,
  } = useGuildForge();

  const project =
    workspaceProjects.find((p) => p.id === projectId) || workspaceProjects[0];

  const [search, setSearch] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('All');
  const [assigneeFilter, setAssigneeFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  const [addOpen, setAddOpen] = useState(false);
  const [addStatus, setAddStatus] = useState('TO DO');
  const [selectedTaskId, setSelectedTaskId] = useState(null);

  const members = useMemo(() => {
    if (!project) return [userProfile];
    return project.memberIds
      .map((id) => (id === 'dev-me' ? userProfile : developers.find((d) => d.id === id)))
      .filter(Boolean);
  }, [project, userProfile, developers]);

  const projectTasks = useMemo(
    () => tasks.filter((t) => t.projectId === project?.id),
    [tasks, project?.id]
  );

  const filteredTasks = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projectTasks.filter((t) => {
      if (q && !`${t.title} ${t.description}`.toLowerCase().includes(q)) return false;
      if (priorityFilter !== 'All' && t.priority !== priorityFilter) return false;
      if (assigneeFilter !== 'All' && t.assigneeId !== assigneeFilter) return false;
      if (statusFilter !== 'All' && t.status !== statusFilter) return false;
      return true;
    });
  }, [projectTasks, search, priorityFilter, assigneeFilter, statusFilter]);

  const completedCount = projectTasks.filter((t) => t.status === 'COMPLETED').length;
  const completionPct =
    projectTasks.length > 0 ? Math.round((completedCount / projectTasks.length) * 100) : 0;

  const selectedTask = tasks.find((t) => t.id === selectedTaskId) || null;

  function clearFilters() {
    setSearch('');
    setPriorityFilter('All');
    setAssigneeFilter('All');
    setStatusFilter('All');
  }

  return (
    <AppLayout
      pageTitle={`${project?.title || 'Project'} · Kanban`}
      searchQuery={search}
      onSearchChange={setSearch}
    >
      <div className="space-y-6">
        {/* Header */}
        <section className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <Link
              to={`/workspace/${project?.id}`}
              className="text-xs text-[#A1AAA1] hover:text-[#C6F45B] transition-colors"
            >
              ← Back to {project?.title} Overview
            </Link>
            <div className="flex flex-wrap items-center gap-3 mt-2">
              <h2
                className="text-2xl sm:text-3xl font-light text-[#F5F7F2]"
                style={{ fontFamily: 'var(--font-display)' }}
              >
                Kanban <span className="text-[#C6F45B]">Task Board</span>
              </h2>
              <Badge tone="lime">{completionPct}% Complete</Badge>
            </div>
          </div>

          <Button
            variant="primary"
            size="md"
            onClick={() => {
              setAddStatus('TO DO');
              setAddOpen(true);
            }}
          >
            + Add Task
          </Button>
        </section>

        {/* Filters */}
        <section className="forge-card rounded-2xl p-4 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
          <div className="relative flex-1">
            <SearchIcon className="w-4 h-4 text-[#68736A] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search tasks by title or description..."
              aria-label="Search tasks"
              className="w-full rounded-xl bg-[#0B100D] border border-white/10 pl-10 pr-3 py-2 text-xs sm:text-sm text-[#F5F7F2] placeholder:text-[#68736A] focus:border-[#C6F45B] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              aria-label="Filter by priority"
              className="rounded-xl bg-[#0B100D] border border-white/10 px-3 py-2 text-xs text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none"
            >
              <option value="All">Priority: All</option>
              {TASK_PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>

            <select
              value={assigneeFilter}
              onChange={(e) => setAssigneeFilter(e.target.value)}
              aria-label="Filter by assignee"
              className="rounded-xl bg-[#0B100D] border border-white/10 px-3 py-2 text-xs text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none"
            >
              <option value="All">Assignee: All</option>
              {members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.fullName}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by status"
              className="rounded-xl bg-[#0B100D] border border-white/10 px-3 py-2 text-xs text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none"
            >
              <option value="All">Status: All</option>
              {TASK_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={clearFilters}
              className="text-xs text-[#C6F45B] hover:underline px-2 cursor-pointer"
            >
              Clear Filters
            </button>
          </div>
        </section>

        {/* 4-Column Kanban Board */}
        <section
          aria-label="Kanban board"
          className="flex xl:grid xl:grid-cols-4 gap-4 overflow-x-auto pb-4"
        >
          {TASK_STATUSES.map((colStatus) => {
            const colTasks = filteredTasks.filter((t) => t.status === colStatus);
            return (
              <div
                key={colStatus}
                className="min-w-[290px] xl:min-w-0 flex-1 rounded-2xl bg-[#101812] border border-white/10 p-4 flex flex-col gap-3.5"
              >
                <div className="flex items-center justify-between pb-2 border-b border-white/10">
                  <div className="flex items-center gap-2">
                    <span
                      className={`w-2 h-2 rounded-full ${
                        colStatus === 'COMPLETED'
                          ? 'bg-[#C6F45B]'
                          : colStatus === 'IN PROGRESS' || colStatus === 'IN REVIEW'
                            ? 'bg-[#A8D83E]/70'
                            : 'bg-[#68736A]'
                      }`}
                    />
                    <h3 className="text-xs font-mono tracking-wider text-[#F5F7F2]">
                      {colStatus}
                    </h3>
                    <span className="px-1.5 py-0.5 rounded bg-white/5 text-[10px] font-mono text-[#A1AAA1]">
                      {colTasks.length}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setAddStatus(colStatus);
                      setAddOpen(true);
                    }}
                    className="text-xs text-[#C6F45B] hover:underline cursor-pointer"
                  >
                    + Add
                  </button>
                </div>

                <div className="space-y-3 flex-1">
                  {colTasks.length === 0 ? (
                    <div className="rounded-xl border border-dashed border-white/10 p-5 text-center text-xs text-[#68736A]">
                      No tasks in {colStatus}
                    </div>
                  ) : (
                    colTasks.map((task) => (
                      <TaskCard
                        key={task.id}
                        task={task}
                        assignee={members.find((m) => m.id === task.assigneeId)}
                        onOpenDetails={(t) => setSelectedTaskId(t.id)}
                        onStatusChange={changeTaskStatus}
                      />
                    ))
                  )}
                </div>
              </div>
            );
          })}
        </section>
      </div>

      <TaskModal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        defaultStatus={addStatus}
        members={members}
        projectId={project?.id}
        onCreate={createTask}
      />

      <TaskDetailsModal
        task={selectedTask}
        open={Boolean(selectedTask)}
        onClose={() => setSelectedTaskId(null)}
        members={members}
        onUpdate={updateTask}
        onStatusChange={changeTaskStatus}
        onDelete={deleteTask}
        onAddComment={addTaskComment}
      />
    </AppLayout>
  );
}
