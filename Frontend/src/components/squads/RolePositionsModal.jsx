import React, { useState } from 'react';
import { SKILL_KEYS } from '../../data/skillDimensions';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { OrbitSpinner } from '../common/Loaders';

function buildInitialRoles(squad) {
  const existing = (squad?.requiredRoles || squad?.openRoles || []).map((r) => ({
    role: r.role,
    skill: r.skill || 'Frontend',
    slots: Math.max(1, Number(r.slots) || 1),
    filledSlots: Math.max(0, Number(r.filledSlots) || (r.status === 'Filled' ? 1 : 0)),
    isLeaderSlot: Boolean(r.isLeaderSlot),
  }));

  if (!existing.some((r) => r.isLeaderSlot)) {
    existing.unshift({
      role: squad?.leaderRole || 'Squad Lead',
      skill: 'Frontend',
      slots: 1,
      filledSlots: 1,
      isLeaderSlot: true,
    });
  }

  return existing;
}

function RolePositionsForm({ squad, onClose, onSave }) {
  const maxMembers = squad.maximumMembers || squad.maxSize || 4;
  const minMembers = squad.minimumMembers ?? 2;
  const [roles, setRoles] = useState(() => buildInitialRoles(squad));
  const [newRoleTitle, setNewRoleTitle] = useState('');
  const [newRoleSkill, setNewRoleSkill] = useState('Backend');
  const [newRoleSlots, setNewRoleSlots] = useState(1);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const totalAllocated = roles.reduce((sum, r) => sum + (Number(r.slots) || 1), 0);
  const remainingSlots = Math.max(0, maxMembers - totalAllocated);
  const unnamedMinRemaining = Math.max(0, minMembers - totalAllocated);

  function updateRoleAt(index, updater) {
    setError('');
    setRoles((prev) =>
      prev.map((item, idx) => (idx === index ? updater(item) : item))
    );
  }

  function handleAddRole() {
    const trimmed = newRoleTitle.trim();
    if (!trimmed) {
      setError('Enter a role title to add.');
      return;
    }

    const requestedSlots = Math.max(1, Number(newRoleSlots) || 1);
    if (totalAllocated + requestedSlots > maxMembers) {
      setError(
        `Cannot add ${requestedSlots} slot(s). Only ${remainingSlots} slot(s) remaining in this ${maxMembers}-member squad.`
      );
      return;
    }

    const duplicateIdx = roles.findIndex(
      (r) => r.role.toLowerCase() === trimmed.toLowerCase()
    );
    if (duplicateIdx !== -1) {
      updateRoleAt(duplicateIdx, (item) => ({
        ...item,
        slots: item.slots + requestedSlots,
      }));
    } else {
      setRoles((prev) => [
        ...prev,
        {
          role: trimmed,
          skill: newRoleSkill,
          slots: requestedSlots,
          filledSlots: 0,
          isLeaderSlot: false,
        },
      ]);
    }

    setNewRoleTitle('');
    setNewRoleSlots(1);
    setError('');
  }

  function handleRemoveRole(index) {
    const target = roles[index];
    if (!target || target.isLeaderSlot || target.filledSlots > 0) return;
    setError('');
    setRoles((prev) => prev.filter((_, idx) => idx !== index));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    let finalRoles = roles.map((r) => ({
      role: r.role.trim(),
      skill: r.skill,
      slots: Math.max(1, Number(r.slots) || 1),
      filledSlots: r.filledSlots || 0,
      isLeaderSlot: Boolean(r.isLeaderSlot),
    }));

    if (newRoleTitle.trim()) {
      const pendingSlots = Math.max(1, Number(newRoleSlots) || 1);
      finalRoles.push({
        role: newRoleTitle.trim(),
        skill: newRoleSkill,
        slots: pendingSlots,
        filledSlots: 0,
        isLeaderSlot: false,
      });
    }

    if (finalRoles.some((r) => !r.role)) {
      setError('Every role position must have a title.');
      return;
    }

    const totalAfterSubmit = finalRoles.reduce((sum, r) => sum + r.slots, 0);
    if (totalAfterSubmit > maxMembers) {
      setError(
        `Total role slots (${totalAfterSubmit}) cannot exceed max squad size (${maxMembers}).`
      );
      return;
    }

    setSaving(true);
    setError('');
    try {
      await onSave(squad.id, { requiredRoles: finalRoles });
      onClose();
    } catch (err) {
      setError(err.message || 'Unable to update role positions.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="rounded-xl bg-[#0B100D] border border-white/10 px-4 py-3 flex flex-wrap items-center justify-between gap-2 text-xs">
        <span className="text-[#A1AAA1]">
          Named Role Slots:{' '}
          <strong className="font-mono text-[#F5F7F2]">
            {totalAllocated} / {maxMembers}
          </strong>{' '}
          <span className="text-[#68736A]">(Min {minMembers})</span>
        </span>
        <span className={remainingSlots > 0 ? 'font-mono text-[#C6F45B]' : 'font-mono text-[#68736A]'}>
          {unnamedMinRemaining > 0
            ? `${unnamedMinRemaining} min empty slot${unnamedMinRemaining === 1 ? '' : 's'} to name · ${remainingSlots} max left`
            : `${remainingSlots} optional slot${remainingSlots === 1 ? '' : 's'} left`}
        </span>
      </div>

      <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
        {roles.map((item, idx) => {
          const minForRole = Math.max(1, item.filledSlots || 0);
          const maxForThisRole = item.slots + remainingSlots;
          const isFilled = item.filledSlots >= item.slots;

          return (
            <div
              key={`${idx}-${item.isLeaderSlot ? 'lead' : 'role'}`}
              className={`rounded-xl border p-3 space-y-2.5 ${
                item.isLeaderSlot
                  ? 'bg-[#C6F45B]/8 border-[#C6F45B]/35'
                  : 'bg-[#0B100D] border-white/10'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-[11px] font-mono text-[#C6F45B]">
                    {item.isLeaderSlot ? 'Leader Slot (Synced)' : `Role #${idx}`}
                  </span>
                  <span
                    className={`text-[10px] font-mono px-2 py-0.5 rounded border ${
                      isFilled
                        ? 'border-white/15 text-[#A1AAA1] bg-[#101812]'
                        : 'border-[#C6F45B]/35 text-[#C6F45B] bg-[#C6F45B]/10'
                    }`}
                  >
                    {item.filledSlots}/{item.slots} {isFilled ? 'Filled' : 'Open'}
                  </span>
                </div>

                {!item.isLeaderSlot && (
                  <button
                    type="button"
                    disabled={item.filledSlots > 0}
                    onClick={() => handleRemoveRole(idx)}
                    title={
                      item.filledSlots > 0
                        ? 'Remove filled members from this role before deleting it'
                        : 'Remove role position'
                    }
                    className="text-xs text-[#68736A] hover:text-red-400 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer px-1.5"
                  >
                    Remove
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center">
                <input
                  type="text"
                  value={item.role}
                  disabled={item.isLeaderSlot}
                  onChange={(e) =>
                    updateRoleAt(idx, (prev) => ({ ...prev, role: e.target.value }))
                  }
                  placeholder="Role title"
                  aria-label={`Role ${idx + 1} title`}
                  className="sm:col-span-5 rounded-lg bg-[#101812] border border-white/10 px-2.5 py-1.5 text-xs text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none disabled:opacity-75"
                />

                <select
                  value={item.skill}
                  onChange={(e) =>
                    updateRoleAt(idx, (prev) => ({ ...prev, skill: e.target.value }))
                  }
                  aria-label={`Role ${idx + 1} skill axis`}
                  className="sm:col-span-3 rounded-lg bg-[#101812] border border-white/10 px-2 py-1.5 text-xs text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none"
                >
                  {SKILL_KEYS.map((sk) => (
                    <option key={sk} value={sk}>
                      {sk}
                    </option>
                  ))}
                </select>

                <div className="sm:col-span-4 flex items-center justify-between gap-2 rounded-lg bg-[#101812] border border-white/10 px-2 py-1">
                  <span className="text-[11px] text-[#68736A]">Slots</span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={item.slots <= minForRole}
                      onClick={() =>
                        updateRoleAt(idx, (prev) => ({
                          ...prev,
                          slots: Math.max(minForRole, prev.slots - 1),
                        }))
                      }
                      aria-label={`Decrease slots for ${item.role}`}
                      className="w-6 h-6 rounded bg-[#0B100D] border border-white/10 text-xs text-[#F5F7F2] hover:border-[#C6F45B]/50 disabled:opacity-35 cursor-pointer"
                    >
                      -
                    </button>
                    <span className="w-6 text-center font-mono text-xs text-[#F5F7F2]">
                      {item.slots}
                    </span>
                    <button
                      type="button"
                      disabled={item.slots >= maxForThisRole}
                      onClick={() =>
                        updateRoleAt(idx, (prev) => ({
                          ...prev,
                          slots: Math.min(maxForThisRole, prev.slots + 1),
                        }))
                      }
                      aria-label={`Increase slots for ${item.role}`}
                      className="w-6 h-6 rounded bg-[#0B100D] border border-white/10 text-xs text-[#F5F7F2] hover:border-[#C6F45B]/50 disabled:opacity-35 cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Add new role position */}
      <div className="rounded-xl bg-[#0B100D] border border-white/10 p-3.5 space-y-2.5">
        <div className="text-xs font-medium text-[#F5F7F2]">Add Role &amp; Slots</div>
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
          <input
            type="text"
            value={newRoleTitle}
            onChange={(e) => setNewRoleTitle(e.target.value)}
            placeholder="e.g. Backend Developer"
            aria-label="New role title"
            className="sm:col-span-5 rounded-lg bg-[#101812] border border-white/10 px-2.5 py-1.5 text-xs text-[#F5F7F2] placeholder:text-[#68736A] focus:border-[#C6F45B] focus:outline-none"
          />
          <select
            value={newRoleSkill}
            onChange={(e) => setNewRoleSkill(e.target.value)}
            aria-label="New role skill axis"
            className="sm:col-span-3 rounded-lg bg-[#101812] border border-white/10 px-2 py-1.5 text-xs text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none"
          >
            {SKILL_KEYS.map((sk) => (
              <option key={sk} value={sk}>
                {sk}
              </option>
            ))}
          </select>
          <input
            type="number"
            min={1}
            max={Math.max(1, remainingSlots)}
            value={newRoleSlots}
            onChange={(e) => setNewRoleSlots(e.target.value)}
            aria-label="Number of slots for new role"
            className="sm:col-span-2 rounded-lg bg-[#101812] border border-white/10 px-2 py-1.5 text-xs font-mono text-center text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none"
          />
          <Button
            type="button"
            variant="outlineLime"
            size="sm"
            disabled={remainingSlots === 0}
            onClick={handleAddRole}
            className="sm:col-span-2"
          >
            + Add
          </Button>
        </div>
      </div>

      {error && <p className="text-xs text-red-400">{error}</p>}

      <div className="pt-2 flex justify-end gap-2.5 border-t border-white/10">
        <Button variant="ghost" size="sm" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit" variant="primary" size="sm" disabled={saving}>
          {saving ? (
            <span className="inline-flex items-center gap-2">
              <OrbitSpinner size="xs" tone="dark" />
              <span>Saving Slots...</span>
            </span>
          ) : (
            'Save Role Positions'
          )}
        </Button>
      </div>
    </form>
  );
}

export function RolePositionsModal({ open, onClose, squad, onSave }) {
  if (!squad) return null;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={`Role Positions — ${squad.name}`}
      subtitle="Add open role positions and manage member slots. Your leader role keeps 1 slot automatically."
      maxWidth="max-w-xl"
    >
      <RolePositionsForm
        key={`${squad.id}-${squad.maximumMembers}-${squad.leaderRole}-${(squad.requiredRoles || []).length}`}
        squad={squad}
        onClose={onClose}
        onSave={onSave}
      />
    </Modal>
  );
}
