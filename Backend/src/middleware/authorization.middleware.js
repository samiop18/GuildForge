import { Invitation } from '../models/Invitation.js';
import { Squad } from '../models/Squad.js';
import { ApiError } from '../utils/ApiError.js';
import { asyncHandler } from '../utils/asyncHandler.js';

export const PERMISSIONS = {
  PROFILE_READ_PRIVATE: 'profile:read_private',
  PROFILE_WRITE_OWN: 'profile:write_own',
  SKILLS_WRITE_OWN: 'skills:write_own',
  PORTFOLIO_WRITE_OWN: 'portfolio:write_own',
  SQUAD_CREATE: 'squad:create',
  SQUAD_DISCOVER: 'squad:discover',
  SQUAD_JOIN_REQUEST: 'squad:join_request',
  SQUAD_MANAGE_OWN: 'squad:manage_own',
  SQUAD_DELETE_OWN: 'squad:delete_own',
  SQUAD_INVITE: 'squad:invite',
  GITHUB_CONNECT: 'github:connect',
  GITHUB_SYNC: 'github:sync',
  UNIVERSITY_CREATE: 'university:create',
  ADMIN_OVERVIEW: 'admin:overview',
  ADMIN_USERS_MANAGE: 'admin:users_manage',
  ADMIN_SQUADS_MODERATE: 'admin:squads_moderate',
};

const USER_BASE_PERMISSIONS = [
  PERMISSIONS.PROFILE_READ_PRIVATE,
  PERMISSIONS.PROFILE_WRITE_OWN,
  PERMISSIONS.SKILLS_WRITE_OWN,
  PERMISSIONS.PORTFOLIO_WRITE_OWN,
  PERMISSIONS.SQUAD_CREATE,
  PERMISSIONS.SQUAD_DISCOVER,
  PERMISSIONS.SQUAD_JOIN_REQUEST,
  PERMISSIONS.SQUAD_MANAGE_OWN,
  PERMISSIONS.SQUAD_DELETE_OWN,
  PERMISSIONS.SQUAD_INVITE,
  PERMISSIONS.GITHUB_CONNECT,
  PERMISSIONS.GITHUB_SYNC,
  PERMISSIONS.UNIVERSITY_CREATE,
];

export const ROLE_PERMISSIONS = {
  user: USER_BASE_PERMISSIONS,
  moderator: [...USER_BASE_PERMISSIONS, PERMISSIONS.ADMIN_SQUADS_MODERATE],
  admin: [...USER_BASE_PERMISSIONS, PERMISSIONS.ADMIN_OVERVIEW, PERMISSIONS.ADMIN_USERS_MANAGE, PERMISSIONS.ADMIN_SQUADS_MODERATE],
};

export function resolveUserPermissions(user) {
  if (!user) return [];
  const role = user.role || 'user';
  const base = ROLE_PERMISSIONS[role] || ROLE_PERMISSIONS.user;
  const custom = Array.isArray(user.permissions) ? user.permissions : [];
  return Array.from(new Set([...base, ...custom]));
}

export function userHasPermission(user, permission) {
  const effective = resolveUserPermissions(user);
  return effective.includes(permission);
}

export function buildAuthorizationPayload(user, authSession = null, fallbackExpiresAt = null) {
  const now = Date.now();
  const expiresAtDate = authSession?.expiresAt || fallbackExpiresAt || null;
  const expiresAtMs = expiresAtDate ? new Date(expiresAtDate).getTime() : null;

  return {
    role: user?.role || 'user',
    permissions: resolveUserPermissions(user),
    sessionId: authSession?.sessionId || null,
    issuedAt: authSession?.issuedAt || null,
    expiresAt: expiresAtDate ? new Date(expiresAtDate).toISOString() : null,
    remainingMs: expiresAtMs !== null ? Math.max(0, expiresAtMs - now) : 0,
  };
}

/**
 * Policy middleware enforcing fine-grained RBAC permissions.
 */
export function requirePermissions(...requiredPermissions) {
  return (req, res, next) => {
    if (!req.user) {
      return next(new ApiError(401, 'Authentication required. Please sign in.'));
    }

    const effective = resolveUserPermissions(req.user);
    const missing = requiredPermissions.filter((perm) => !effective.includes(perm));

    if (missing.length > 0) {
      return next(
        new ApiError(403, `Access denied. Missing required permission(s): ${missing.join(', ')}.`)
      );
    }

    return next();
  };
}

/**
 * Resource-level policy middleware guarding squad actions by ownership, squad admin role,
 * member participation, private visibility + pending invitation, or moderator/admin override.
 */
export function requireSquadPermission(action = 'view') {
  return asyncHandler(async (req, res, next) => {
    const squad = await Squad.findById(req.params.id);
    if (!squad) {
      throw new ApiError(404, 'Squad not found.');
    }

    const userId = req.user?._id?.toString() || '';
    const isPlatformAdmin =
      req.user &&
      (req.user.role === 'admin' || userHasPermission(req.user, PERMISSIONS.ADMIN_SQUADS_MODERATE));

    const activeMember = userId
      ? (squad.members || []).find((m) => {
          const id = m.userId?._id ? m.userId._id.toString() : m.userId?.toString();
          return id === userId && m.membershipStatus === 'active';
        })
      : null;

    const isOwner = Boolean(userId && squad.owner.toString() === userId);
    const isSquadAdmin = activeMember?.role === 'Admin';
    const isManager = isOwner || isSquadAdmin || Boolean(isPlatformAdmin);

    if (action === 'view') {
      if (squad.visibility === 'private') {
        if (!req.user) {
          throw new ApiError(403, 'This squad is private.');
        }
        if (!activeMember && !isPlatformAdmin) {
          const hasInvite = await Invitation.exists({
            squad: squad._id,
            invitee: req.user._id,
            status: 'pending',
          });
          if (!hasInvite) {
            throw new ApiError(403, 'You do not have permission to view this private squad.');
          }
        }
      }
    } else if (
      action === 'delete' ||
      action === 'transfer_ownership' ||
      action === 'manage_requests'
    ) {
      if (!isOwner && !isPlatformAdmin) {
        throw new ApiError(403, 'Only the squad leader can perform this action.');
      }
    } else if (
      action === 'edit' ||
      action === 'invite' ||
      action === 'manage_members'
    ) {
      if (!isManager) {
        throw new ApiError(403, 'Only the squad owner or an admin can perform this action.');
      }
    } else if (action === 'leave') {
      if (!activeMember) {
        throw new ApiError(400, 'You are not an active member of this squad.');
      }
    }

    req.squad = squad;
    req.squadAccess = {
      isOwner,
      isSquadAdmin,
      isManager,
      isMember: Boolean(activeMember),
      isPlatformAdmin: Boolean(isPlatformAdmin),
    };

    next();
  });
}
