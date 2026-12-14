export const INITIAL_WORKSPACE_PROJECTS = [
  {
    id: 'ws-1',
    title: 'WebGPU Shader Studio',
    initials: 'WS',
    description:
      'Multiplayer browser-based shader sandbox and collaborative studio for technical artists with real-time parameter syncing.',
    status: 'In Progress',
    ownerId: 'dev-me',
    ownerName: 'Arjun Mehta',
    squadId: 'squad-2',
    memberIds: ['dev-me', 'dev-1', 'dev-5', 'dev-4'],
    technologies: ['React', 'Tailwind CSS', 'WebGL', 'Node.js', 'Docker'],
    createdAt: 'Nov 18, 2026',
    expectedCompletion: 'Jan 15, 2027',
    goals: [
      'Ship low-latency multiplayer shader parameter sync.',
      'Build a node-based GLSL preview inspector with zero frame drops.',
      'Prepare live demo for Agentic Web Forge 2026.',
    ],
    milestones: [
      { id: 'ms-1', title: 'Core WebGL Canvas & Viewport', dueDate: 'Dec 02, 2026', completed: true },
      { id: 'ms-2', title: 'Dark-Mode Inspector UI System', dueDate: 'Dec 10, 2026', completed: true },
      { id: 'ms-3', title: 'Multiplayer State Sync Layer', dueDate: 'Dec 22, 2026', completed: false },
      { id: 'ms-4', title: 'Public Beta & Demo Deployment', dueDate: 'Jan 10, 2027', completed: false },
    ],
  },
  {
    id: 'ws-2',
    title: 'LocalAST Review Copilot',
    initials: 'LA',
    description:
      'Privacy-first code review copilot with local AST indexing and latency-free inline diff suggestions.',
    status: 'Active Sprint',
    ownerId: 'dev-3',
    ownerName: 'Sora Takahashi',
    squadId: 'squad-1',
    memberIds: ['dev-3', 'dev-2', 'dev-me'],
    technologies: ['Python', 'Node.js', 'React', 'Docker', 'LLM Workflows'],
    createdAt: 'Nov 28, 2026',
    expectedCompletion: 'Jan 25, 2027',
    goals: [
      'Index JS/Python AST trees locally under 200ms.',
      'Design inline diff annotation cards for code reviewers.',
    ],
    milestones: [
      { id: 'ms-5', title: 'AST Parser Benchmark', dueDate: 'Dec 08, 2026', completed: true },
      { id: 'ms-6', title: 'Inline Diff Review UI', dueDate: 'Dec 28, 2026', completed: false },
    ],
  },
];
