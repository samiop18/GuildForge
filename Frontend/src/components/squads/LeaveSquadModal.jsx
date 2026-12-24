import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { OrbitSpinner } from '../common/Loaders';

function LeaveSquadForm({ onClose, squad, currentUserId, otherMembers, onConfirmLeave }) {
  const [nextLeaderId, setNextLeaderId] = useState(otherMembers[0]?.id || '');
  const [submitting, setSubmitting] = useState(false);

  const isLeader = squad.leaderId === currentUserId || squad.isCreatedByMe;
  const needsHandover = isLeader && otherMembers.length > 0;

  async function handleConfirm(e) {
    e.preventDefault();
    setSubmitting(true);
    try {
      await onConfirmLeave(squad.id, needsHandover ? nextLeaderId : undefined);
      onClose();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleConfirm} className="space-y-4">
      <p className="text-sm text-[#A1AAA1] leading-relaxed">
        Leaving <strong className="text-[#F5F7F2]">{squad.name}</strong> removes you from the
        active squad roster.
      </p>

      {needsHandover && (
        <div className="rounded-xl bg-[#0B100D] border border-[#C6F45B]/25 p-3.5 space-y-2">
          <label htmlFor="leave-next-leader" className="block text-xs font-medium text-[#C6F45B]">
            Transfer Squad Ownership Before Leaving
          </label>
          <select
            id="leave-next-leader"
            value={nextLeaderId}
            onChange={(e) => setNextLeaderId(e.target.value)}
            className="w-full rounded-lg bg-[#101812] border border-white/10 px-3 py-2 text-sm text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none"
          >
            {otherMembers.map((member) => (
              <option key={member.id} value={member.id}>
                {member.fullName}
              </option>
            ))}
          </select>
        </div>
      )}

      {isLeader && otherMembers.length === 0 && (
        <div className="rounded-xl bg-red-500/10 border border-red-500/25 px-3.5 py-2.5 text-xs text-red-300">
          You are currently the only active member. Leaving will archive this squad.
        </div>
      )}

      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="ghost" size="sm" onClick={onClose}>
          Stay in Squad
        </Button>
        <Button
          type="submit"
          variant="secondary"
          size="sm"
          disabled={submitting}
          className="border-red-500/40 text-red-300 hover:bg-red-500/15 hover:border-red-400"
        >
          {submitting ? (
            <span className="inline-flex items-center gap-2">
              <OrbitSpinner size="xs" tone="lime" />
              <span>Leaving...</span>
            </span>
          ) : (
            'Leave Team'
          )}
        </Button>
      </div>
    </form>
  );
}

export function LeaveSquadModal({
  open,
  onClose,
  squad,
  currentUserId,
  otherMembers = [],
  onConfirmLeave,
}) {
  if (!squad) return null;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Leave ${squad.name}?`}
      subtitle="You can always re-apply later from Squad Discovery."
      maxWidth="max-w-md"
    >
      {open && (
        <LeaveSquadForm
          key={squad.id}
          onClose={onClose}
          squad={squad}
          currentUserId={currentUserId}
          otherMembers={otherMembers}
          onConfirmLeave={onConfirmLeave}
        />
      )}
    </Modal>
  );
}
