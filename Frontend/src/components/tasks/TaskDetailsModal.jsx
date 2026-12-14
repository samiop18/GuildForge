import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { Badge } from '../common/Badge';
import { TASK_PRIORITIES, TASK_STATUSES } from '../../data/tasks';

function TaskDetailsInner({
  task,
  members,
  onUpdate,
  onStatusChange,
  onDelete,
  onAddComment,
  onClose,
}) {
  const [editing, setEditing] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [commentText, setCommentText] = useState('');

  const [form, setForm] = useState({
    title: task.title,
    description: task.description,
    assigneeId: task.assigneeId,
    priority: task.priority,
    dueDate: task.dueDate,
  });

  const assignee = members.find((m) => m.id === task.assigneeId);

  function saveEdits(e) {
    e.preventDefault();
    if (!form.title.trim()) return;
    onUpdate(task.id, form);
    setEditing(false);
  }

  function handleCommentSubmit(e) {
    e.preventDefault();
    if (!commentText.trim()) return;
    onAddComment(task.id, commentText);
    setCommentText('');
  }

  return (
    <div className="space-y-5">
      {editing ? (
        <form onSubmit={saveEdits} className="space-y-3.5">
          <div>
            <label htmlFor="ed-t-title" className="block text-xs text-[#A1AAA1] mb-1">
              Title
            </label>
            <input
              id="ed-t-title"
              type="text"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              className="w-full rounded-xl bg-[#0B100D] border border-white/10 px-3 py-2 text-sm text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none"
            />
          </div>
          <div>
            <label htmlFor="ed-t-desc" className="block text-xs text-[#A1AAA1] mb-1">
              Description
            </label>
            <textarea
              id="ed-t-desc"
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="w-full rounded-xl bg-[#0B100D] border border-white/10 px-3 py-2 text-sm text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none resize-none"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <select
              value={form.assigneeId}
              onChange={(e) => setForm({ ...form, assigneeId: e.target.value })}
              className="rounded-xl bg-[#0B100D] border border-white/10 px-3 py-2 text-xs text-[#F5F7F2]"
            >
              {members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.fullName}
                </option>
              ))}
            </select>
            <select
              value={form.priority}
              onChange={(e) => setForm({ ...form, priority: e.target.value })}
              className="rounded-xl bg-[#0B100D] border border-white/10 px-3 py-2 text-xs text-[#F5F7F2]"
            >
              {TASK_PRIORITIES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
            <input
              type="date"
              value={form.dueDate}
              onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
              className="rounded-xl bg-[#0B100D] border border-white/10 px-3 py-2 text-xs text-[#F5F7F2]"
            />
          </div>
          <div className="flex justify-end gap-2">
            <Button variant="ghost" size="sm" onClick={() => setEditing(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm">
              Save
            </Button>
          </div>
        </form>
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="lime">{task.priority} Priority</Badge>
              <Badge tone="neutral">Due: {task.dueDate}</Badge>
              <Badge tone="neutral">Created: {task.createdAt}</Badge>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="secondary" size="sm" onClick={() => setEditing(true)}>
                Edit
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setConfirmDelete(true)}
                className="text-red-400 hover:text-red-300"
              >
                Delete
              </Button>
            </div>
          </div>

          <p className="text-sm text-[#A1AAA1] leading-relaxed">{task.description}</p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="rounded-xl bg-[#0B100D] border border-white/10 p-3">
              <div className="text-[#68736A]">Assignee</div>
              <div className="text-[#F5F7F2] font-medium mt-1">
                {assignee?.fullName || 'Unassigned'}
              </div>
            </div>
            <div className="rounded-xl bg-[#0B100D] border border-white/10 p-3">
              <div className="text-[#68736A] mb-1">Status</div>
              <select
                value={task.status}
                onChange={(e) => onStatusChange(task.id, e.target.value)}
                className="w-full rounded-lg bg-[#101812] border border-white/10 px-2.5 py-1 text-xs text-[#C6F45B] focus:outline-none"
              >
                {TASK_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {confirmDelete && (
            <div className="rounded-xl bg-red-500/10 border border-red-400/30 p-3.5 flex items-center justify-between gap-3 text-xs">
              <span className="text-red-200">Delete this task permanently?</span>
              <div className="flex gap-2">
                <Button variant="ghost" size="sm" onClick={() => setConfirmDelete(false)}>
                  Cancel
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => {
                    onDelete(task.id);
                    onClose();
                  }}
                >
                  Confirm Delete
                </Button>
              </div>
            </div>
          )}

          {/* Comments */}
          <div className="pt-3 border-t border-white/10 space-y-3">
            <div className="text-xs font-medium text-[#F5F7F2]">
              Comments ({task.comments?.length || 0})
            </div>

            <div className="space-y-2 max-h-36 overflow-y-auto">
              {(task.comments || []).map((c) => (
                <div
                  key={c.id}
                  className="rounded-xl bg-[#0B100D] border border-white/10 p-3 text-xs"
                >
                  <div className="flex justify-between text-[#68736A] mb-1">
                    <span className="text-[#F5F7F2] font-medium">{c.author}</span>
                    <span>{c.timestamp}</span>
                  </div>
                  <p className="text-[#A1AAA1]">{c.text}</p>
                </div>
              ))}
            </div>

            <form onSubmit={handleCommentSubmit} className="flex gap-2">
              <input
                type="text"
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Write a comment..."
                aria-label="Add task comment"
                className="flex-1 rounded-xl bg-[#0B100D] border border-white/10 px-3 py-2 text-xs text-[#F5F7F2] placeholder:text-[#68736A] focus:border-[#C6F45B] focus:outline-none"
              />
              <Button type="submit" variant="secondary" size="sm">
                Post
              </Button>
            </form>
          </div>

          {/* Activity History */}
          {task.history?.length > 0 && (
            <div className="pt-3 border-t border-white/10 space-y-1.5">
              <div className="text-xs font-medium text-[#F5F7F2]">History</div>
              <ul className="space-y-1 text-[11px] text-[#68736A]">
                {task.history.map((h, i) => (
                  <li key={`${h}-${i}`}>• {h}</li>
                ))}
              </ul>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export function TaskDetailsModal({
  task,
  open,
  onClose,
  members,
  onUpdate,
  onStatusChange,
  onDelete,
  onAddComment,
}) {
  if (!task) return null;

  return (
    <Modal open={open} onClose={onClose} title={task.title} maxWidth="max-w-xl">
      <TaskDetailsInner
        key={task.id}
        task={task}
        members={members}
        onUpdate={onUpdate}
        onStatusChange={onStatusChange}
        onDelete={onDelete}
        onAddComment={onAddComment}
        onClose={onClose}
      />
    </Modal>
  );
}
