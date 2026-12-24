import React, { useState } from 'react';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { OrbitSpinner } from '../common/Loaders';

function JoinRequestForm({ squad, onClose, onSubmit }) {
  const roles = squad.openRoles || squad.requiredRoles || [];
  const openRoles = roles.filter((r) => {
    const slots = r.slots ?? 1;
    const filled = r.filledSlots ?? (r.status === 'Filled' ? slots : 0);
    return filled < slots;
  });
  const defaultRole = openRoles[0]?.role || 'Collaborator';

  const [role, setRole] = useState(defaultRole);
  const [intro, setIntro] = useState('');
  const [motivation, setMotivation] = useState('');
  const [experience, setExperience] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!intro.trim() || !motivation.trim()) {
      setError('Please provide a short introduction and why you want to join.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      const ok = await onSubmit({
        squadId: squad.id,
        squadName: squad.name,
        role,
        intro: intro.trim(),
        motivation: motivation.trim(),
        experience: experience.trim(),
      });
      if (ok) onClose();
    } catch (err) {
      setError(err.message || 'Unable to submit join request.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="join-role" className="block text-xs text-[#A1AAA1] mb-1.5">
          Preferred Role
        </label>
        <select
          id="join-role"
          value={role}
          onChange={(e) => setRole(e.target.value)}
          className="w-full rounded-xl bg-[#0B100D] border border-white/10 px-3 py-2 text-sm text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none"
        >
          {openRoles.length > 0 ? (
            openRoles.map((r, i) => {
              const slots = r.slots ?? 1;
              const filled = r.filledSlots ?? 0;
              return (
                <option key={`${r.role}-${i}`} value={r.role}>
                  {r.role} ({filled}/{slots} filled)
                </option>
              );
            })
          ) : (
            <option value="Collaborator">Collaborator</option>
          )}
        </select>
      </div>

      <div>
        <label htmlFor="join-intro" className="block text-xs text-[#A1AAA1] mb-1.5">
          Short Introduction
        </label>
        <textarea
          id="join-intro"
          rows={2}
          value={intro}
          onChange={(e) => setIntro(e.target.value)}
          placeholder="Summarize your core stack and availability..."
          className="w-full rounded-xl bg-[#0B100D] border border-white/10 px-3 py-2 text-sm text-[#F5F7F2] placeholder:text-[#68736A] focus:border-[#C6F45B] focus:outline-none resize-none"
        />
      </div>

      <div>
        <label htmlFor="join-motivation" className="block text-xs text-[#A1AAA1] mb-1.5">
          Why do you want to join?
        </label>
        <textarea
          id="join-motivation"
          rows={2}
          value={motivation}
          onChange={(e) => setMotivation(e.target.value)}
          placeholder="What excites you about this project or squad?"
          className="w-full rounded-xl bg-[#0B100D] border border-white/10 px-3 py-2 text-sm text-[#F5F7F2] placeholder:text-[#68736A] focus:border-[#C6F45B] focus:outline-none resize-none"
        />
      </div>

      <div>
        <label htmlFor="join-exp" className="block text-xs text-[#A1AAA1] mb-1.5">
          Relevant Experience
        </label>
        <input
          id="join-exp"
          type="text"
          value={experience}
          onChange={(e) => setExperience(e.target.value)}
          placeholder="e.g. Shipped 2 React + Node.js apps"
          className="w-full rounded-xl bg-[#0B100D] border border-white/10 px-3 py-2 text-sm text-[#F5F7F2] placeholder:text-[#68736A] focus:border-[#C6F45B] focus:outline-none"
        />
      </div>

      {error && <p className="text-xs text-red-400">{error}</p>}

      <div className="pt-3 border-t border-white/10 flex justify-end gap-2.5">
        <Button variant="ghost" size="sm" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" variant="primary" size="sm" disabled={submitting}>
          {submitting ? (
            <span className="inline-flex items-center gap-2">
              <OrbitSpinner size="xs" tone="dark" />
              <span>Submitting...</span>
            </span>
          ) : (
            'Submit Request'
          )}
        </Button>
      </div>
    </form>
  );
}

export function JoinRequestModal({ squad, open, onClose, onSubmit }) {
  if (!squad) return null;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Request to Join ${squad.name}`}
      subtitle={`Project: ${squad.projectTitle}`}
    >
      <JoinRequestForm key={squad.id} squad={squad} onClose={onClose} onSubmit={onSubmit} />
    </Modal>
  );
}
