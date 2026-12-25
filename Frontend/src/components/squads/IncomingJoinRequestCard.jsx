import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';
import { UserAvatar } from '../common/UserAvatar';

const PENDING_ROLE_LABEL = 'Pending Leader Assignment';
const CUSTOM_ROLE_OPT = '__custom_assign__';

const QUICK_ROLE_SUGGESTIONS = [
  'Frontend Engineer',
  'Backend Architect',
  'AI/ML Engineer',
  'UI/UX Designer',
  'DevOps Engineer',
  'AI-Native Builder',
  'Full-Stack Developer',
];

export function IncomingJoinRequestCard({
  request,
  openRoles: openRolesProp,
  showSquadInfo = true,
  onAccept,
  onReject,
}) {
  const openRoles = useMemo(() => {
    const raw = openRolesProp ?? request.squad?.openRoles ?? [];
    return raw.filter((r) => {
      const slots = Number(r.slots ?? 1);
      const filled = Number(r.filledSlots ?? (r.status === 'Filled' ? slots : 0));
      return !r.isLeaderSlot && filled < slots;
    });
  }, [openRolesProp, request.squad?.openRoles]);

  const needsLeaderRoleAssignment =
    !request.role ||
    request.role === PENDING_ROLE_LABEL ||
    openRoles.length === 0;

  const matchingOpenRole = openRoles.find(
    (r) => r.role.toLowerCase() === (request.role || '').toLowerCase()
  );

  const [roleChoice, setRoleChoice] = useState(() => {
    if (matchingOpenRole) return matchingOpenRole.role;
    if (openRoles.length > 0) return openRoles[0].role;
    return CUSTOM_ROLE_OPT;
  });

  const [customRoleInput, setCustomRoleInput] = useState(() => {
    if (request.role && request.role !== PENDING_ROLE_LABEL) return request.role;
    return request.applicant?.specialization || '';
  });

  const [busyAction, setBusyAction] = useState('');
  const [error, setError] = useState('');

  const isPending = request.status === 'pending';
  const resolvedAssignedRole =
    roleChoice === CUSTOM_ROLE_OPT ? customRoleInput.trim() : roleChoice.trim();

  async function handleAccept() {
    if (!resolvedAssignedRole) {
      setError('Assign a role position before accepting this applicant.');
      return;
    }
    setError('');
    setBusyAction('accept');
    try {
      await onAccept(request.squadId, request.id, resolvedAssignedRole);
    } catch (err) {
      setError(err.message || 'Unable to accept join request.');
    } finally {
      setBusyAction('');
    }
  }

  async function handleReject() {
    setError('');
    setBusyAction('reject');
    try {
      await onReject(request.squadId, request.id);
    } catch (err) {
      setError(err.message || 'Unable to reject join request.');
    } finally {
      setBusyAction('');
    }
  }

  const applicantName = request.applicant?.fullName || 'Applicant';
  const applicantUsername = request.applicant?.username;

  return (
    <article
      className={`rounded-2xl bg-[#0B100D] border p-4 sm:p-5 space-y-3.5 ${
        isPending ? 'border-[#C6F45B]/30' : 'border-white/10'
      }`}
    >
      {/* Top Header: Applicant + Squad */}
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div className="flex items-start gap-3 min-w-0">
          <UserAvatar
            src={request.applicant?.avatar}
            initials={
              applicantName
                .split(/\s+/)
                .map((w) => w[0])
                .join('')
                .slice(0, 2)
                .toUpperCase() || 'DV'
            }
            alt={`${applicantName} avatar`}
            className="w-11 h-11 rounded-xl bg-[#151E17] border border-[#C6F45B]/35 shrink-0"
            textClassName="text-xs font-mono text-[#C6F45B]"
          />

          <div className="min-w-0 space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-medium text-[#F5F7F2]">{applicantName}</span>
              {applicantUsername && (
                <Link
                  to={`/profile/${applicantUsername}`}
                  className="text-xs font-mono text-[#A1AAA1] hover:text-[#C6F45B]"
                >
                  @{applicantUsername}
                </Link>
              )}
              <Badge tone={isPending || request.status === 'accepted' ? 'lime' : 'neutral'} className="capitalize">
                {request.status}
              </Badge>
            </div>

            {showSquadInfo && request.squad?.name && (
              <div className="text-xs text-[#A1AAA1]">
                Squad:{' '}
                <Link
                  to={`/squads/${request.squadId}`}
                  className="text-[#C6F45B] hover:underline font-medium"
                >
                  {request.squad.name}
                </Link>
                {request.squad.projectTitle && (
                  <span className="text-[#68736A]"> · {request.squad.projectTitle}</span>
                )}
              </div>
            )}

            <div className="text-xs text-[#C6F45B]">
              {request.role === PENDING_ROLE_LABEL
                ? 'Requested to join (role to be assigned by leader)'
                : `Requested Role: ${request.role}`}
            </div>
          </div>
        </div>

        {request.applicant?.university && (
          <span className="text-[11px] text-[#A1AAA1] shrink-0">
            {request.applicant.university}
          </span>
        )}
      </div>

      {/* Intro & Motivation */}
      <div className="space-y-1 text-xs">
        <p className="text-[#F5F7F2]/90 leading-relaxed">{request.intro}</p>
        {request.motivation && (
          <p className="text-[#A1AAA1] leading-relaxed">{request.motivation}</p>
        )}
        {request.experience && (
          <p className="text-[#68736A]">Experience: {request.experience}</p>
        )}
      </div>

      {/* Leader Role Assignment + Accept / Reject Actions */}
      {isPending && (
        <div className="pt-3 border-t border-white/10 space-y-3">
          <div className="space-y-1.5">
            <label className="block text-[11px] font-mono uppercase tracking-wider text-[#A1AAA1]">
              {needsLeaderRoleAssignment
                ? 'Assign Role Position (Leader Required)'
                : 'Confirm or Assign Role Position'}
            </label>

            {openRoles.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <select
                  value={roleChoice}
                  onChange={(e) => {
                    setRoleChoice(e.target.value);
                    setError('');
                  }}
                  aria-label="Assign role position"
                  className="w-full rounded-xl bg-[#101812] border border-white/12 px-3 py-2 text-xs text-[#F5F7F2] focus:border-[#C6F45B] focus:outline-none"
                >
                  {openRoles.map((r) => (
                    <option key={r.role} value={r.role}>
                      {r.role} ({r.filledSlots ?? 0}/{r.slots ?? 1} filled · Open)
                    </option>
                  ))}
                  <option value={CUSTOM_ROLE_OPT}>Assign Custom Role...</option>
                </select>

                {roleChoice === CUSTOM_ROLE_OPT && (
                  <input
                    type="text"
                    value={customRoleInput}
                    onChange={(e) => {
                      setCustomRoleInput(e.target.value);
                      setError('');
                    }}
                    list={`role-presets-${request.id}`}
                    placeholder="Enter role title..."
                    aria-label="Custom role assignment"
                    className="w-full rounded-xl bg-[#101812] border border-white/12 px-3 py-2 text-xs text-[#F5F7F2] placeholder:text-[#68736A] focus:border-[#C6F45B] focus:outline-none"
                  />
                )}
              </div>
            ) : (
              <input
                type="text"
                value={customRoleInput}
                onChange={(e) => {
                  setCustomRoleInput(e.target.value);
                  setError('');
                }}
                list={`role-presets-${request.id}`}
                placeholder="Assign role (e.g. Frontend Engineer, Backend Architect)..."
                aria-label="Assign role to applicant"
                className="w-full rounded-xl bg-[#101812] border border-white/12 px-3 py-2 text-xs text-[#F5F7F2] placeholder:text-[#68736A] focus:border-[#C6F45B] focus:outline-none"
              />
            )}

            <datalist id={`role-presets-${request.id}`}>
              {QUICK_ROLE_SUGGESTIONS.map((preset) => (
                <option key={preset} value={preset} />
              ))}
            </datalist>
          </div>

          {error && <p className="text-xs text-red-400">{error}</p>}

          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="primary"
              size="sm"
              disabled={Boolean(busyAction)}
              onClick={handleAccept}
            >
              {busyAction === 'accept' ? 'Accepting...' : 'Accept Request'}
            </Button>
            <Button
              variant="ghost"
              size="sm"
              disabled={Boolean(busyAction)}
              onClick={handleReject}
              className="text-red-300 hover:text-red-200 hover:bg-red-500/10"
            >
              {busyAction === 'reject' ? 'Rejecting...' : 'Reject'}
            </Button>
            {applicantUsername && (
              <Button
                variant="secondary"
                size="sm"
                to={`/profile/${applicantUsername}`}
                className="ml-auto"
              >
                View Profile
              </Button>
            )}
          </div>
        </div>
      )}
    </article>
  );
}
