import React, { useMemo, useState } from 'react';
import { Modal } from '../common/Modal';
import { Button } from '../common/Button';
import { OrbitSpinner } from '../common/Loaders';

function getOpenRoles(squad) {
  if (!squad) return [];
  const roles = squad.openRoles || squad.requiredRoles || [];
  return roles.filter((r) => {
    const slots = Number(r.slots ?? 1);
    const filled = Number(r.filledSlots ?? (r.status === 'Filled' ? slots : 0));
    return !r.isLeaderSlot && filled < slots;
  });
}

function InviteModalForm({
  developer,
  eligibleSquads,
  defaultSquadId = '',
  defaultRole = '',
  onClose,
  onInvite,
}) {
  const firstSquad =
    eligibleSquads.find((sq) => sq.id === defaultSquadId) || eligibleSquads[0] || null;
  const firstOpenRoles = getOpenRoles(firstSquad);
  const matchedDefaultRole =
    firstOpenRoles.find((r) => r.role === defaultRole)?.role || firstOpenRoles[0]?.role || '';

  const [selectedSquadId, setSelectedSquadId] = useState(firstSquad ? firstSquad.id : '');
  const [selectedRole, setSelectedRole] = useState(matchedDefaultRole);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const activeSquad = useMemo(() => {
    return eligibleSquads.find((sq) => sq.id === selectedSquadId) || firstSquad;
  }, [eligibleSquads, selectedSquadId, firstSquad]);

  const openRoleOptions = useMemo(() => getOpenRoles(activeSquad), [activeSquad]);

  function handleSquadChange(nextId) {
    setSelectedSquadId(nextId);
    setError('');
    const nextSquad = eligibleSquads.find((sq) => sq.id === nextId) || null;
    const nextRoles = getOpenRoles(nextSquad);
    setSelectedRole(nextRoles[0]?.role || '');
  }

  if (eligibleSquads.length === 0) {
    return (
      <div className="space-y-4">
        <p className="text-sm text-[#A1AAA1] leading-relaxed">
          You don&apos;t have an open squad you manage that {developer.fullName} can currently
          join (either you haven&apos;t created a squad yet, your squads are full, or they are
          already a member).
        </p>
        <div className="flex justify-end gap-2 pt-1">
          <Button variant="ghost" size="sm" onClick={onClose}>
            Close
          </Button>
          <Button variant="primary" size="sm" to="/squads/create" onClick={onClose}>
            + Create Squad
          </Button>
        </div>
      </div>
    );
  }

  const resolvedRole =
    openRoleOptions.find((r) => r.role === selectedRole)?.role || openRoleOptions[0]?.role || '';

  async function handleSubmit(e) {
    e.preventDefault();
    if (!activeSquad) return;
    if (!resolvedRole) {
      setError('This squad has no open roles yet. Open a role position in your squad first.');
      return;
    }

    setError('');
    setSubmitting(true);
    try {
      await onInvite(activeSquad.id, developer, resolvedRole);
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to send invitation.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div
          role="alert"
          className="rounded-xl bg-red-500/10 border border-red-500/30 px-3.5 py-2.5 text-xs text-red-300"
        >
          {error}
        </div>
      )}

      <div>
        <label htmlFor="invite-squad" className="block text-xs text-[#A1AAA1] mb-1.5">
          Select Squad
        </label>
        <select
          id="invite-squad"
          value={activeSquad?.id || ''}
          onChange={(e) => handleSquadChange(e.target.value)}
          className="w-full rounded-xl bg-[#0B100D] border border-white/10 px-3 py-2 text-sm text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none"
        >
          {eligibleSquads.map((sq) => (
            <option key={sq.id} value={sq.id}>
              {sq.name} ({sq.memberIds?.length || 1}/{sq.maximumMembers || sq.maxSize || 4}{' '}
              members)
            </option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="invite-role-select" className="block text-xs text-[#A1AAA1] mb-1.5">
          Open Role Position (Opened by Squad Leader)
        </label>
        {openRoleOptions.length === 0 ? (
          <div className="rounded-xl bg-[#0B100D] border border-amber-400/30 px-3.5 py-3 space-y-2 text-xs text-amber-200">
            <p>
              No open role positions are configured in <strong>{activeSquad?.name}</strong> yet.
              Open a role position in your squad before inviting builders.
            </p>
            {activeSquad?.id && (
              <Button
                variant="outlineLime"
                size="sm"
                to={`/squads/${activeSquad.id}`}
                onClick={onClose}
              >
                Open Role Positions in {activeSquad.name} →
              </Button>
            )}
          </div>
        ) : (
          <select
            id="invite-role-select"
            value={resolvedRole}
            onChange={(e) => {
              setSelectedRole(e.target.value);
              setError('');
            }}
            className="w-full rounded-xl bg-[#0B100D] border border-white/10 px-3 py-2 text-sm text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none"
          >
            {openRoleOptions.map((item) => {
              const slots = Number(item.slots ?? 1);
              const filled = Number(item.filledSlots ?? 0);
              return (
                <option key={item.role} value={item.role}>
                  {item.role} ({filled}/{slots} filled · Open)
                </option>
              );
            })}
          </select>
        )}
      </div>

      <div className="flex justify-end gap-2 pt-2">
        <Button variant="ghost" size="sm" onClick={onClose}>
          Cancel
        </Button>
        <Button
          type="submit"
          variant="primary"
          size="sm"
          disabled={submitting || openRoleOptions.length === 0}
        >
          {submitting ? (
            <span className="inline-flex items-center gap-2">
              <OrbitSpinner size="xs" tone="dark" />
              <span>Sending...</span>
            </span>
          ) : (
            'Send Invitation'
          )}
        </Button>
      </div>
    </form>
  );
}

export function InviteDeveloperModal({
  developer,
  squads = [],
  defaultSquadId = '',
  defaultRole = '',
  open,
  onClose,
  onInvite,
}) {
  const eligibleSquads = useMemo(() => {
    if (!developer) return [];
    return (squads || []).filter((sq) => {
      const canManage = Boolean(sq.isCreatedByMe || sq.myPermissionRole === 'Admin');
      if (!canManage) return false;
      const memberIds = sq.memberIds || [];
      if (memberIds.includes(developer.id)) return false;
      const max = sq.maximumMembers || sq.maxSize || 4;
      if (sq.isFull || sq.status === 'full' || sq.status === 'archived' || memberIds.length >= max) {
        return false;
      }
      return true;
    });
  }, [squads, developer]);

  if (!developer) return null;

  return (
    <Modal open={open} onClose={onClose} title={`Invite ${developer.fullName} to Squad`}>
      {open && (
        <InviteModalForm
          key={`${developer.id}-${defaultSquadId}-${defaultRole}-${eligibleSquads
            .map((s) => s.id)
            .join(',')}`}
          developer={developer}
          eligibleSquads={eligibleSquads}
          defaultSquadId={defaultSquadId}
          defaultRole={defaultRole}
          onClose={onClose}
          onInvite={onInvite}
        />
      )}
    </Modal>
  );
}
