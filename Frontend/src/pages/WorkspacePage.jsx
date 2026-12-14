import React, { useState, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { AppLayout } from '../layouts/AppLayout';
import { useGuildForge } from '../context/GuildForgeContext';
import { ProjectStats } from '../components/workspace/ProjectStats';
import { ProjectProgress } from '../components/workspace/ProjectProgress';
import { TeamMembers } from '../components/workspace/TeamMembers';
import { Badge } from '../components/common/Badge';
import { Button } from '../components/common/Button';
import { Modal } from '../components/common/Modal';
import { ArrowRightIcon } from '../components/common/Icons';

export function WorkspacePage() {
  const { projectId } = useParams();
  const navigate = useNavigate();
  const {
    userProfile,
    developers,
    workspaceProjects,
    tasks,
    activities,
    updateWorkspaceProject,
    addProjectMilestone,
    toggleMilestone,
  } = useGuildForge();

  const activeProject =
    workspaceProjects.find((p) => p.id === projectId) || workspaceProjects[0];

  const [activeTab, setActiveTab] = useState('overview');
  const [editOpen, setEditOpen] = useState(false);
  const [milestoneOpen, setMilestoneOpen] = useState(false);

  const [editForm, setEditForm] = useState({
    title: '',
    description: '',
    status: 'In Progress',
  });
  const [msForm, setMsForm] = useState({ title: '', dueDate: '' });

  const projectTasks = useMemo(
    () => tasks.filter((t) => t.projectId === activeProject?.id),
    [tasks, activeProject?.id]
  );

  const completionPct = useMemo(() => {
    if (!projectTasks.length) return 0;
    const done = projectTasks.filter((t) => t.status === 'COMPLETED').length;
    return Math.round((done / projectTasks.length) * 100);
  }, [projectTasks]);

  const members = useMemo(() => {
    if (!activeProject) return [];
    return activeProject.memberIds
      .map((id) => (id === 'dev-me' ? userProfile : developers.find((d) => d.id === id)))
      .filter(Boolean);
  }, [activeProject, userProfile, developers]);

  const projectActivities = useMemo(
    () => activities.filter((a) => !a.projectId || a.projectId === activeProject?.id).slice(0, 6),
    [activities, activeProject?.id]
  );

  if (!activeProject) {
    return (
      <AppLayout pageTitle="Workspace">
        <div className="forge-card rounded-2xl p-8 text-center">
          <p className="text-sm text-[#A1AAA1]">No workspace projects available.</p>
        </div>
      </AppLayout>
    );
  }

  function openEditModal() {
    setEditForm({
      title: activeProject.title,
      description: activeProject.description,
      status: activeProject.status,
    });
    setEditOpen(true);
  }

  function handleSaveProject(e) {
    e.preventDefault();
    if (!editForm.title.trim()) return;
    updateWorkspaceProject(activeProject.id, editForm);
    setEditOpen(false);
  }

  function handleCreateMilestone(e) {
    e.preventDefault();
    if (!msForm.title.trim()) return;
    addProjectMilestone(activeProject.id, {
      title: msForm.title.trim(),
      dueDate: msForm.dueDate || 'Jan 20, 2027',
    });
    setMsForm({ title: '', dueDate: '' });
    setMilestoneOpen(false);
  }

  return (
    <AppLayout pageTitle={`Workspace · ${activeProject.title}`}>
      <div className="space-y-6">
        {/* Project Switcher & Actions */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-[#68736A]">Project:</span>
            {workspaceProjects.map((proj) => (
              <button
                key={proj.id}
                type="button"
                onClick={() => navigate(`/workspace/${proj.id}`)}
                className={`px-3 py-1.5 rounded-xl text-xs border transition-colors cursor-pointer ${
                  proj.id === activeProject.id
                    ? 'bg-[#C6F45B]/15 border-[#C6F45B]/45 text-[#C6F45B] font-medium'
                    : 'bg-[#101812] border-white/10 text-[#A1AAA1] hover:text-[#F5F7F2]'
                }`}
              >
                {proj.title}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button variant="secondary" size="sm" onClick={openEditModal}>
              Edit Project
            </Button>
            <Button variant="primary" size="sm" to={`/workspace/${activeProject.id}/tasks`}>
              <span>Open Kanban Board</span>
              <ArrowRightIcon className="w-3.5 h-3.5" />
            </Button>
          </div>
        </div>

        {/* Project Overview Header */}
        <section className="forge-card rounded-2xl p-6 sm:p-7 space-y-5">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
            <div className="flex items-start gap-4">
              <div className="w-14 h-14 rounded-2xl bg-[#151E17] border border-[#C6F45B]/40 flex items-center justify-center text-lg font-mono font-medium text-[#C6F45B] shrink-0">
                {activeProject.initials}
              </div>
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2.5">
                  <h2
                    className="text-2xl sm:text-3xl font-light text-[#F5F7F2]"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    {activeProject.title}
                  </h2>
                  <Badge tone="lime" dot>
                    {activeProject.status}
                  </Badge>
                </div>
                <p className="text-sm text-[#A1AAA1] max-w-2xl leading-relaxed">
                  {activeProject.description}
                </p>
                <div className="flex flex-wrap items-center gap-4 text-xs text-[#68736A] pt-1">
                  <span>Owner: {activeProject.ownerName}</span>
                  <span>·</span>
                  <span>Created: {activeProject.createdAt}</span>
                  <span>·</span>
                  <span>Target: {activeProject.expectedCompletion}</span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5 lg:max-w-xs lg:justify-end">
              {activeProject.technologies.map((tech) => (
                <Badge key={tech} tone="elevated">
                  {tech}
                </Badge>
              ))}
            </div>
          </div>

          {/* Workspace Sub-Navigation */}
          <div className="pt-4 border-t border-white/10 flex flex-wrap items-center gap-2">
            {[
              { id: 'overview', label: 'Overview' },
              { id: 'tasks', label: 'Tasks', link: `/workspace/${activeProject.id}/tasks` },
              { id: 'team', label: 'Team' },
              { id: 'activity', label: 'Activity' },
              { id: 'settings', label: 'Project Settings' },
            ].map((tab) =>
              tab.link ? (
                <Link
                  key={tab.id}
                  to={tab.link}
                  className="px-3.5 py-1.5 rounded-xl text-xs bg-[#151E17] border border-white/10 text-[#A1AAA1] hover:text-[#C6F45B] hover:border-[#C6F45B]/40 transition-colors"
                >
                  {tab.label}
                </Link>
              ) : (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`px-3.5 py-1.5 rounded-xl text-xs transition-colors cursor-pointer ${
                    activeTab === tab.id
                      ? 'bg-[#C6F45B] text-[#050907] font-medium'
                      : 'bg-[#0B100D] border border-white/10 text-[#A1AAA1] hover:text-[#F5F7F2]'
                  }`}
                >
                  {tab.label}
                </button>
              )
            )}
          </div>
        </section>

        {/* Summary Stats */}
        <ProjectStats projectTasks={projectTasks} />

        {/* Tab Views */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7 space-y-6">
              <ProjectProgress
                project={activeProject}
                completionPct={completionPct}
                onToggleMilestone={toggleMilestone}
                onOpenAddMilestone={() => setMilestoneOpen(true)}
              />

              {/* Goals */}
              <section className="forge-card rounded-2xl p-6 space-y-3">
                <h3
                  className="text-lg font-light text-[#F5F7F2]"
                  style={{ fontFamily: 'var(--font-display)' }}
                >
                  Project Goals
                </h3>
                <ul className="space-y-2 text-sm text-[#A1AAA1]">
                  {activeProject.goals?.map((goal) => (
                    <li key={goal} className="flex items-start gap-2.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#C6F45B] mt-2 shrink-0" />
                      <span>{goal}</span>
                    </li>
                  ))}
                </ul>
              </section>
            </div>

            <div className="lg:col-span-5 space-y-6">
              {/* Recent Activity Compact */}
              <section className="forge-card rounded-2xl p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h3
                    className="text-lg font-light text-[#F5F7F2]"
                    style={{ fontFamily: 'var(--font-display)' }}
                  >
                    Recent Activity
                  </h3>
                  <Link to="/activity" className="text-xs text-[#C6F45B] hover:underline">
                    View All
                  </Link>
                </div>

                <div className="space-y-2.5">
                  {projectActivities.map((act) => (
                    <div
                      key={act.id}
                      className="rounded-xl bg-[#0B100D] border border-white/10 p-3 text-xs flex items-start gap-3"
                    >
                      <span className="w-7 h-7 rounded-lg bg-[#151E17] border border-[#C6F45B]/30 flex items-center justify-center font-mono text-[10px] text-[#C6F45B] shrink-0">
                        {act.userInitials}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-[#F5F7F2]">
                          <strong>{act.userName}</strong> {act.description}
                        </p>
                        <span className="text-[#68736A] mt-0.5 block">{act.timestamp}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              {/* Squad Shortcut */}
              <section className="forge-card rounded-2xl p-5 flex items-center justify-between gap-3">
                <div>
                  <div className="text-sm font-medium text-[#F5F7F2]">Manage Squad &amp; Roles</div>
                  <div className="text-xs text-[#A1AAA1] mt-0.5">
                    Review team coverage and open positions
                  </div>
                </div>
                <Button variant="secondary" size="sm" to={`/squads/${activeProject.squadId}`}>
                  Manage Team
                </Button>
              </section>
            </div>
          </div>
        )}

        {activeTab === 'team' && <TeamMembers members={members} ownerId={activeProject.ownerId} />}

        {activeTab === 'activity' && (
          <section className="forge-card rounded-2xl p-6 space-y-4">
            <h3
              className="text-lg font-light text-[#F5F7F2]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Workspace Activity Log
            </h3>
            <div className="space-y-2.5">
              {projectActivities.map((act) => (
                <div
                  key={act.id}
                  className="rounded-xl bg-[#0B100D] border border-white/10 p-3.5 text-xs flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3">
                    <span className="w-8 h-8 rounded-lg bg-[#151E17] border border-[#C6F45B]/30 flex items-center justify-center font-mono text-[#C6F45B]">
                      {act.userInitials}
                    </span>
                    <div>
                      <span className="text-[#F5F7F2] font-medium">{act.userName}</span>{' '}
                      <span className="text-[#A1AAA1]">{act.description}</span>
                    </div>
                  </div>
                  <span className="font-mono text-[#68736A] shrink-0">{act.timestamp}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {activeTab === 'settings' && (
          <section className="forge-card rounded-2xl p-6 space-y-4 max-w-2xl">
            <h3
              className="text-lg font-light text-[#F5F7F2]"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Quick Project Status
            </h3>
            <div className="flex flex-wrap gap-2.5">
              {['Planning', 'In Progress', 'Active Sprint', 'Completed'].map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => updateWorkspaceProject(activeProject.id, { status: st })}
                  className={`px-3.5 py-2 rounded-xl text-xs border cursor-pointer transition-colors ${
                    activeProject.status === st
                      ? 'bg-[#C6F45B] text-[#050907] border-[#C6F45B] font-medium'
                      : 'bg-[#0B100D] border-white/10 text-[#A1AAA1] hover:text-[#F5F7F2]'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Edit Project Modal */}
      <Modal open={editOpen} onClose={() => setEditOpen(false)} title="Edit Project Workspace">
        <form onSubmit={handleSaveProject} className="space-y-4">
          <div>
            <label htmlFor="wp-title" className="block text-xs text-[#A1AAA1] mb-1.5">
              Project Name
            </label>
            <input
              id="wp-title"
              type="text"
              value={editForm.title}
              onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
              className="w-full rounded-xl bg-[#0B100D] border border-white/10 px-3 py-2 text-sm text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="wp-desc" className="block text-xs text-[#A1AAA1] mb-1.5">
              Description
            </label>
            <textarea
              id="wp-desc"
              rows={3}
              value={editForm.description}
              onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
              className="w-full rounded-xl bg-[#0B100D] border border-white/10 px-3 py-2 text-sm text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none resize-none"
            />
          </div>
          <div>
            <label htmlFor="wp-status" className="block text-xs text-[#A1AAA1] mb-1.5">
              Project Status
            </label>
            <select
              id="wp-status"
              value={editForm.status}
              onChange={(e) => setEditForm({ ...editForm, status: e.target.value })}
              className="w-full rounded-xl bg-[#0B100D] border border-white/10 px-3 py-2 text-sm text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none"
            >
              <option value="Planning">Planning</option>
              <option value="In Progress">In Progress</option>
              <option value="Active Sprint">Active Sprint</option>
              <option value="Completed">Completed</option>
            </select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" size="sm" onClick={() => setEditOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm">
              Save Changes
            </Button>
          </div>
        </form>
      </Modal>

      {/* Add Milestone Modal */}
      <Modal open={milestoneOpen} onClose={() => setMilestoneOpen(false)} title="Add Milestone">
        <form onSubmit={handleCreateMilestone} className="space-y-4">
          <div>
            <label htmlFor="ms-title" className="block text-xs text-[#A1AAA1] mb-1.5">
              Milestone Title
            </label>
            <input
              id="ms-title"
              type="text"
              value={msForm.title}
              onChange={(e) => setMsForm({ ...msForm, title: e.target.value })}
              placeholder="e.g. Ship WebSocket Relay"
              className="w-full rounded-xl bg-[#0B100D] border border-white/10 px-3 py-2 text-sm text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="ms-date" className="block text-xs text-[#A1AAA1] mb-1.5">
              Target Date
            </label>
            <input
              id="ms-date"
              type="text"
              value={msForm.dueDate}
              onChange={(e) => setMsForm({ ...msForm, dueDate: e.target.value })}
              placeholder="e.g. Jan 05, 2027"
              className="w-full rounded-xl bg-[#0B100D] border border-white/10 px-3 py-2 text-sm text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none"
            />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="ghost" size="sm" onClick={() => setMilestoneOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm">
              Add Milestone
            </Button>
          </div>
        </form>
      </Modal>
    </AppLayout>
  );
}
