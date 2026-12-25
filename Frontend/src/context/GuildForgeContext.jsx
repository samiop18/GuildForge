import React, { createContext, useContext, useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { SKILL_KEYS } from '../data/skillDimensions';
import { INITIAL_WORKSPACE_PROJECTS } from '../data/workspaceProjects';
import { INITIAL_TASKS } from '../data/tasks';
import { INITIAL_CONVERSATIONS } from '../data/messages';
import { INITIAL_ACTIVITIES } from '../data/activities';
import { authService } from '../services/auth.service';
import { githubService } from '../services/github.service';
import { userService } from '../services/user.service';
import { discoveryService } from '../services/discovery.service';
import { squadService } from '../services/squad.service';
import {
  mapApiSquadToUi,
  mapApiUserToUi,
  mapUiSkillsToApi,
  mapUiTechnologiesToApi,
} from '../utils/mappers';

const GuildForgeContext = createContext(null);

const STORAGE_KEYS = {
  projects: 'guildforge_projects_v3',
  tasks: 'guildforge_tasks_v3',
  messages: 'guildforge_messages_v3',
  activities: 'guildforge_activities_v3',
};

function formatInvitationDateGroup(isoDate) {
  if (!isoDate) return 'Earlier';
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return 'Earlier';
  const now = new Date();
  const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startOfDay = new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const diffDays = Math.round((startOfToday - startOfDay) / 86400000);
  if (diffDays <= 0) return 'Today';
  if (diffDays === 1) return 'Yesterday';
  return 'Earlier';
}

function formatInvitationTime(isoDate) {
  if (!isoDate) return 'Just now';
  const d = new Date(isoDate);
  if (Number.isNaN(d.getTime())) return 'Recently';
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

const EMPTY_PROFILE = {
  id: '',
  fullName: 'Developer',
  username: 'builder',
  initials: 'GF',
  email: '',
  avatar: '',
  avatarPreset: 'lime-hex',
  intro: '',
  bio: '',
  location: '',
  availability: 'Available',
  experienceLevel: 'Intermediate',
  primarySpecialization: 'Full-Stack Developer',
  secondarySpecialization: '',
  interests: [],
  preferredCategories: [],
  collaborationPreferences: '',
  hackathonInterest: true,
  skills: {
    Frontend: 0,
    Backend: 0,
    'AI/ML': 0,
    'UI/UX': 0,
    DevOps: 0,
    'Vibe Coding': 0,
  },
  technologies: {
    Frontend: [],
    Backend: [],
    'AI/ML': [],
    'UI/UX': [],
    DevOps: [],
    'Vibe Coding': [],
  },
  portfolio: [],
  profileVisibility: {
    isPublic: true,
    showSkills: true,
    showPortfolio: true,
    showAvailability: true,
  },
  github: null,
  githubId: null,
  hasPassword: true,
};

function readStorage(key, fallback) {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch {
    return fallback;
  }
}

export function calculateCompatibility(userSkills, targetSkills) {
  if (!userSkills || !targetSkills) return 82;
  let totalDiff = 0;
  let complementarityBonus = 0;

  SKILL_KEYS.forEach((key) => {
    const u = userSkills[key] || 0;
    const t = targetSkills[key] || 0;
    totalDiff += Math.abs(u - t);
    if ((u >= 7 && t <= 5) || (t >= 7 && u <= 5)) {
      complementarityBonus += 3.5;
    }
  });

  const base = 100 - totalDiff * 1.4 + complementarityBonus;
  return Math.max(64, Math.min(98, Math.round(base)));
}

export function calculateProfileCompletion(profile) {
  if (!profile) return 0;
  let score = 0;
  if (profile.fullName?.trim()) score += 15;
  if (profile.username?.trim()) score += 10;
  if ((profile.intro || profile.bio)?.trim()) score += 15;
  if (profile.location?.trim()) score += 10;
  if (profile.primarySpecialization?.trim()) score += 15;
  if (profile.interests?.length > 0) score += 10;
  if (Object.values(profile.skills || {}).some((v) => v > 0)) score += 15;
  if (Object.values(profile.technologies || {}).flat().length >= 4) score += 10;
  return Math.min(100, score);
}

export function GuildForgeProvider({ children }) {
  const [authUser, setAuthUser] = useState(null);
  const [authorization, setAuthorization] = useState(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [developers, setDevelopers] = useState([]);
  const [squads, setSquads] = useState([]);
  const [discoverableSquads, setDiscoverableSquads] = useState([]);
  const [joinRequests, setJoinRequests] = useState([]);
  const [leaderJoinRequests, setLeaderJoinRequests] = useState([]);
  const [incomingInvitations, setIncomingInvitations] = useState([]);
  const [connectedDevIds, setConnectedDevIds] = useState([]);

  const [workspaceProjects, setWorkspaceProjects] = useState(() =>
    readStorage(STORAGE_KEYS.projects, INITIAL_WORKSPACE_PROJECTS)
  );
  const [tasks, setTasks] = useState(() => readStorage(STORAGE_KEYS.tasks, INITIAL_TASKS));
  const [conversations, setConversations] = useState(() =>
    readStorage(STORAGE_KEYS.messages, INITIAL_CONVERSATIONS)
  );
  const [readNotificationIds, setReadNotificationIds] = useState([]);
  const [dismissedNotificationIds, setDismissedNotificationIds] = useState([]);
  const [activities, setActivities] = useState(() =>
    readStorage(STORAGE_KEYS.activities, INITIAL_ACTIVITIES)
  );

  const [toasts, setToasts] = useState([]);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() =>
    readStorage('guildforge_sidebar_collapsed', false)
  );
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const lastSidebarIndexRef = useRef(0);

  const userProfile = authUser || EMPTY_PROFILE;
  const isAuthenticated = Boolean(authUser);

  const addToast = useCallback((message, tone = 'lime') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, message, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const toggleSidebarCollapsed = useCallback(() => {
    setSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem('guildforge_sidebar_collapsed', JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.projects, JSON.stringify(workspaceProjects));
      localStorage.setItem(STORAGE_KEYS.tasks, JSON.stringify(tasks));
      localStorage.setItem(STORAGE_KEYS.messages, JSON.stringify(conversations));
      localStorage.setItem(STORAGE_KEYS.activities, JSON.stringify(activities));
    } catch {
      // Ignore storage quota errors
    }
  }, [workspaceProjects, tasks, conversations, activities]);

  const refreshInvitations = useCallback(async () => {
    const [invRes, leaderReqRes] = await Promise.allSettled([
      squadService.getMyInvitations(),
      squadService.getIncomingLeaderJoinRequests(),
    ]);
    if (invRes.status === 'fulfilled') {
      setIncomingInvitations(invRes.value.data?.invitations || []);
    }
    if (leaderReqRes.status === 'fulfilled') {
      setLeaderJoinRequests(leaderReqRes.value.data?.joinRequests || []);
    }
  }, []);

  const refreshEcosystemData = useCallback(async () => {
    const [mySquadsRes, discoverSquadsRes, reqsRes, leaderReqsRes, invsRes, devsRes] =
      await Promise.allSettled([
        squadService.getMySquads(),
        squadService.discoverSquads({ limit: 12 }),
        squadService.getMyJoinRequests(),
        squadService.getIncomingLeaderJoinRequests(),
        squadService.getMyInvitations(),
        discoveryService.listDevelopers({ limit: 20, excludeSelf: true }),
      ]);

    if (mySquadsRes.status === 'fulfilled') {
      setSquads((mySquadsRes.value.data?.squads || []).map(mapApiSquadToUi));
    }
    if (discoverSquadsRes.status === 'fulfilled') {
      setDiscoverableSquads((discoverSquadsRes.value.data?.squads || []).map(mapApiSquadToUi));
    }
    if (reqsRes.status === 'fulfilled') {
      setJoinRequests(reqsRes.value.data?.joinRequests || []);
    }
    if (leaderReqsRes.status === 'fulfilled') {
      setLeaderJoinRequests(leaderReqsRes.value.data?.joinRequests || []);
    }
    if (invsRes.status === 'fulfilled') {
      setIncomingInvitations(invsRes.value.data?.invitations || []);
    }
    if (devsRes.status === 'fulfilled') {
      setDevelopers((devsRes.value.data?.developers || []).map(mapApiUserToUi));
    }
  }, []);

  const hydrateSession = useCallback(async () => {
    setAuthLoading(true);
    try {
      const res = await authService.getMe();
      const mapped = mapApiUserToUi(res.data?.user);
      setAuthUser(mapped);
      setAuthorization(res.data?.authorization || null);
      if (mapped) {
        void refreshEcosystemData();
      }
      return mapped;
    } catch {
      setAuthUser(null);
      setAuthorization(null);
      setSquads([]);
      setDiscoverableSquads([]);
      setJoinRequests([]);
      setLeaderJoinRequests([]);
      setIncomingInvitations([]);
      return null;
    } finally {
      setAuthLoading(false);
    }
  }, [refreshEcosystemData]);

  useEffect(() => {
    Promise.resolve().then(() => {
      hydrateSession();
    });
  }, [hydrateSession]);

  const addActivity = useCallback(
    ({ type, description, targetTitle, targetLink, projectId }) => {
      setActivities((prev) => [
        {
          id: `act-${Date.now()}`,
          type: type || 'Projects',
          userId: authUser?.id || 'dev-me',
          userName: userProfile.fullName,
          userInitials: userProfile.initials,
          description,
          targetTitle,
          targetLink,
          projectId,
          timestamp: 'Just now',
        },
        ...prev,
      ]);
    },
    [authUser?.id, userProfile.fullName, userProfile.initials]
  );

  // Auth actions
  const clearAuthState = useCallback(() => {
    setAuthUser(null);
    setAuthorization(null);
    setSquads([]);
    setDiscoverableSquads([]);
    setJoinRequests([]);
    setLeaderJoinRequests([]);
    setIncomingInvitations([]);
    setConnectedDevIds([]);
  }, []);

  const loginUser = useCallback(
    async ({ identifier, password }) => {
      const res = await authService.login({ identifier, password });
      const mapped = mapApiUserToUi(res.data?.user);
      setAuthUser(mapped);
      setAuthorization(res.data?.authorization || null);
      if (mapped) {
        void refreshEcosystemData();
      }
      addToast(`Welcome back, ${mapped?.fullName || 'Builder'}.`);
      return mapped;
    },
    [refreshEcosystemData, addToast]
  );

  const registerUser = useCallback(
    async (payload) => {
      const res = await authService.register(payload);
      const mapped = mapApiUserToUi(res.data?.user);
      setAuthUser(mapped);
      setAuthorization(res.data?.authorization || null);
      if (mapped) {
        void refreshEcosystemData();
      }
      addToast('Account created and signed in.');
      return mapped;
    },
    [refreshEcosystemData, addToast]
  );

  const logoutUser = useCallback(
    async (reasonMessage = 'Logged out successfully.') => {
      try {
        await authService.logout();
      } catch {
        // Always clear local auth state even if network call fails
      } finally {
        clearAuthState();
        addToast(reasonMessage, 'neutral');
      }
    },
    [clearAuthState, addToast]
  );

  const logoutAllDevices = useCallback(async () => {
    try {
      await authService.logoutAll();
    } catch {
      // Clear local state regardless
    } finally {
      clearAuthState();
      addToast('Logged out from all devices.', 'neutral');
    }
  }, [clearAuthState, addToast]);

  const hasPermission = useCallback(
    (permission) => {
      if (!permission) return true;
      const perms = authorization?.permissions || [];
      return perms.includes(permission);
    },
    [authorization]
  );

  // Enforce automatic logout when 7-day authorization expires or server returns 401
  useEffect(() => {
    const handleServerExpired = (event) => {
      if (!authUser) return;
      const msg = event?.detail?.message || 'Your session expired. Please sign in again.';
      clearAuthState();
      addToast(msg, 'neutral');
    };

    window.addEventListener('gf:auth-expired', handleServerExpired);
    return () => window.removeEventListener('gf:auth-expired', handleServerExpired);
  }, [authUser, clearAuthState, addToast]);

  useEffect(() => {
    if (!authUser || !authorization?.expiresAt) return undefined;

    const expiryMs = new Date(authorization.expiresAt).getTime();
    if (!Number.isFinite(expiryMs)) return undefined;

    const triggerExpiryLogout = () => {
      void logoutUser('Your session expired. Please sign in again.');
    };

    const remaining = expiryMs - Date.now();
    if (remaining <= 0) {
      const immediateTimer = setTimeout(triggerExpiryLogout, 0);
      return () => clearTimeout(immediateTimer);
    }

    const clampedDelay = Math.min(remaining, 2147483647);
    const timer = setTimeout(() => {
      if (Date.now() >= expiryMs) {
        triggerExpiryLogout();
      }
    }, clampedDelay);

    const handleVisibility = () => {
      if (document.visibilityState === 'visible' && Date.now() >= expiryMs) {
        triggerExpiryLogout();
      }
    };

    document.addEventListener('visibilitychange', handleVisibility);
    return () => {
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [authUser, authorization?.expiresAt, logoutUser]);

  // Developer profile, skills, portfolio, GitHub actions
  const updateUserProfile = useCallback(
    async (updates) => {
      const payload = {
        ...(updates.fullName !== undefined ? { fullName: updates.fullName } : {}),
        ...(updates.intro !== undefined || updates.bio !== undefined
          ? { bio: updates.bio ?? updates.intro }
          : {}),
        ...(updates.location !== undefined ? { location: updates.location } : {}),
        ...(updates.avatar !== undefined ? { avatar: updates.avatar } : {}),
        ...(updates.primarySpecialization !== undefined || updates.specialization !== undefined
          ? { specialization: updates.specialization ?? updates.primarySpecialization }
          : {}),
        ...(updates.secondarySpecialization !== undefined
          ? { secondarySpecialization: updates.secondarySpecialization }
          : {}),
        ...(updates.experienceLevel !== undefined
          ? { experienceLevel: updates.experienceLevel }
          : {}),
        ...(updates.interests !== undefined || updates.technicalInterests !== undefined
          ? { technicalInterests: updates.technicalInterests ?? updates.interests }
          : {}),
        ...(updates.preferredCategories !== undefined ||
        updates.preferredProjectCategories !== undefined
          ? {
              preferredProjectCategories:
                updates.preferredProjectCategories ?? updates.preferredCategories,
            }
          : {}),
        ...(updates.collaborationPreferences !== undefined
          ? { collaborationPreferences: updates.collaborationPreferences }
          : {}),
        ...(updates.availability !== undefined ? { availability: updates.availability } : {}),
        ...(updates.technologies !== undefined
          ? { technologies: mapUiTechnologiesToApi(updates.technologies) }
          : {}),
        ...(updates.profileVisibility !== undefined
          ? { profileVisibility: updates.profileVisibility }
          : {}),
        ...(updates.githubId !== undefined ? { githubId: updates.githubId } : {}),
        ...(updates.gender !== undefined ? { gender: updates.gender } : {}),
        ...(updates.universityId !== undefined ? { universityId: updates.universityId } : {}),
        ...(updates.university !== undefined ? { university: updates.university } : {}),
      };

      const res = await userService.updateMyProfile(payload);
      const mapped = mapApiUserToUi(res.data?.user);
      setAuthUser(mapped);
      addToast('Profile updated.');
      return mapped;
    },
    [addToast]
  );

  const updateSkillMatrix = useCallback(
    async (skills, technologies) => {
      const res = await userService.updateMySkills({
        skills: mapUiSkillsToApi(skills),
        technologies: mapUiTechnologiesToApi(technologies),
      });
      const mapped = mapApiUserToUi(res.data?.user);
      setAuthUser(mapped);
      addToast('6-axis Skill Matrix saved.');
      return mapped;
    },
    [addToast]
  );

  const updateAvailability = useCallback(
    async (availability) => {
      const res = await userService.updateMyAvailability({ availability });
      const mapped = mapApiUserToUi(res.data?.user);
      setAuthUser(mapped);
      addToast('Availability updated.');
      return mapped;
    },
    [addToast]
  );

  const addPortfolioProject = useCallback(
    async (projectPayload) => {
      const res = await userService.addPortfolioProject(projectPayload);
      const mapped = mapApiUserToUi(res.data?.user);
      setAuthUser(mapped);
      addToast('Portfolio project added.');
      return res.data?.project;
    },
    [addToast]
  );

  const updatePortfolioProject = useCallback(
    async (projectId, projectPayload) => {
      const res = await userService.updatePortfolioProject(projectId, projectPayload);
      const mapped = mapApiUserToUi(res.data?.user);
      setAuthUser(mapped);
      addToast('Portfolio project updated.');
      return res.data?.project;
    },
    [addToast]
  );

  const deletePortfolioProject = useCallback(
    async (projectId) => {
      const res = await userService.deletePortfolioProject(projectId);
      const mapped = mapApiUserToUi(res.data?.user);
      setAuthUser(mapped);
      addToast('Portfolio project removed.', 'neutral');
    },
    [addToast]
  );

  const syncGitHubProfile = useCallback(
    async (overwriteProfile = false) => {
      const res = await githubService.syncProfile(overwriteProfile);
      const mapped = mapApiUserToUi(res.data?.user);
      setAuthUser(mapped);
      addToast('GitHub profile synchronized.');
      return mapped;
    },
    [addToast]
  );

  const disconnectGitHubAccount = useCallback(async () => {
    const res = await githubService.disconnect();
    const mapped = mapApiUserToUi(res.data?.user);
    setAuthUser(mapped);
    addToast('GitHub account disconnected.', 'neutral');
    return mapped;
  }, [addToast]);

  const toggleConnection = useCallback(
    (devId, devName) => {
      setConnectedDevIds((prev) => {
        const exists = prev.includes(devId);
        addToast(
          exists ? `Removed connection with ${devName}.` : `Bookmarked ${devName} in session.`
        );
        return exists ? prev.filter((id) => id !== devId) : [...prev, devId];
      });
    },
    [addToast]
  );

  // Squad & Membership API actions
  const submitJoinRequest = useCallback(
    async ({ squadId, squadName, role, intro, motivation, experience }) => {
      const res = await squadService.submitJoinRequest(squadId, {
        role,
        intro,
        motivation,
        experience,
      });
      const created = res.data?.joinRequest;
      if (created) {
        setJoinRequests((prev) => [created, ...prev]);
      }
      addToast(`Join request sent to ${squadName || 'squad'}.`);
      return true;
    },
    [addToast]
  );

  const cancelJoinRequest = useCallback(
    async (squadId, requestId) => {
      await squadService.cancelJoinRequest(squadId, requestId);
      setJoinRequests((prev) =>
        prev.map((r) => (r.id === requestId ? { ...r, status: 'cancelled' } : r))
      );
      addToast('Join request cancelled.', 'neutral');
    },
    [addToast]
  );

  const createSquad = useCallback(
    async (newSquadData) => {
      const payload = {
        name: newSquadData.name,
        initials: newSquadData.initials,
        description: newSquadData.description,
        logo: newSquadData.logo || newSquadData.avatar || '',
        projectTitle: newSquadData.projectTitle,
        projectDescription: newSquadData.projectDescription,
        category: newSquadData.category,
        technologies: newSquadData.technologies,
        expectedOutcome: newSquadData.expectedOutcome,
        requiredSkills: mapUiSkillsToApi(newSquadData.requiredSkills),
        requiredRoles: newSquadData.requiredRoles || newSquadData.openRoles || [],
        maximumMembers: Number(newSquadData.maximumMembers || newSquadData.maxSize || 4),
        minimumMembers:
          newSquadData.minimumMembers !== undefined ? Number(newSquadData.minimumMembers) : 2,
        minFemaleMembers:
          newSquadData.minFemaleMembers !== undefined ? Number(newSquadData.minFemaleMembers) : 0,
        targetNetwork: newSquadData.targetNetwork || 'any_university',
        ...(newSquadData.universityId ? { universityId: newSquadData.universityId } : {}),
        ...(newSquadData.universityName ? { universityName: newSquadData.universityName } : {}),
        leaderRole: newSquadData.leaderRole || 'Squad Lead',
        collaborationMode:
          newSquadData.collaborationMode || (newSquadData.remote === false ? 'onsite' : 'remote'),
        preferredExperience: newSquadData.preferredExperience,
        duration: newSquadData.duration,
        hackathonParticipation: newSquadData.hackathonParticipation,
        visibility: newSquadData.visibility || 'public',
      };

      const res = await squadService.createSquad(payload);
      const created = mapApiSquadToUi(res.data?.squad);
      setSquads((prev) => [created, ...prev]);
      setDiscoverableSquads((prev) => [created, ...prev]);
      addToast(`Squad "${created.name}" created.`);
      return created;
    },
    [addToast]
  );

  const updateSquad = useCallback(
    async (squadId, updates) => {
      const payload = {
        ...(updates.name !== undefined ? { name: updates.name } : {}),
        ...(updates.description !== undefined ? { description: updates.description } : {}),
        ...(updates.logo !== undefined || updates.avatar !== undefined
          ? { logo: updates.logo ?? updates.avatar }
          : {}),
        ...(updates.projectTitle !== undefined ? { projectTitle: updates.projectTitle } : {}),
        ...(updates.projectDescription !== undefined
          ? { projectDescription: updates.projectDescription }
          : {}),
        ...(updates.maximumMembers !== undefined || updates.maxSize !== undefined
          ? { maximumMembers: Number(updates.maximumMembers ?? updates.maxSize) }
          : {}),
        ...(updates.minimumMembers !== undefined
          ? { minimumMembers: Number(updates.minimumMembers) }
          : {}),
        ...(updates.minFemaleMembers !== undefined
          ? { minFemaleMembers: Number(updates.minFemaleMembers) }
          : {}),
        ...(updates.targetNetwork !== undefined ? { targetNetwork: updates.targetNetwork } : {}),
        ...(updates.universityId !== undefined ? { universityId: updates.universityId } : {}),
        ...(updates.universityName !== undefined ? { universityName: updates.universityName } : {}),
        ...(updates.leaderRole !== undefined ? { leaderRole: updates.leaderRole } : {}),
        ...(updates.leaderId !== undefined || updates.ownerId !== undefined
          ? { ownerId: updates.ownerId ?? updates.leaderId }
          : {}),
        ...(updates.requiredRoles !== undefined || updates.openRoles !== undefined
          ? { requiredRoles: updates.requiredRoles ?? updates.openRoles }
          : {}),
        ...(updates.status !== undefined ? { status: updates.status } : {}),
        ...(updates.visibility !== undefined ? { visibility: updates.visibility } : {}),
        ...(updates.collaborationMode !== undefined
          ? { collaborationMode: updates.collaborationMode }
          : {}),
      };

      const res = await squadService.updateSquad(squadId, payload);
      const updated = mapApiSquadToUi(res.data?.squad);
      setSquads((prev) => prev.map((s) => (s.id === squadId ? updated : s)));
      setDiscoverableSquads((prev) => prev.map((s) => (s.id === squadId ? updated : s)));
      addToast('Squad details updated.');
      return updated;
    },
    [addToast]
  );

  const deleteSquad = useCallback(
    async (squadId) => {
      await squadService.deleteSquad(squadId);
      setSquads((prev) => prev.filter((s) => s.id !== squadId));
      setDiscoverableSquads((prev) => prev.filter((s) => s.id !== squadId));
      addToast('Squad deleted.', 'neutral');
    },
    [addToast]
  );

  const handleIncomingRequest = useCallback(
    async (squadId, requestId, action, assignedRole) => {
      if (action === 'accept') {
        const res = await squadService.acceptJoinRequest(squadId, requestId, assignedRole);
        const updatedSquad = mapApiSquadToUi(res.data?.squad);
        const updatedReq = res.data?.joinRequest;
        if (updatedSquad) {
          setSquads((prev) => prev.map((s) => (s.id === squadId ? updatedSquad : s)));
          setDiscoverableSquads((prev) =>
            prev.map((s) => (s.id === squadId ? updatedSquad : s))
          );
        }
        setLeaderJoinRequests((prev) =>
          prev.map((r) =>
            r.id === requestId
              ? {
                  ...r,
                  status: 'accepted',
                  role: updatedReq?.role || assignedRole || r.role,
                }
              : r
          )
        );
        addToast('Member accepted into squad.');
        return updatedSquad;
      } else {
        await squadService.rejectJoinRequest(squadId, requestId);
        setLeaderJoinRequests((prev) =>
          prev.map((r) => (r.id === requestId ? { ...r, status: 'rejected' } : r))
        );
        addToast('Join request rejected.', 'neutral');
        return null;
      }
    },
    [addToast]
  );

  const inviteDeveloperToSquad = useCallback(
    async (squadId, developer, role) => {
      const res = await squadService.inviteDeveloper(squadId, {
        userId: developer.id,
        role: role || 'Collaborator',
      });
      addToast(`Invitation sent to ${developer.fullName}.`);
      return res.data?.invitation;
    },
    [addToast]
  );

  const removeSquadMember = useCallback(
    async (squadId, memberId) => {
      const res = await squadService.removeMember(squadId, memberId);
      const updated = mapApiSquadToUi(res.data?.squad);
      setSquads((prev) => prev.map((s) => (s.id === squadId ? updated : s)));
      addToast('Member removed from squad.');
      return updated;
    },
    [addToast]
  );

  const updateSquadMemberRole = useCallback(
    async (squadId, memberId, payload) => {
      const res = await squadService.updateMemberRole(squadId, memberId, payload);
      const updated = mapApiSquadToUi(res.data?.squad);
      setSquads((prev) => prev.map((s) => (s.id === squadId ? updated : s)));
      addToast('Member role updated.');
      return updated;
    },
    [addToast]
  );

  const leaveSquad = useCallback(
    async (squadId, nextLeaderId) => {
      await squadService.leaveSquad(squadId, nextLeaderId);
      setSquads((prev) => prev.filter((s) => s.id !== squadId));
      addToast('You left the squad.', 'neutral');
    },
    [addToast]
  );

  const respondToInvitation = useCallback(
    async (invId, accept) => {
      if (accept) {
        const res = await squadService.acceptInvitation(invId);
        const joinedSquad = mapApiSquadToUi(res.data?.squad);
        setIncomingInvitations((prev) =>
          prev.map((inv) => (inv.id === invId ? { ...inv, status: 'accepted' } : inv))
        );
        if (joinedSquad) {
          setSquads((prev) => [joinedSquad, ...prev.filter((s) => s.id !== joinedSquad.id)]);
        }
        addToast('Invitation accepted.');
      } else {
        await squadService.rejectInvitation(invId);
        setIncomingInvitations((prev) =>
          prev.map((inv) => (inv.id === invId ? { ...inv, status: 'rejected' } : inv))
        );
        addToast('Invitation declined.', 'neutral');
      }
    },
    [addToast]
  );

  // Phase 3 Workspace & Project actions (preserved for Phase 3 UI)
  const updateWorkspaceProject = useCallback(
    (projectId, updates) => {
      setWorkspaceProjects((prev) =>
        prev.map((p) => (p.id === projectId ? { ...p, ...updates } : p))
      );
      const proj = workspaceProjects.find((p) => p.id === projectId);
      addActivity({
        type: 'Projects',
        description: `updated project "${updates.title || proj?.title || 'Workspace'}"`,
        targetTitle: updates.title || proj?.title || 'Project',
        targetLink: `/workspace/${projectId}`,
        projectId,
      });
      addToast('Project workspace updated.');
    },
    [workspaceProjects, addActivity, addToast]
  );

  const addProjectMilestone = useCallback(
    (projectId, { title, dueDate }) => {
      const proj = workspaceProjects.find((p) => p.id === projectId);
      setWorkspaceProjects((prev) =>
        prev.map((p) =>
          p.id === projectId
            ? {
                ...p,
                milestones: [
                  ...(p.milestones || []),
                  { id: `ms-${Date.now()}`, title, dueDate, completed: false },
                ],
              }
            : p
        )
      );
      addActivity({
        type: 'Milestones',
        description: `added milestone "${title}"`,
        targetTitle: proj?.title || 'Project',
        targetLink: `/workspace/${projectId}`,
        projectId,
      });
      addToast('Milestone added.');
    },
    [workspaceProjects, addActivity, addToast]
  );

  const toggleMilestone = useCallback((projectId, milestoneId) => {
    setWorkspaceProjects((prev) =>
      prev.map((p) =>
        p.id === projectId
          ? {
              ...p,
              milestones: p.milestones.map((m) =>
                m.id === milestoneId ? { ...m, completed: !m.completed } : m
              ),
            }
          : p
      )
    );
  }, []);

  const createTask = useCallback(
    (taskData) => {
      const created = {
        id: `task-${Date.now()}`,
        createdAt: new Date().toISOString().slice(0, 10),
        comments: [],
        history: [`Created by ${userProfile.fullName}`],
        ...taskData,
      };
      setTasks((prev) => [created, ...prev]);
      const proj = workspaceProjects.find((p) => p.id === taskData.projectId);
      addActivity({
        type: 'Tasks',
        description: `created task "${created.title}"`,
        targetTitle: proj?.title || 'Workspace',
        targetLink: `/workspace/${taskData.projectId}/tasks`,
        projectId: taskData.projectId,
      });
      addToast('Task added to board.');
      return created;
    },
    [userProfile.fullName, workspaceProjects, addActivity, addToast]
  );

  const updateTask = useCallback(
    (taskId, updates) => {
      setTasks((prev) =>
        prev.map((t) =>
          t.id === taskId
            ? {
                ...t,
                ...updates,
                history: [...(t.history || []), `Updated by ${userProfile.fullName}`],
              }
            : t
        )
      );
      addToast('Task updated.');
    },
    [userProfile.fullName, addToast]
  );

  const changeTaskStatus = useCallback(
    (taskId, nextStatus) => {
      const target = tasks.find((t) => t.id === taskId);
      if (!target || target.status === nextStatus) return;
      setTasks((prev) =>
        prev.map((t) =>
          t.id === taskId
            ? {
                ...t,
                status: nextStatus,
                history: [...(t.history || []), `Moved to ${nextStatus}`],
              }
            : t
        )
      );
      const proj = workspaceProjects.find((p) => p.id === target.projectId);
      addActivity({
        type: 'Tasks',
        description: `moved "${target.title}" to ${nextStatus}`,
        targetTitle: proj?.title || 'Workspace',
        targetLink: `/workspace/${target.projectId}/tasks`,
        projectId: target.projectId,
      });
      addToast(`Task moved to ${nextStatus}.`);
    },
    [tasks, workspaceProjects, addActivity, addToast]
  );

  const deleteTask = useCallback(
    (taskId) => {
      setTasks((prev) => prev.filter((t) => t.id !== taskId));
      addToast('Task deleted.');
    },
    [addToast]
  );

  const addTaskComment = useCallback(
    (taskId, text) => {
      if (!text.trim()) return;
      setTasks((prev) =>
        prev.map((t) =>
          t.id === taskId
            ? {
                ...t,
                comments: [
                  ...(t.comments || []),
                  {
                    id: `c-${Date.now()}`,
                    author: userProfile.fullName,
                    text: text.trim(),
                    timestamp: 'Just now',
                  },
                ],
              }
            : t
        )
      );
    },
    [userProfile.fullName]
  );

  const sendMessage = useCallback(
    (conversationId, text) => {
      if (!text.trim()) return;
      const nowLabel = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      setConversations((prev) =>
        prev.map((c) =>
          c.id === conversationId
            ? {
                ...c,
                unreadCount: 0,
                messages: [
                  ...c.messages,
                  {
                    id: `m-${Date.now()}`,
                    senderId: authUser?.id || 'dev-me',
                    senderName: userProfile.fullName,
                    text: text.trim(),
                    timestamp: nowLabel,
                  },
                ],
              }
            : c
        )
      );
    },
    [authUser?.id, userProfile.fullName]
  );

  const markConversationRead = useCallback((conversationId) => {
    setConversations((prev) =>
      prev.map((c) => (c.id === conversationId ? { ...c, unreadCount: 0 } : c))
    );
  }, []);

  const startConversation = useCallback(
    (developer) => {
      const existing = conversations.find(
        (c) => c.type === 'dm' && c.participantIds.includes(developer.id)
      );
      if (existing) return existing.id;
      const newConv = {
        id: `conv-${Date.now()}`,
        type: 'dm',
        name: developer.fullName,
        initials: developer.initials,
        subtitle: `@${developer.username} · ${developer.primarySpecialization}`,
        participantIds: [authUser?.id || 'dev-me', developer.id],
        unreadCount: 0,
        online: developer.availability === 'Available',
        messages: [],
      };
      setConversations((prev) => [newConv, ...prev]);
      addToast(`Started conversation with ${developer.fullName}.`);
      return newConv.id;
    },
    [authUser?.id, conversations, addToast]
  );

  const notifications = useMemo(() => {
    const invitationItems = (incomingInvitations || [])
      .filter((inv) => inv && !dismissedNotificationIds.includes(`inv-${inv.id}`))
      .map((inv) => {
        const inviterName = inv.inviter?.fullName || inv.inviter?.username || 'A squad lead';
        const squadName = inv.squad?.name || 'a squad';
        const roleLabel = inv.role || 'Collaborator';
        const isPending = inv.status === 'pending';
        return {
          id: `inv-${inv.id}`,
          kind: 'invitation',
          invitationId: inv.id,
          squadId: inv.squadId,
          squad: inv.squad,
          inviter: inv.inviter,
          role: roleLabel,
          status: inv.status || 'pending',
          category: 'Invitations',
          title: `${inviterName} invited you to ${squadName}`,
          description: `Role: ${roleLabel}${
            inv.squad?.projectTitle ? ` · Project: ${inv.squad.projectTitle}` : ''
          }`,
          actor: inv.inviter?.username ? `@${inv.inviter.username}` : inviterName,
          timestamp: formatInvitationTime(inv.createdAt),
          createdAt: inv.createdAt,
          group: formatInvitationDateGroup(inv.createdAt),
          read: !isPending || readNotificationIds.includes(`inv-${inv.id}`),
          link: inv.squadId ? `/squads/${inv.squadId}` : '/squads',
        };
      });

    // Leader-only incoming join requests
    const leaderRequestItems = (leaderJoinRequests || [])
      .filter((req) => req && !dismissedNotificationIds.includes(`req-${req.id}`))
      .map((req) => {
        const applicantName = req.applicant?.fullName || req.applicant?.username || 'A builder';
        const squadName = req.squad?.name || 'your squad';
        const isPending = req.status === 'pending';
        const needsAssignment = !req.role || req.role === 'Pending Leader Assignment';
        return {
          id: `req-${req.id}`,
          kind: 'join_request',
          requestId: req.id,
          request: req,
          squadId: req.squadId,
          squad: req.squad,
          applicant: req.applicant,
          role: req.role,
          status: req.status || 'pending',
          category: 'Join Requests',
          title: `${applicantName} requested to join ${squadName}`,
          description: needsAssignment
            ? 'Needs role assignment from squad leader'
            : `Requested Role: ${req.role}`,
          actor: req.applicant?.username ? `@${req.applicant.username}` : applicantName,
          timestamp: formatInvitationTime(req.createdAt),
          createdAt: req.createdAt,
          group: formatInvitationDateGroup(req.createdAt),
          read: !isPending || readNotificationIds.includes(`req-${req.id}`),
          link: req.squadId ? `/squads/${req.squadId}` : '/squads',
        };
      });

    return [...invitationItems, ...leaderRequestItems].sort(
      (a, b) => new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime()
    );
  }, [incomingInvitations, leaderJoinRequests, readNotificationIds, dismissedNotificationIds]);

  const unreadNotificationCount = useMemo(
    () => notifications.filter((n) => n.status === 'pending' && !n.read).length,
    [notifications]
  );

  const unreadMessageCount = useMemo(
    () => conversations.reduce((sum, c) => sum + (c.unreadCount || 0), 0),
    [conversations]
  );

  const markNotificationRead = useCallback((notifId) => {
    setReadNotificationIds((prev) => (prev.includes(notifId) ? prev : [...prev, notifId]));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setReadNotificationIds((prev) => [
      ...new Set([...prev, ...notifications.map((n) => n.id)]),
    ]);
    addToast('All invitations marked as read.');
  }, [notifications, addToast]);

  const deleteNotification = useCallback(
    (notifId) => {
      setDismissedNotificationIds((prev) => (prev.includes(notifId) ? prev : [...prev, notifId]));
      addToast('Invitation hidden from notifications.', 'neutral');
    },
    [addToast]
  );

  const value = {
    authUser,
    authorization,
    authLoading,
    isAuthenticated,
    hasPermission,
    hydrateSession,
    loginUser,
    registerUser,
    logoutUser,
    logoutAllDevices,
    refreshEcosystemData,
    refreshInvitations,
    userProfile,
    developers,
    squads,
    discoverableSquads,
    workspaceProjects,
    tasks,
    conversations,
    notifications,
    unreadNotificationCount,
    unreadMessageCount,
    activities,
    joinRequests,
    leaderJoinRequests,
    incomingInvitations,
    connectedDevIds,
    sidebarCollapsed,
    toggleSidebarCollapsed,
    mobileSidebarOpen,
    setMobileSidebarOpen,
    lastSidebarIndexRef,
    toasts,
    addToast,
    dismissToast,
    addActivity,
    updateUserProfile,
    updateSkillMatrix,
    updateAvailability,
    addPortfolioProject,
    updatePortfolioProject,
    deletePortfolioProject,
    syncGitHubProfile,
    disconnectGitHubAccount,
    toggleConnection,
    submitJoinRequest,
    cancelJoinRequest,
    createSquad,
    updateSquad,
    deleteSquad,
    handleIncomingRequest,
    inviteDeveloperToSquad,
    removeSquadMember,
    updateSquadMemberRole,
    leaveSquad,
    respondToInvitation,
    updateWorkspaceProject,
    addProjectMilestone,
    toggleMilestone,
    createTask,
    updateTask,
    changeTaskStatus,
    deleteTask,
    addTaskComment,
    sendMessage,
    markConversationRead,
    startConversation,
    markNotificationRead,
    markAllNotificationsRead,
    deleteNotification,
  };

  return <GuildForgeContext.Provider value={value}>{children}</GuildForgeContext.Provider>;
}

export function useGuildForge() {
  const ctx = useContext(GuildForgeContext);
  if (!ctx) {
    throw new Error('useGuildForge must be used within GuildForgeProvider');
  }
  return ctx;
}
