export const SKILL_DIMENSIONS = [
  { id: 'frontend', name: 'Frontend', score: 9.2, short: 'React, CSS, Motion', angle: 0 },
  { id: 'backend', name: 'Backend', score: 8.4, short: 'APIs, Systems, DBs', angle: 60 },
  { id: 'aiml', name: 'AI/ML', score: 8.9, short: 'LLMs, Agents, RAG', angle: 120 },
  { id: 'uiux', name: 'UI/UX', score: 7.8, short: 'Systems, Flows, Figma', angle: 180 },
  { id: 'devops', name: 'DevOps', score: 7.4, short: 'CI/CD, Docker, Cloud', angle: 240 },
  { id: 'vibecoding', name: 'Vibe Coding', score: 9.5, short: 'Rapid Prototyping, Flow', angle: 300 },
];

export const CURRENT_USER = {
  name: 'Arjun Mehta',
  firstName: 'Arjun',
  username: '@arjun_dev',
  initials: 'AM',
  role: 'Full-Stack & AI Architect',
  status: 'Available for Squads',
  isOnline: true,
  synergyScore: 94,
  skills: {
    Frontend: 9.2,
    Backend: 8.4,
    'AI/ML': 8.9,
    'UI/UX': 7.8,
    DevOps: 7.4,
    'Vibe Coding': 9.5,
  },
};

export const LANDING_STEPS = [
  {
    step: '01',
    title: 'DISCOVER',
    description:
      'Find developers and teams based on technical interests, complementary strengths, and verified build velocity.',
    metric: '1,240+ Active Builders',
  },
  {
    step: '02',
    title: 'MATCH',
    description:
      'Identify complementary skills across six core dimensions and discover balanced squads ready to ship.',
    metric: '6-Axis Synergy Matrix',
  },
  {
    step: '03',
    title: 'BUILD',
    description:
      'Collaborate in structured workspaces, assign clear responsibilities, and turn ambitious concepts into shipped software.',
    metric: '38 Squads Online',
  },
];

export const CORE_FEATURES = [
  {
    id: 'matchmaking',
    title: 'AI-Powered Developer Matchmaking',
    description:
      'Surface builders whose technical strengths fill the exact gaps in your project architecture.',
    tag: 'Neural Engine',
  },
  {
    id: 'matrix',
    title: 'Six-Dimensional Skill Matrix',
    description:
      'Map proficiency from 0–10 across Frontend, Backend, AI/ML, UI/UX, DevOps, and Vibe Coding.',
    tag: 'Precision',
  },
  {
    id: 'complementary',
    title: 'Complementary Skill Discovery',
    description:
      'Avoid lopsided teams. Pair systems engineers with product-minded UI/UX designers and AI specialists.',
    tag: 'Balance',
  },
  {
    id: 'squads',
    title: 'Squad Formation',
    description:
      'Assemble balanced 3–5 person squads with clear role ownership and shared hackathon or startup goals.',
    tag: 'Teams',
  },
  {
    id: 'projects',
    title: 'Project Discovery',
    description:
      'Browse active builds, open technical bounties, and trending squads looking for your exact skill profile.',
    tag: 'Explore',
  },
  {
    id: 'workspace',
    title: 'Collaborative Workspace',
    description:
      'Coordinate milestones, track squad readiness, and align on architecture from day one.',
    tag: 'Execution',
  },
];

export const DASHBOARD_STATS = [
  {
    id: 'synergy',
    label: 'Your Synergy',
    value: '94%',
    note: 'Live compatibility index',
    delta: '+4.2% this week',
    accent: true,
  },
  {
    id: 'developers',
    label: 'Active Developers',
    value: '1,240',
    note: 'Verified developer network',
    delta: '186 online now',
    accent: false,
  },
  {
    id: 'teams',
    label: 'Teams Online',
    value: '38',
    note: 'Active squads building',
    delta: '12 recruiting',
    accent: false,
  },
];

export const FEATURED_HACKATHON = {
  id: 'hack-1',
  name: 'Agentic Web Forge 2026',
  badge: 'Featured Global Hackathon',
  image: '/images/hackathon-1.avif',
  description:
    'Build autonomous developer tools, multi-agent workflows, or real-time collaborative web apps in a 48-hour global sprint.',
  prizePool: '$25,000 + Cloud Credits',
  status: 'Registration Open',
  countdown: '04d : 14h : 22m',
  participants: '412 Builders Registered',
  sprintLabel: '48h Global Sprint',
  tracks: ['AI/ML Systems', 'Developer Tooling', 'Realtime UI'],
};

export const TRENDING_HACKATHONS = [
  FEATURED_HACKATHON,
  {
    id: 'hack-2',
    name: 'DarkMode UI & DX Jam',
    badge: 'Trending Web Hackathon',
    image: '/images/hackathon-darkui.jpg',
    description:
      'Design and ship ultra-responsive web applications with standout keyboard workflows, dark UI craft, and accessibility.',
    prizePool: '$10,000 + Dev Credits',
    status: 'Registration Open',
    countdown: '11d : 08h : 45m',
    participants: '286 Builders Registered',
    sprintLabel: '48h Remote Sprint',
    tracks: ['Web Development', 'Design Systems', 'Accessibility'],
  },
];

export const TRENDING_SQUADS = [
  {
    id: 'neural-knights',
    squadRouteId: 'squad-1',
    name: 'NeuralKnights',
    projectTitle: 'LocalAST Review Copilot',
    logo: 'https://api.dicebear.com/9.x/shapes/svg?seed=NeuralKnights&backgroundColor=151E17',
    description:
      'Building a real-time code review copilot with local AST indexing and latency-free inline diff suggestions.',
    skills: ['AI/ML', 'Backend', 'UI/UX'],
    members: '3 / 4 Members',
    status: 'Recruiting UI/UX',
    synergy: 95,
  },
  {
    id: 'byte-crafters',
    squadRouteId: 'squad-2',
    name: 'ByteCrafters',
    projectTitle: 'WebGPU Shader Studio',
    logo: 'https://api.dicebear.com/9.x/shapes/svg?seed=ByteCrafters&backgroundColor=151E17',
    description:
      'Forging a multiplayer browser-based shader sandbox and collaborative WebGPU studio for technical artists.',
    skills: ['Frontend', 'UI/UX', 'Vibe Coding'],
    members: '4 / 5 Members',
    status: 'Open for Backend',
    synergy: 91,
  },
  {
    id: 'data-demons',
    squadRouteId: 'squad-3',
    name: 'DataDemons',
    projectTitle: 'PulseGrid Anomaly Stream',
    logo: 'https://api.dicebear.com/9.x/shapes/svg?seed=DataDemons&backgroundColor=151E17',
    description:
      'Designing a zero-config telemetry pipeline and anomaly visualizer for distributed microservice clusters.',
    skills: ['DevOps', 'Backend', 'AI/ML'],
    members: '2 / 4 Members',
    status: 'Recruiting Frontend',
    synergy: 88,
  },
];

export const TOP_DEVELOPER_MATCHES = [
  {
    id: 'dev-1',
    initials: 'AN',
    avatar: 'https://api.dicebear.com/9.x/micah/svg?seed=AdityaNahak&backgroundColor=151E17',
    name: 'Md Sahid Asrafi',
    role: 'Product & UI/UX Engineer',
    skills: ['UI/UX', 'Frontend', 'Vibe Coding'],
    match: 96,
    availability: 'Available Now',
    bio: 'Design systems specialist focused on dark-mode SaaS interfaces and micro-interactions.',
  },
  {
    id: 'dev-2',
    initials: 'SP',
    avatar: 'https://api.dicebear.com/9.x/micah/svg?seed=SamiteshPanda&backgroundColor=151E17',
    name: 'Aditya Nahak',
    role: 'Distributed Systems & DevOps',
    skills: ['Backend', 'DevOps', 'AI/ML'],
    match: 93,
    availability: 'Evenings & Weekends',
    bio: 'Builds resilient Go/Rust services, Kubernetes pipelines, and low-latency inference APIs.',
  },
  {
    id: 'dev-3',
    initials: 'MA',
    avatar: 'https://api.dicebear.com/9.x/micah/svg?seed=MdSahidAshrafi&backgroundColor=151E17',
    name: 'Samitesh Panda',
    role: 'Applied ML & Agent Architect',
    skills: ['AI/ML', 'Backend', 'Vibe Coding'],
    match: 89,
    availability: 'Available Now',
    bio: 'Focuses on tool-calling pipelines, evaluation harnesses, and rapid AI prototype shipping.',
  },
];

export const ACTIVITY_FEED = [
  {
    id: 'act-1',
    type: 'recruiting',
    title: 'NeuralKnights is looking for a UI/UX developer',
    detail: '95% predicted synergy with your Frontend & Vibe Coding profile.',
    time: '4m ago',
  },
  {
    id: 'act-2',
    type: 'joined',
    title: 'Elena Lin joined project "VectorCanvas Studio"',
    detail: 'Squad now has 4/4 complementary roles filled.',
    time: '19m ago',
  },
  {
    id: 'act-3',
    type: 'hackathon',
    title: 'Agentic Web Forge 2026 registration has opened',
    detail: '48-hour global sprint · $25,000 sample prize pool.',
    time: '1h ago',
  },
  {
    id: 'act-4',
    type: 'match',
    title: 'New 93% match discovered: Marcus Kael',
    detail: 'Strong Backend (9.4) & DevOps (9.1) complement to your stack.',
    time: '3h ago',
  },
];

export const NEURAL_ENGINE_SUGGESTIONS = [
  'Need a UI/UX designer and DevOps engineer for an AI code-review SaaS',
  'Looking for 2 backend & ML builders for Agentic Web Forge 2026',
  'Forming a 4-person squad to ship a real-time multiplayer canvas',
];

export const SOLUTIONS_MENU = [
  {
    title: 'Squad Matchmaking',
    description: 'Pair complementary engineers across 6 skill dimensions.',
    href: '#how-it-works',
  },
  {
    title: 'Skill Matrix Intelligence',
    description: 'Visualize strengths from Frontend to Vibe Coding.',
    href: '#skill-matrix',
  },
  {
    title: 'Hackathon Formation',
    description: 'Assemble balanced sprint teams in minutes.',
    href: '#features',
  },
];
