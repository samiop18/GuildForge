import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { TASK_PRIORITIES, TASK_STATUSES } from '../../data/tasks';

function AddTaskForm({ defaultStatus, members, projectId, onClose, onCreate }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [assigneeId, setAssigneeId] = useState(members[0]?.id || 'dev-me');
  const [priority, setPriority] = useState('Medium');
  const [dueDate, setDueDate] = useState('2026-12-28');
  const [status, setStatus] = useState(defaultStatus || 'TO DO');
  const [labelsText, setLabelsText] = useState('React, Frontend');
  const [error, setError] = useState('');

  function handleSubmit(e) {
    e.preventDefault();
    if (!title.trim()) {
      setError('Task title is required.');
      return;
    }
    const labels = labelsText
      .split(',')
      .map((l) => l.trim())
      .filter(Boolean);

    onCreate({
      projectId,
      title: title.trim(),
      description: description.trim() || 'No additional description provided.',
      assigneeId,
      priority,
      dueDate,
      status,
      labels,
    });
    onClose();
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="nt-title" className="block text-xs text-[#A1AAA1] mb-1.5">
          Task Title
        </label>
        <input
          id="nt-title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Build WebSocket reconnect handler"
          className="w-full rounded-xl bg-[#0B100D] border border-white/10 px-3 py-2 text-sm text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none"
        />
        {error && <p className="text-xs text-red-400 mt-1">{error}</p>}
      </div>

      <div>
        <label htmlFor="nt-desc" className="block text-xs text-[#A1AAA1] mb-1.5">
          Description
        </label>
        <textarea
          id="nt-desc"
          rows={3}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Acceptance criteria or implementation notes..."
          className="w-full rounded-xl bg-[#0B100D] border border-white/10 px-3 py-2 text-sm text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none resize-none"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div>
          <label htmlFor="nt-assignee" className="block text-xs text-[#A1AAA1] mb-1.5">
            Assignee
          </label>
          <select
            id="nt-assignee"
            value={assigneeId}
            onChange={(e) => setAssigneeId(e.target.value)}
            className="w-full rounded-xl bg-[#0B100D] border border-white/10 px-3 py-2 text-sm text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none"
          >
            {members.map((m) => (
              <option key={m.id} value={m.id}>
                {m.fullName}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="nt-priority" className="block text-xs text-[#A1AAA1] mb-1.5">
            Priority
          </label>
          <select
            id="nt-priority"
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            className="w-full rounded-xl bg-[#0B100D] border border-white/10 px-3 py-2 text-sm text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none"
          >
            {TASK_PRIORITIES.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div>
          <label htmlFor="nt-status" className="block text-xs text-[#A1AAA1] mb-1.5">
            Status
          </label>
          <select
            id="nt-status"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="w-full rounded-xl bg-[#0B100D] border border-white/10 px-3 py-2 text-sm text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none"
          >
            {TASK_STATUSES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="nt-due" className="block text-xs text-[#A1AAA1] mb-1.5">
            Due Date
          </label>
          <input
            id="nt-due"
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="w-full rounded-xl bg-[#0B100D] border border-white/10 px-3 py-2 text-sm text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label htmlFor="nt-labels" className="block text-xs text-[#A1AAA1] mb-1.5">
          Labels (comma-separated)
        </label>
        <input
          id="nt-labels"
          type="text"
          value={labelsText}
          onChange={(e) => setLabelsText(e.target.value)}
          className="w-full rounded-xl bg-[#0B100D] border border-white/10 px-3 py-2 text-sm text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none"
        />
      </div>

      <div className="pt-2 border-t border-white/10 flex justify-end gap-2">
        <Button variant="ghost" size="sm" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" variant="primary" size="sm">
          Create Task
        </Button>
      </div>
    </form>
  );
}

export function TaskModal({ open, onClose, defaultStatus, members, projectId, onCreate }) {
  return (
    <Modal open={open} onClose={onClose} title="Add New Task" subtitle="Added directly to the Kanban board.">
      <AddTaskForm
        key={`${defaultStatus}-${open}`}
        defaultStatus={defaultStatus}
        members={members}
        projectId={projectId}
        onClose={onClose}
        onCreate={onCreate}
      />
    </Modal>
  );
}
