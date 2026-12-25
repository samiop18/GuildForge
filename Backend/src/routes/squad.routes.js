import express from 'express';
import {
  acceptJoinRequest,
  cancelJoinRequest,
  getIncomingLeaderJoinRequests,
  getMyInvitations,
  getMyJoinRequests,
  getSquadInvitations,
  getSquadJoinRequests,
  getSquadMembers,
  inviteDeveloperToSquad,
  leaveSquad,
  rejectJoinRequest,
  removeSquadMember,
  submitJoinRequest,
  updateSquadMemberRole,
} from '../controllers/membership.controller.js';
import {
  createSquad,
  deleteSquad,
  discoverSquads,
  getMySquads,
  getSquadById,
  listAccessibleSquads,
  updateSquad,
} from '../controllers/squad.controller.js';
import { optionalAuth, protect } from '../middleware/auth.middleware.js';
import {
  PERMISSIONS,
  requirePermissions,
  requireSquadPermission,
} from '../middleware/authorization.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import {
  validateCreateSquad,
  validateInvitation,
  validateJoinRequest,
  validateMemberRoleUpdate,
  validateSquadIdParam,
  validateSquadRequestIdParam,
  validateSquadUserIdParam,
  validateUpdateSquad,
} from '../validators/squad.validator.js';

const router = express.Router();

// Collection & user-scoped routes (must precede /:id)
router.get('/discover', optionalAuth, discoverSquads);
router.get('/my-squads', protect, getMySquads);
router.get('/my-join-requests', protect, getMyJoinRequests);
router.get('/incoming-join-requests', protect, getIncomingLeaderJoinRequests);
router.get('/my-invitations', protect, getMyInvitations);

router.post('/', protect, requirePermissions(PERMISSIONS.SQUAD_CREATE), validate(validateCreateSquad), createSquad);
router.get('/', protect, listAccessibleSquads);

// Squad item routes
router.get(
  '/:id',
  optionalAuth,
  validate(validateSquadIdParam),
  requireSquadPermission('view'),
  getSquadById
);
router.put(
  '/:id',
  protect,
  validate(validateSquadIdParam),
  requirePermissions(PERMISSIONS.SQUAD_MANAGE_OWN),
  requireSquadPermission('edit'),
  validate(validateUpdateSquad),
  updateSquad
);
router.delete(
  '/:id',
  protect,
  validate(validateSquadIdParam),
  requirePermissions(PERMISSIONS.SQUAD_DELETE_OWN),
  requireSquadPermission('delete'),
  deleteSquad
);

// Join Requests
router.post(
  '/:id/join-requests',
  protect,
  requirePermissions(PERMISSIONS.SQUAD_JOIN_REQUEST),
  validate(validateSquadIdParam),
  validate(validateJoinRequest),
  submitJoinRequest
);
router.get(
  '/:id/join-requests',
  protect,
  validate(validateSquadIdParam),
  requireSquadPermission('manage_requests'),
  getSquadJoinRequests
);
router.patch(
  '/:id/join-requests/:requestId/accept',
  protect,
  validate(validateSquadRequestIdParam),
  requireSquadPermission('manage_requests'),
  acceptJoinRequest
);
router.patch(
  '/:id/join-requests/:requestId/reject',
  protect,
  validate(validateSquadRequestIdParam),
  requireSquadPermission('manage_requests'),
  rejectJoinRequest
);
router.delete(
  '/:id/join-requests/:requestId',
  protect,
  validate(validateSquadRequestIdParam),
  cancelJoinRequest
);

// Squad Invitations
router.post(
  '/:id/invitations',
  protect,
  requirePermissions(PERMISSIONS.SQUAD_INVITE),
  validate(validateSquadIdParam),
  requireSquadPermission('invite'),
  validate(validateInvitation),
  inviteDeveloperToSquad
);
router.get(
  '/:id/invitations',
  protect,
  validate(validateSquadIdParam),
  requireSquadPermission('invite'),
  getSquadInvitations
);

// Members
router.get('/:id/members', optionalAuth, validate(validateSquadIdParam), getSquadMembers);
router.delete(
  '/:id/members/:userId',
  protect,
  validate(validateSquadUserIdParam),
  requireSquadPermission('manage_members'),
  removeSquadMember
);
router.patch(
  '/:id/members/:userId/role',
  protect,
  validate(validateSquadUserIdParam),
  requireSquadPermission('transfer_ownership'),
  validate(validateMemberRoleUpdate),
  updateSquadMemberRole
);
router.post(
  '/:id/leave',
  protect,
  validate(validateSquadIdParam),
  requireSquadPermission('leave'),
  leaveSquad
);

export default router;
