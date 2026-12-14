import React, { createContext, useContext, useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { DEFAULT_USER_PROFILE, DEVELOPERS_DATA } from '../data/developers';
import { SQUADS_DATA } from '../data/squads';
import { SKILL_KEYS } from '../data/skillDimensions';
import { INITIAL_WORKSPACE_PROJECTS } from '../data/workspaceProjects';
import { INITIAL_TASKS } from '../data/tasks';
import { INITIAL_CONVERSATIONS } from '../data/messages';
import { INITIAL_NOTIFICATIONS } from '../data/notifications';
import { INITIAL_ACTIVITIES } from '../data/activities';

const GuildForgeContext = createContext(null);

const STORAGE_KEYS = {
  profile: 'guildforge_profile_v2',
  squads: 'guildforge_squads_v2',
  projects: 'guildforge_projects_v3',
  tasks: 'guildforge_tasks_v3',
  messages: 'guildforge_messages_v3',
  notifications: 'guildforge_notifications_v3',
  activities: 'guildforge_activities_v3',
  settings: 'guildforge_settings_v3',
};

const DEFAULT_SETTINGS = {
  email: 'arjun@guildforge.dev',
  themeMode: 'lime-forge-dark',
  compactDensity: false,
  notifications: {
    squadInvitations: true,
    joinRequests: true,
    projectUpdates: true,
    taskAssignments: true,
    messages: true,
    hackathonUpdates: true,
  },
  privacy: {
    profileVisible: true,
    skillMatrixVisible: true,
    portfolioVisible: true,
    availabilityVisible: true,
  },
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
  if (profile.intro?.trim()) score += 15;
  if (profile.location?.trim()) score += 10;
  if (profile.primarySpecialization?.trim()) score += 15;
  if (profile.interests?.length > 0) score += 10;
  if (Object.values(profile.skills || {}).some((v) => v > 0)) score += 15;
  if (Object.values(profile.technologies || {}).flat().length >= 4) score += 10;
  return Math.min(100, score);
}

export function GuildForgeProvider({ children }) {
  const [userProfile, setUserProfile] = useState(() => {
    const stored = readStorage(STORAGE_KEYS.profile, DEFAULT_USER_PROFILE);
    return {
      ...DEFAULT_USER_PROFILE,
      ...stored,
      avatar: 'avatar' in stored ? stored.avatar : DEFAULT_USER_PROFILE.avatar,
    };
  });
  const [squads, setSquads] = useState(() => {
    const stored = readStorage(STORAGE_KEYS.squads, SQUADS_DATA);
    const defaultsById = Object.fromEntries(SQUADS_DATA.map((sq) => [sq.id, sq]));
    return stored.map((sq) =>
      'avatar' in sq ? sq : { ...sq, avatar: defaultsById[sq.id]?.avatar || '' }
    );
  });
  const [workspaceProjects, setWorkspaceProjects] = useState(() =>
    readStorage(STORAGE_KEYS.projects, INITIAL_WORKSPACE_PROJECTS)
  );
  const [tasks, setTasks] = useState(() => readStorage(STORAGE_KEYS.tasks, INITIAL_TASKS));
  const [conversations, setConversations] = useState(() =>
    readStorage(STORAGE_KEYS.messages, INITIAL_CONVERSATIONS)
  );
  const [notifications, setNotifications] = useState(() =>
    readStorage(STORAGE_KEYS.notifications, INITIAL_NOTIFICATIONS)
  );
  const [activities, setActivities] = useState(() =>
    readStorage(STORAGE_KEYS.activities, INITIAL_ACTIVITIES)
  );
  const [settings, setSettings] = useState(() =>
    readStorage(STORAGE_KEYS.settings, DEFAULT_SETTINGS)
  );

  const [joinRequests, setJoinRequests] = useState([
    {
      id: 'jr-demo-1',
      squadId: 'squad-3',
      squadName: 'DataDemons',
      role: 'Frontend Developer',
      status: 'Pending',
      createdAt: '1d ago',
    },
  ]);

  const [incomingInvitations, setIncomingInvitations] = useState([
    {
      id: 'inv-in-1',
      squadId: 'squad-4',
      squadName: 'FinPulse Collective',
      role: 'UI/UX Designer',
      from: 'Nadia Okafor',
      status: 'Pending',
      sentAt: '5h ago',
    },
  ]);

  const [connectedDevIds, setConnectedDevIds] = useState([]);
  const [toasts, setToasts] = useState([]);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(() =>
    readStorage('guildforge_sidebar_collapsed', false)
  );
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const lastSidebarIndexRef = useRef(0);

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

  // Persist slices locally
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.profile, JSON.stringify(userProfile));
      localStorage.setItem(STORAGE_KEYS.squads, JSON.stringify(squads));
      localStorage.setItem(STORAGE_KEYS.projects, JSON.stringify(workspaceProjects));
      localStorage.setItem(STORAGE_KEYS.tasks, JSON.stringify(tasks));
      localStorage.setItem(STORAGE_KEYS.messages, JSON.stringify(conversations));
      localStorage.setItem(STORAGE_KEYS.notifications, JSON.stringify(notifications));
      localStorage.setItem(STORAGE_KEYS.activities, JSON.stringify(activities));
      localStorage.setItem(STORAGE_KEYS.settings, JSON.stringify(settings));
    } catch {
      // Ignore storage quota errors in demo mode
    }
  }, [
    userProfile,
    squads,
    workspaceProjects,
    tasks,
    conversations,
    notifications,
    activities,
    settings,
  ]);

  const addToast = useCallback((message, tone = 'lime') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, message, tone }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addActivity = useCallback(
    ({ type, description, targetTitle, targetLink, projectId }) => {
      setActivities((prev) => [
        {
          id: `act-${Date.now()}`,
          type: type || 'Projects',
          userId: 'dev-me',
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
    [userProfile.fullName, userProfile.initials]
  );

  // Phase 2 Profile & Squad actions
  const updateUserProfile = useCallback(
    (updates) => {
      setUserProfile((prev) => ({ ...prev, ...updates }));
      addToast('Profile updated locally (demo persistence).');
    },
    [addToast]
  );

  const updateSkillMatrix = useCallback(
    (skills, technologies) => {
      setUserProfile((prev) => ({ ...prev, skills, technologies }));
      addToast('6-axis Skill Matrix saved.');
    },
    [addToast]
  );

  const toggleConnection = useCallback(
    (devId, devName) => {
      setConnectedDevIds((prev) => {
        const exists = prev.includes(devId);
        addToast(
          exists ? `Removed connection with ${devName}.` : `Connection request sent to ${devName} (demo).`
        );
        return exists ? prev.filter((id) => id !== devId) : [...prev, devId];
      });
    },
    [addToast]
  );

  const submitJoinRequest = useCallback(
    ({ squadId, squadName, role, intro, motivation, experience }) => {
      const alreadyRequested = joinRequests.some((r) => r.squadId === squadId);
      if (alreadyRequested) {
        addToast(`You already have a pending request for ${squadName}.`, 'neutral');
        return false;
      }
      setJoinRequests((prev) => [
        {
          id: `jr-${Date.now()}`,
          squadId,
          squadName,
          role,
          intro,
          motivation,
          experience,
          status: 'Pending',
          createdAt: 'Just now',
        },
        ...prev,
      ]);
      addToast(`Join request sent to ${squadName} (demo).`);
      return true;
    },
    [joinRequests, addToast]
  );

  const createSquad = useCallback(
    (newSquadData) => {
      const created = {
        id: `squad-${Date.now()}`,
        initials:
          newSquadData.initials ||
          newSquadData.name
            .split(' ')
            .map((w) => w[0])
            .join('')
            .toUpperCase()
            .slice(0, 2),
        leaderId: 'dev-me',
        leaderName: userProfile.fullName,
        memberIds: ['dev-me'],
        status: 'Recruiting',
        isCreatedByMe: true,
        isJoined: true,
        myRole: 'Squad Lead',
        incomingRequests: [],
        pendingInvitations: [],
        ...newSquadData,
      };
      setSquads((prev) => [created, ...prev]);
      addToast(`Squad "${created.name}" created (demo).`);
      return created;
    },
    [userProfile.fullName, addToast]
  );

  const updateSquad = useCallback(
    (squadId, updates) => {
      setSquads((prev) => prev.map((s) => (s.id === squadId ? { ...s, ...updates } : s)));
      addToast('Squad details updated.');
    },
    [addToast]
  );

  const handleIncomingRequest = useCallback(
    (squadId, requestId, action) => {
      let acceptedName = '';
      let squadName = '';
      setSquads((prev) =>
        prev.map((s) => {
          if (s.id !== squadId) return s;
          squadName = s.name;
          const req = s.incomingRequests?.find((r) => r.id === requestId);
          const nextRequests = (s.incomingRequests || []).filter((r) => r.id !== requestId);
          if (action === 'accept' && req) {
            acceptedName = req.developerName;
            const nextMembers = s.memberIds.includes(req.developerId)
              ? s.memberIds
              : [...s.memberIds, req.developerId];
            const nextRoles = s.openRoles.map((r) =>
              r.role === req.role && r.status === 'Open' ? { ...r, status: 'Filled' } : r
            );
            return {
              ...s,
              incomingRequests: nextRequests,
              memberIds: nextMembers,
              openRoles: nextRoles,
            };
          }
          return { ...s, incomingRequests: nextRequests };
        })
      );
      if (action === 'accept' && acceptedName) {
        addActivity({
          type: 'Members',
          description: `accepted ${acceptedName} into ${squadName}`,
          targetTitle: squadName,
          targetLink: `/squads/${squadId}`,
        });
      }
      addToast(action === 'accept' ? 'Member accepted into squad.' : 'Join request declined.');
    },
    [addToast, addActivity]
  );

  const inviteDeveloperToSquad = useCallback(
    (squadId, developer, role) => {
      setSquads((prev) =>
        prev.map((s) => {
          if (s.id !== squadId) return s;
          const exists = (s.pendingInvitations || []).some((i) => i.developerId === developer.id);
          if (exists) return s;
          return {
            ...s,
            pendingInvitations: [
              ...(s.pendingInvitations || []),
              {
                id: `inv-${Date.now()}`,
                developerId: developer.id,
                developerName: developer.fullName,
                role: role || 'Collaborator',
                sentAt: 'Just now',
              },
            ],
          };
        })
      );
      addToast(`Invitation sent to ${developer.fullName} (demo).`);
    },
    [addToast]
  );

  const removeSquadMember = useCallback(
    (squadId, memberId) => {
      setSquads((prev) =>
        prev.map((s) =>
          s.id === squadId ? { ...s, memberIds: s.memberIds.filter((id) => id !== memberId) } : s
        )
      );
      addToast('Member removed from squad.');
    },
    [addToast]
  );

  const toggleOpenRoleStatus = useCallback(
    (squadId, roleIndex) => {
      setSquads((prev) =>
        prev.map((s) => {
          if (s.id !== squadId) return s;
          const nextRoles = s.openRoles.map((r, idx) =>
            idx === roleIndex ? { ...r, status: r.status === 'Open' ? 'Filled' : 'Open' } : r
          );
          return { ...s, openRoles: nextRoles };
        })
      );
      addToast('Open role status updated.');
    },
    [addToast]
  );

  const respondToInvitation = useCallback(
    (invId, accept) => {
      const inv = incomingInvitations.find((i) => i.id === invId);
      setIncomingInvitations((prev) => prev.filter((i) => i.id !== invId));
      if (accept && inv) {
        setSquads((prev) =>
          prev.map((s) =>
            s.id === inv.squadId
              ? {
                  ...s,
                  isJoined: true,
                  myRole: inv.role,
                  memberIds: s.memberIds.includes('dev-me')
                    ? s.memberIds
                    : [...s.memberIds, 'dev-me'],
                }
              : s
          )
        );
        addToast(`Joined ${inv.squadName} as ${inv.role}.`);
      } else {
        addToast('Invitation declined.');
      }
    },
    [incomingInvitations, addToast]
  );

  // Phase 3 Workspace & Project actions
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

  // Phase 3 Kanban Task actions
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

  // Phase 3 Messaging actions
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
                    senderId: 'dev-me',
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
    [userProfile.fullName]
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
        participantIds: ['dev-me', developer.id],
        unreadCount: 0,
        online: developer.availability === 'Available',
        messages: [],
      };
      setConversations((prev) => [newConv, ...prev]);
      addToast(`Started conversation with ${developer.fullName}.`);
      return newConv.id;
    },
    [conversations, addToast]
  );

  // Phase 3 Notifications actions
  const unreadNotificationCount = useMemo(
    () => notifications.filter((n) => !n.read).length,
    [notifications]
  );

  const unreadMessageCount = useMemo(
    () => conversations.reduce((sum, c) => sum + (c.unreadCount || 0), 0),
    [conversations]
  );

  const markNotificationRead = useCallback((notifId) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === notifId ? { ...n, read: true } : n))
    );
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    addToast('All notifications marked as read.');
  }, [addToast]);

  const deleteNotification = useCallback(
    (notifId) => {
      setNotifications((prev) => prev.filter((n) => n.id !== notifId));
      addToast('Notification removed.', 'neutral');
    },
    [addToast]
  );

  // Phase 3 Settings
  const updateSettings = useCallback(
    (updates) => {
      setSettings((prev) => ({ ...prev, ...updates }));
      addToast('Settings saved locally (demo persistence).');
    },
    [addToast]
  );

  const value = {
    userProfile,
    developers: DEVELOPERS_DATA,
    squads,
    workspaceProjects,
    tasks,
    conversations,
    notifications,
    unreadNotificationCount,
    unreadMessageCount,
    activities,
    settings,
    joinRequests,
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
    toggleConnection,
    submitJoinRequest,
    createSquad,
    updateSquad,
    handleIncomingRequest,
    inviteDeveloperToSquad,
    removeSquadMember,
    toggleOpenRoleStatus,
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
    updateSettings,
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
