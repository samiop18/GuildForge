import 'dotenv/config';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import bcrypt from 'bcrypt';
import { connectDB, disconnectDB } from '../src/config/db.js';
import { validateEnvironment } from '../src/config/environment.js';
import { Invitation } from '../src/models/Invitation.js';
import { JoinRequest } from '../src/models/JoinRequest.js';
import { Squad } from '../src/models/Squad.js';
import { User } from '../src/models/User.js';
import { normalizeAndSyncRoleSlots } from '../src/utils/roleSlotHelper.js';
import { resolveOrCreateUniversity } from '../src/utils/universityResolver.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const MANIFEST_PATH = path.join(__dirname, 'synthetic-seed-manifest.json');
const AVATARS_PATH = path.join(__dirname, 'syntheticAvatars.json');

const SYNTHETIC_EMAIL_DOMAIN = 'synthetic.vssut.guildforge.in';
const TARGET_UNIVERSITY_NAME = 'Veer Surendra Sai University of Technology , Burla';

const MALE_NAMES = [
  'Aarav Mishra', 'Vivaan Mohanty', 'Aditya Panda', 'Vihaan Dash', 'Arjun Behera',
  'Sai Nayak', 'Reyansh Tripathy', 'Ayaan Sahoo', 'Krishna Rout', 'Ishaan Patnaik',
  'Shaurya Swain', 'Atharv Samal', 'Advik Jena', 'Pranav Sethi', 'Kabir Barik',
  'Rudra Parida', 'Dhruv Lenka', 'Rishi Pradhan', 'Karan Biswal', 'Devansh Kar',
  'Aryan Sarangi', 'Yashwant Sahu', 'Nikhil Mahapatra', 'Rohan Satapathy', 'Siddharth Senapati',
  'Harshvardhan Panigrahi', 'Abhishek Mohapatra', 'Shubham Padhi', 'Pratik Nanda', 'Anirudh Acharya',
  'Tushar Mallick', 'Saurav Khuntia', 'Gaurav Bhoi', 'Manish Chhotray', 'Rahul Majhi',
  'Piyush Khandelwal', 'Utkarsh Verma', 'Mayank Agrawal', 'Ritvik Tiwari', 'Samarth Kulkarni',
  'Tejas Deshmukh', 'Kunal Joshi', 'Varun Nair', 'Chirag Menon', 'Omkar Iyer',
  'Tanmay Kulkarni', 'Naman Bansal', 'Ayushman Gupta', 'Hrithik Chauhan', 'DarshanPatel',
  'Lakshya Sharma', 'Parthiv Rao', 'Yuvraj Rathore', 'Akash Choudhary', 'Sanket Kulkarni',
  'Hemant Dubey', 'Raghavendra Hegde', 'Bhavesh Solanki', 'Nitin Kamat', 'Deepak Subramanian',
  'Surya Prakash', 'Kartikeya Dixit', 'Vedant Gokhale', 'Ashutosh Tripathy', 'Subhashis Behera',
  'Dibyajyoti Panda', 'Soumya Ranjan', 'Bikash Mohanty', 'Chinmay Dash', 'Pritam Nayak',
].map((name) => name.replace('DarshanPatel', 'Darshan Patel'));

const FEMALE_NAMES = [
  'Ananya Patnaik', 'Diya Mohanty', 'Saanvi Mishra', 'Aadhya Panda', 'Kiara Dash',
  'Pari Behera', 'Myra Nayak', 'Navya Tripathy', 'Ira Sahoo', 'Riya Rout',
  'Meera Swain', 'Kavya Samal', 'Niharika Jena', 'Ishita Sethi', 'Tanvi Barik',
  'Sneha Parida', 'Shruti Lenka', 'Aditi Pradhan', 'Priya Biswal', 'Neha Kar',
  'Pooja Sarangi', 'Swati Satapathy', 'Simran Senapati', 'Kritika Panigrahi', 'Muskan Nanda',
  'Aishwarya Acharya', 'Pragyan Mohapatra', 'Subhashree Sahu', 'Lipsa Padhi', 'Shreya Mahapatra',
];

const LOCATIONS = [
  'Burla, Odisha',
  'Sambalpur, Odisha',
  'Bhubaneswar, Odisha',
  'Cuttack, Odisha',
  'Rourkela, Odisha',
  'Berhampur, Odisha',
  'Bengaluru, Karnataka',
  'Hyderabad, Telangana',
];

const ARCHETYPES = [
  {
    specialization: 'Frontend Engineer',
    secondarySpecialization: 'UI/UX Engineering',
    primaryAxis: 'frontend',
    baseSkills: { frontend: 9, backend: 5, aiMl: 4, uiUx: 7, devOps: 4, vibeCoding: 7 },
    technologies: {
      frontend: ['React', 'Next.js', 'TypeScript', 'Tailwind CSS', 'Vite'],
      backend: ['Node.js', 'REST APIs'],
      aiMl: ['OpenAI API'],
      uiUx: ['Figma', 'Design Systems'],
      devOps: ['Git', 'Vercel'],
      vibeCoding: ['Cursor', 'Prompt Engineering'],
    },
    interests: ['Design Systems', 'Web Performance', 'Interactive UI'],
    categories: ['Web Development', 'Open Innovation'],
    bios: [
      'Frontend engineer at VSSUT Burla crafting responsive React interfaces and accessible design systems.',
      'Building fast TypeScript and Tailwind CSS web apps with crisp micro-interactions and clean architecture.',
    ],
  },
  {
    specialization: 'Backend Architect',
    secondarySpecialization: 'Distributed Systems',
    primaryAxis: 'backend',
    baseSkills: { frontend: 5, backend: 9, aiMl: 5, uiUx: 3, devOps: 7, vibeCoding: 6 },
    technologies: {
      frontend: ['React', 'JavaScript'],
      backend: ['Node.js', 'Express', 'Python', 'FastAPI', 'MongoDB', 'PostgreSQL', 'Redis'],
      aiMl: ['Embeddings'],
      uiUx: ['Swagger'],
      devOps: ['Docker', 'Nginx'],
      vibeCoding: ['API Automation'],
    },
    interests: ['System Design', 'Scalable APIs', 'Database Indexing'],
    categories: ['FinTech', 'Developer Tools'],
    bios: [
      'Backend architect focused on Node.js, MongoDB aggregations, and fault-tolerant REST microservices.',
      'Designing low-latency APIs, auth pipelines, and clean relational/NoSQL schemas for hackathon squads.',
    ],
  },
  {
    specialization: 'AI/ML Engineer',
    secondarySpecialization: 'Applied NLP & Vision',
    primaryAxis: 'aiMl',
    baseSkills: { frontend: 4, backend: 7, aiMl: 9, uiUx: 3, devOps: 5, vibeCoding: 8 },
    technologies: {
      frontend: ['React', 'Streamlit'],
      backend: ['Python', 'FastAPI', 'MongoDB'],
      aiMl: ['PyTorch', 'LangChain', 'Scikit-learn', 'RAG', 'HuggingFace'],
      uiUx: ['Data Viz'],
      devOps: ['Docker', 'Weights & Biases'],
      vibeCoding: ['LLM Workflows', 'Agent Orchestration'],
    },
    interests: ['RAG Pipelines', 'Computer Vision', 'Multi-Agent Systems'],
    categories: ['AI/ML', 'Open Innovation'],
    bios: [
      'AI/ML builder training PyTorch models and shipping practical RAG & agent pipelines for real users.',
      'Passionate about applied machine learning, vector search, and evaluating LLM workflows end-to-end.',
    ],
  },
  {
    specialization: 'UI/UX Designer',
    secondarySpecialization: 'Product Prototyping',
    primaryAxis: 'uiUx',
    baseSkills: { frontend: 7, backend: 3, aiMl: 4, uiUx: 9, devOps: 3, vibeCoding: 7 },
    technologies: {
      frontend: ['React', 'Tailwind CSS', 'HTML', 'CSS'],
      backend: ['Firebase'],
      aiMl: ['Generative UI'],
      uiUx: ['Figma', 'Framer', 'Prototyping', 'Design Systems', 'User Research'],
      devOps: ['Git'],
      vibeCoding: ['UI Iteration'],
    },
    interests: ['User Flows', 'Design Tokens', 'Product Strategy'],
    categories: ['Web Development', 'Social Impact'],
    bios: [
      'Product-minded UI/UX designer turning complex workflows into intuitive Figma prototypes and React UI.',
      'Designing dark-mode developer experiences, component libraries, and usability-tested onboarding flows.',
    ],
  },
  {
    specialization: 'DevOps Engineer',
    secondarySpecialization: 'Cloud Infrastructure',
    primaryAxis: 'devOps',
    baseSkills: { frontend: 4, backend: 7, aiMl: 4, uiUx: 3, devOps: 9, vibeCoding: 6 },
    technologies: {
      frontend: ['TypeScript'],
      backend: ['Node.js', 'Go', 'PostgreSQL'],
      aiMl: ['MLOps'],
      uiUx: ['Grafana'],
      devOps: ['Docker', 'Kubernetes', 'AWS', 'GitHub Actions', 'Terraform', 'Linux'],
      vibeCoding: ['Infra Scripting'],
    },
    interests: ['Container Orchestration', 'CI/CD', 'Observability'],
    categories: ['Developer Tools', 'FinTech'],
    bios: [
      'DevOps & cloud engineer automating CI/CD pipelines, Dockerized microservices, and zero-downtime deploys.',
      'Keeping hackathon and production stacks reliable with Kubernetes, Terraform, and clean monitoring.',
    ],
  },
  {
    specialization: 'AI-Native Builder',
    secondarySpecialization: 'Rapid Full-Stack Prototyping',
    primaryAxis: 'vibeCoding',
    baseSkills: { frontend: 8, backend: 7, aiMl: 7, uiUx: 6, devOps: 5, vibeCoding: 10 },
    technologies: {
      frontend: ['React', 'Next.js', 'Tailwind CSS', 'TypeScript'],
      backend: ['Node.js', 'Python', 'MongoDB', 'Supabase'],
      aiMl: ['LangChain', 'Prompt Engineering', 'AI Agents'],
      uiUx: ['Figma', 'Motion'],
      devOps: ['Docker', 'Vercel'],
      vibeCoding: ['Cursor', 'AI Coding Tools', 'LLM Workflows', 'Rapid Prototyping'],
    },
    interests: ['AI Agents', 'Hackathon Sprints', 'Developer Productivity'],
    categories: ['AI/ML', 'Open Innovation'],
    bios: [
      'Rapid builder shipping polished AI-native MVPs in 48-hour sprints with React, Node.js, and agent tools.',
      'Bridging product ideas and working deployments fast using modern full-stack + LLM orchestration.',
    ],
  },
  {
    specialization: 'Full-Stack Developer',
    secondarySpecialization: 'Product Engineering',
    primaryAxis: 'frontend',
    baseSkills: { frontend: 8, backend: 8, aiMl: 5, uiUx: 6, devOps: 6, vibeCoding: 7 },
    technologies: {
      frontend: ['React', 'Next.js', 'TypeScript', 'Tailwind CSS'],
      backend: ['Node.js', 'Express', 'MongoDB', 'PostgreSQL'],
      aiMl: ['RAG'],
      uiUx: ['Figma'],
      devOps: ['Docker', 'GitHub Actions'],
      vibeCoding: ['Prompt Engineering'],
    },
    interests: ['Full-Stack Apps', 'Real-Time Collaboration', 'Open Source'],
    categories: ['Web Development', 'FinTech'],
    bios: [
      'Full-stack engineer from VSSUT Burla comfortable across React frontends, Express APIs, and MongoDB.',
      'Enjoy owning features end-to-end from schema modeling to responsive Tailwind CSS interfaces.',
    ],
  },
];

const EXPERIENCE_LEVELS = ['Beginner', 'Intermediate', 'Advanced', 'Expert'];
const AVAILABILITY_STATES = [
  'Available',
  'Evenings & Weekends',
  'Open to Hackathons',
  'Available',
  'Open to Hackathons',
];

const SQUAD_BLUEPRINTS = [
  { name: 'Mahanadi Mesh', projectTitle: 'Campus Grid Telemetry', category: 'Open Innovation', tech: ['React', 'Node.js', 'MongoDB', 'Docker'] },
  { name: 'Hirakud Neural', projectTitle: 'HydroSense Flood Predictor', category: 'AI/ML', tech: ['Python', 'PyTorch', 'FastAPI', 'React'] },
  { name: 'Burla Forge', projectTitle: 'Peer Code Review Copilot', category: 'AI/ML', tech: ['TypeScript', 'Next.js', 'LangChain', 'MongoDB'] },
  { name: 'Kalinga Compute', projectTitle: 'Edge ML Inference Router', category: 'AI/ML', tech: ['Python', 'Docker', 'Kubernetes', 'FastAPI'] },
  { name: 'Konark UI Labs', projectTitle: 'Accessible Vernacular Design Kit', category: 'Web Development', tech: ['React', 'Tailwind CSS', 'Figma', 'TypeScript'] },
  { name: 'Chilika Cloud', projectTitle: 'Serverless Cron Monitor', category: 'Web Development', tech: ['Node.js', 'Docker', 'PostgreSQL', 'React'] },
  { name: 'Odisha FinPulse', projectTitle: 'Student Micro-Ledger & Split', category: 'FinTech', tech: ['React', 'Express', 'MongoDB', 'Tailwind CSS'] },
  { name: 'Surya Agents', projectTitle: 'Autonomous Lab Assistant', category: 'AI/ML', tech: ['Python', 'LangChain', 'React', 'FastAPI'] },
  { name: 'Sambalpur Sync', projectTitle: 'Hostel & Mess Feedback Portal', category: 'Social Impact', tech: ['Next.js', 'Node.js', 'MongoDB', 'Tailwind CSS'] },
  { name: 'Vaitarani Vision', projectTitle: 'Crop Leaf Disease Scanner', category: 'AI/ML', tech: ['Python', 'PyTorch', 'React', 'Docker'] },
  { name: 'Utkal Robotics', projectTitle: 'Rover Telemetry Dashboard', category: 'Robotics', tech: ['React', 'Python', 'TypeScript', 'Docker'] },
  { name: 'Dhauli Vector', projectTitle: 'Semantic Notes Graph', category: 'AI/ML', tech: ['Next.js', 'Python', 'MongoDB', 'TypeScript'] },
  { name: 'Puri Protocol', projectTitle: 'Zero-Trust Campus Auth SDK', category: 'Web Development', tech: ['Node.js', 'TypeScript', 'Docker', 'Redis'] },
  { name: 'Cuttack Craft', projectTitle: 'Artisan Direct Marketplace', category: 'Social Impact', tech: ['React', 'Node.js', 'MongoDB', 'Figma'] },
  { name: 'Brahmani Flow', projectTitle: 'CI/CD Pipeline Visualizer', category: 'Web Development', tech: ['React', 'TypeScript', 'Docker', 'Kubernetes'] },
  { name: 'Rourkela Stack', projectTitle: 'Placement Prep Matchmaker', category: 'Web Development', tech: ['React', 'Express', 'MongoDB', 'Tailwind CSS'] },
  { name: 'Similipal Watch', projectTitle: 'Wildlife Acoustic Classifier', category: 'AI/ML', tech: ['Python', 'PyTorch', 'FastAPI', 'Docker'] },
  { name: 'Khandagiri Studio', projectTitle: 'Interactive 3D Campus Tour', category: 'Open Innovation', tech: ['React', 'TypeScript', 'Figma', 'Tailwind CSS'] },
  { name: 'Taptapani Pay', projectTitle: 'Offline UPI Receipt Verifier', category: 'FinTech', tech: ['Node.js', 'Python', 'React', 'MongoDB'] },
  { name: 'Subarnarekha Ops', projectTitle: 'Auto-Scaling Lab Containers', category: 'Open Innovation', tech: ['Docker', 'Kubernetes', 'Go', 'React'] },
  { name: 'Indravati AI', projectTitle: 'Odia Voice Study Tutor', category: 'AI/ML', tech: ['Python', 'PyTorch', 'Next.js', 'FastAPI'] },
  { name: 'Baitarani Mesh', projectTitle: 'Peer Skill Exchange Board', category: 'Social Impact', tech: ['React', 'Node.js', 'MongoDB', 'Tailwind CSS'] },
  { name: 'Baripada Bots', projectTitle: 'Warehouse Line Follower OS', category: 'Robotics', tech: ['Python', 'Docker', 'React', 'TypeScript'] },
  { name: 'Talcher Trace', projectTitle: 'Air Quality IoT Heatmaps', category: 'Social Impact', tech: ['React', 'Node.js', 'PostgreSQL', 'Docker'] },
  { name: 'Paradeep Port AI', projectTitle: 'Smart Cargo Slot Scheduler', category: 'FinTech', tech: ['Python', 'FastAPI', 'React', 'PostgreSQL'] },
  { name: 'Balasore Beacon', projectTitle: 'Emergency Campus SOS Mesh', category: 'Social Impact', tech: ['React', 'Node.js', 'MongoDB', 'TypeScript'] },
  { name: 'Koraput Kernel', projectTitle: 'TinyML Sensor Firmware UI', category: 'Robotics', tech: ['Python', 'TypeScript', 'React', 'Docker'] },
  { name: 'Gopalpur Wave', projectTitle: 'Realtime Collaborative Whiteboard', category: 'Web Development', tech: ['React', 'Node.js', 'TypeScript', 'Figma'] },
  { name: 'Bhubaneswar Guild', projectTitle: 'Hackathon Sprint Kanban', category: 'Open Innovation', tech: ['Next.js', 'Tailwind CSS', 'Node.js', 'MongoDB'] },
  { name: 'Angul Analytics', projectTitle: 'Energy Usage Anomaly Detector', category: 'AI/ML', tech: ['Python', 'PyTorch', 'FastAPI', 'React'] },
  { name: 'Jeypore Spark', projectTitle: 'Rural Telemedicine Triage', category: 'Social Impact', tech: ['React', 'Python', 'MongoDB', 'Tailwind CSS'] },
  { name: 'Berhampur Build', projectTitle: 'Component Token Compiler', category: 'Web Development', tech: ['TypeScript', 'React', 'Figma', 'Tailwind CSS'] },
  { name: 'Jharsuguda Jets', projectTitle: 'Drone Path Planner UI', category: 'Robotics', tech: ['React', 'Python', 'TypeScript', 'FastAPI'] },
  { name: 'Keonjhar Core', projectTitle: 'Mining Fleet Safety Alerts', category: 'AI/ML', tech: ['Python', 'PyTorch', 'Docker', 'React'] },
  { name: 'Rayagada Ledger', projectTitle: 'Co-op Harvest Credit App', category: 'FinTech', tech: ['React', 'Node.js', 'MongoDB', 'Express'] },
  { name: 'Sundargarh Shield', projectTitle: 'API Rate-Limit Guardrail', category: 'Web Development', tech: ['Node.js', 'Redis', 'Docker', 'TypeScript'] },
  { name: 'Bargarh Stream', projectTitle: 'Live Lecture Captioning', category: 'AI/ML', tech: ['Python', 'FastAPI', 'Next.js', 'Tailwind CSS'] },
  { name: 'Bolangir Bridge', projectTitle: 'Alumni Mentorship Router', category: 'Social Impact', tech: ['React', 'Node.js', 'MongoDB', 'Figma'] },
  { name: 'Deogarh DevKit', projectTitle: 'Browser SQLite Playground', category: 'Open Innovation', tech: ['TypeScript', 'React', 'Tailwind CSS', 'Docker'] },
  { name: 'Dhenkanal Drive', projectTitle: 'Campus Carpool Matcher', category: 'Social Impact', tech: ['Next.js', 'Node.js', 'MongoDB', 'Tailwind CSS'] },
];

const ROLE_POOL = [
  { role: 'Frontend Engineer', skill: 'Frontend' },
  { role: 'Backend Architect', skill: 'Backend' },
  { role: 'AI/ML Engineer', skill: 'AI/ML' },
  { role: 'UI/UX Designer', skill: 'UI/UX' },
  { role: 'DevOps Engineer', skill: 'DevOps' },
  { role: 'AI-Native Builder', skill: 'Vibe Coding' },
];

function clampScore(value) {
  return Math.max(1, Math.min(10, Math.round(value)));
}

function buildTeamSvgLogo(initials, index) {
  const accents = ['#C6F45B', '#A8D83E', '#D9F99D', '#BEF264'];
  const accent = accents[index % accents.length];
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 240 240"><defs><radialGradient id="g" cx="25%" cy="20%" r="85%"><stop offset="0%" stop-color="#243308"/><stop offset="60%" stop-color="#101812"/><stop offset="100%" stop-color="#050907"/></radialGradient></defs><rect width="240" height="240" rx="36" fill="url(#g)"/><rect x="10" y="10" width="220" height="220" rx="30" fill="none" stroke="${accent}" stroke-opacity="0.45" stroke-width="3"/><polygon points="120,26 202,73 202,167 120,214 38,167 38,73" fill="none" stroke="${accent}" stroke-opacity="0.22" stroke-width="2"/><text x="120" y="136" text-anchor="middle" font-family="ui-monospace, SFMono-Regular, Menlo, monospace" font-size="72" font-weight="700" fill="${accent}">${initials}</text></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

async function removeSyntheticData() {
  let manifest = null;
  try {
    const raw = await fs.readFile(MANIFEST_PATH, 'utf8');
    manifest = JSON.parse(raw);
  } catch {
    manifest = null;
  }

  const emailPattern = new RegExp(`@${SYNTHETIC_EMAIL_DOMAIN.replace(/\./g, '\\.')}$`, 'i');
  const syntheticUsersByEmail = await User.find({ email: emailPattern }, '_id').lean();
  const userIdsSet = new Set([
    ...(manifest?.userIds || []),
    ...syntheticUsersByEmail.map((u) => u._id.toString()),
  ]);
  const syntheticUserIds = [...userIdsSet];

  const squadConditions = [];
  if (manifest?.squadIds?.length) {
    squadConditions.push({ _id: { $in: manifest.squadIds } });
  }
  if (syntheticUserIds.length > 0) {
    squadConditions.push({ owner: { $in: syntheticUserIds } });
  }

  let syntheticSquadIds = [];
  if (squadConditions.length > 0) {
    const squadsToDelete = await Squad.find({ $or: squadConditions }, '_id').lean();
    syntheticSquadIds = squadsToDelete.map((s) => s._id.toString());
  }

  let deletedJoinRequests = 0;
  let deletedInvitations = 0;
  if (syntheticSquadIds.length > 0 || syntheticUserIds.length > 0) {
    const jrRes = await JoinRequest.deleteMany({
      $or: [
        ...(syntheticSquadIds.length ? [{ squad: { $in: syntheticSquadIds } }] : []),
        ...(syntheticUserIds.length ? [{ applicant: { $in: syntheticUserIds } }] : []),
      ],
    });
    deletedJoinRequests = jrRes.deletedCount || 0;

    const invRes = await Invitation.deleteMany({
      $or: [
        ...(syntheticSquadIds.length ? [{ squad: { $in: syntheticSquadIds } }] : []),
        ...(syntheticUserIds.length
          ? [{ invitee: { $in: syntheticUserIds } }, { inviter: { $in: syntheticUserIds } }]
          : []),
      ],
    });
    deletedInvitations = invRes.deletedCount || 0;
  }

  const deletedSquadsRes = syntheticSquadIds.length
    ? await Squad.deleteMany({ _id: { $in: syntheticSquadIds } })
    : { deletedCount: 0 };

  const deletedUsersRes = syntheticUserIds.length
    ? await User.deleteMany({ _id: { $in: syntheticUserIds } })
    : { deletedCount: 0 };

  await fs.rm(MANIFEST_PATH, { force: true });

  console.log(
    JSON.stringify(
      {
        action: 'removed',
        deletedUsers: deletedUsersRes.deletedCount || 0,
        deletedSquads: deletedSquadsRes.deletedCount || 0,
        deletedJoinRequests,
        deletedInvitations,
      },
      null,
      2
    )
  );
}

async function seedSyntheticData() {
  // Clean any prior synthetic seed first so re-running is cleanly idempotent
  await removeSyntheticData();

  const avatarJson = JSON.parse(await fs.readFile(AVATARS_PATH, 'utf8'));
  const maleAvatars = avatarJson.maleAvatars || [];
  const femaleAvatars = avatarJson.femaleAvatars || [];

  if (maleAvatars.length < 70 || femaleAvatars.length < 30) {
    throw new Error(
      `Expected at least 70 male and 30 female avatars, found ${maleAvatars.length} / ${femaleAvatars.length}.`
    );
  }

  const university = await resolveOrCreateUniversity({
    universityName: TARGET_UNIVERSITY_NAME,
  });

  const sharedPasswordHash = await bcrypt.hash('SyntheticDev#2026', 10);

  const userSpecs = [
    ...MALE_NAMES.slice(0, 70).map((fullName, idx) => ({
      fullName,
      gender: 'male',
      avatar: maleAvatars[idx],
      globalIdx: idx,
    })),
    ...FEMALE_NAMES.slice(0, 30).map((fullName, idx) => ({
      fullName,
      gender: 'female',
      avatar: femaleAvatars[idx],
      globalIdx: 70 + idx,
    })),
  ];

  // Spread male + female nicely across indexes while preserving 70 male / 30 female totals
  const userDocsPayload = userSpecs.map((spec) => {
    const idx = spec.globalIdx;
    const arch = ARCHETYPES[idx % ARCHETYPES.length];
    const slugParts = spec.fullName
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, '')
      .trim()
      .split(/\s+/);
    const numTag = String(idx + 1).padStart(2, '0');
    const username = `${slugParts[0]}_${slugParts[1] || 'dev'}_${numTag}`.slice(0, 34);
    const email = `${slugParts.join('.')}.${numTag}@${SYNTHETIC_EMAIL_DOMAIN}`;

    const delta = (offset) => ((idx + offset) % 3) - 1;
    const skills = {
      frontend: clampScore(arch.baseSkills.frontend + delta(0)),
      backend: clampScore(arch.baseSkills.backend + delta(1)),
      aiMl: clampScore(arch.baseSkills.aiMl + delta(2)),
      uiUx: clampScore(arch.baseSkills.uiUx + delta(3)),
      devOps: clampScore(arch.baseSkills.devOps + delta(4)),
      vibeCoding: clampScore(arch.baseSkills.vibeCoding + delta(5)),
    };

    // Ensure primary axis stays strongest when archetype intends a clear primary role
    if (arch.specialization !== 'Full-Stack Developer') {
      skills[arch.primaryAxis] = Math.max(8, skills[arch.primaryAxis]);
      for (const axis of ['frontend', 'backend', 'aiMl', 'uiUx', 'devOps', 'vibeCoding']) {
        if (axis !== arch.primaryAxis && skills[axis] >= skills[arch.primaryAxis]) {
          skills[axis] = Math.max(1, skills[arch.primaryAxis] - 1);
        }
      }
    }

    return {
      fullName: spec.fullName,
      name: spec.fullName,
      username,
      email,
      password: sharedPasswordHash,
      avatar: spec.avatar,
      bio: arch.bios[idx % arch.bios.length],
      location: LOCATIONS[idx % LOCATIONS.length],
      gender: spec.gender,
      universityId: university._id,
      university: university.name,
      specialization: arch.specialization,
      secondarySpecialization: arch.secondarySpecialization,
      experienceLevel: EXPERIENCE_LEVELS[(idx + 1) % EXPERIENCE_LEVELS.length],
      technicalInterests: arch.interests,
      preferredProjectCategories: arch.categories,
      collaborationPreferences: idx % 2 === 0 ? 'Remote & Campus Hybrid' : 'Async + Weekend Sprints',
      availability: AVAILABILITY_STATES[idx % AVAILABILITY_STATES.length],
      hackathonInterest: idx % 5 !== 0,
      skills,
      skillMatrix: {
        frontend: skills.frontend,
        backend: skills.backend,
        aiml: skills.aiMl,
        uiux: skills.uiUx,
        devops: skills.devOps,
        vibeCoding: skills.vibeCoding,
      },
      technologies: arch.technologies,
      portfolio: [
        {
          title: `${slugParts[0][0].toUpperCase()}${slugParts[0].slice(1)} Lab MVP`,
          description: `Synthetic portfolio project built with ${arch.technologies[arch.primaryAxis]?.slice(0, 3).join(', ') || 'modern stack'}.`,
          technologies: [
            ...(arch.technologies.frontend || []).slice(0, 2),
            ...(arch.technologies.backend || []).slice(0, 2),
            ...(arch.technologies.aiMl || []).slice(0, 1),
          ],
          category: arch.categories[0],
          status: 'Completed',
        },
      ],
      profileVisibility: {
        isPublic: true,
        showSkills: true,
        showPortfolio: true,
        showAvailability: true,
      },
      role: 'user',
      isVerified: true,
      isActive: true,
    };
  });

  const insertedUsers = await User.insertMany(userDocsPayload, { ordered: true });
  const femaleUsers = insertedUsers.filter((u) => u.gender === 'female');
  const maleUsers = insertedUsers.filter((u) => u.gender === 'male');

  // Build 40 squads owned by 40 distinct synthetic users (mix of male & female leaders)
  const squadOwners = [];
  for (let i = 0; i < 40; i += 1) {
    if (i < 12) {
      squadOwners.push(femaleUsers[i]);
    } else {
      squadOwners.push(maleUsers[i - 12]);
    }
  }

  const squadsToInsert = SQUAD_BLUEPRINTS.map((bp, idx) => {
    const owner = squadOwners[idx];
    const initials = bp.name
      .split(/\s+/)
      .map((w) => w[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);

    const isFullSquad = idx >= 36; // 36 recruiting squads + 4 full squads
    const maxMembers = isFullSquad ? 3 : 4 + (idx % 3); // 4, 5, or 6
    const minMembers = Math.min(maxMembers, 2 + (idx % 2));
    const minFemaleMembers = idx % 3 === 0 ? 1 : 0;

    const ownerRoleDef = ROLE_POOL[idx % ROLE_POOL.length];
    const secondaryRoleDef = ROLE_POOL[(idx + 1) % ROLE_POOL.length];
    const thirdRoleDef = ROLE_POOL[(idx + 2) % ROLE_POOL.length];
    const fourthRoleDef = ROLE_POOL[(idx + 3) % ROLE_POOL.length];

    const members = [
      {
        userId: owner._id,
        role: 'Owner',
        positionTitle: ownerRoleDef.role,
        joinedAt: new Date(),
        membershipStatus: 'active',
      },
    ];

    const usedMemberIds = new Set([owner._id.toString()]);
    function pickExtraMember(preferFemale = false) {
      const pool = preferFemale ? femaleUsers : insertedUsers;
      for (let offset = 0; offset < pool.length; offset += 1) {
        const candidate = pool[(idx * 3 + offset) % pool.length];
        if (!usedMemberIds.has(candidate._id.toString())) {
          usedMemberIds.add(candidate._id.toString());
          return candidate;
        }
      }
      return null;
    }

    if (isFullSquad) {
      const needFemaleSecond = minFemaleMembers > (owner.gender === 'female' ? 1 : 0);
      const m2 = pickExtraMember(needFemaleSecond);
      const m3 = pickExtraMember(false);
      if (m2) {
        members.push({
          userId: m2._id,
          role: 'Admin',
          positionTitle: secondaryRoleDef.role,
          joinedAt: new Date(),
          membershipStatus: 'active',
        });
      }
      if (m3) {
        members.push({
          userId: m3._id,
          role: 'Member',
          positionTitle: thirdRoleDef.role,
          joinedAt: new Date(),
          membershipStatus: 'active',
        });
      }
    } else if (idx % 2 === 0) {
      const m2 = pickExtraMember(minFemaleMembers > 0 && owner.gender !== 'female');
      if (m2) {
        members.push({
          userId: m2._id,
          role: 'Member',
          positionTitle: secondaryRoleDef.role,
          joinedAt: new Date(),
          membershipStatus: 'active',
        });
      }
    }

    const rawRoles = [
      {
        role: ownerRoleDef.role,
        skill: ownerRoleDef.skill,
        slots: 1,
        isLeaderSlot: true,
      },
      {
        role: secondaryRoleDef.role,
        skill: secondaryRoleDef.skill,
        slots: 1,
        isLeaderSlot: false,
      },
      {
        role: thirdRoleDef.role,
        skill: thirdRoleDef.skill,
        slots: 1,
        isLeaderSlot: false,
      },
    ];

    if (!isFullSquad && maxMembers >= 4) {
      rawRoles.push({
        role: fourthRoleDef.role,
        skill: fourthRoleDef.skill,
        slots: 1,
        isLeaderSlot: false,
      });
    }

    const syncedRoles = normalizeAndSyncRoleSlots({
      requiredRoles: rawRoles,
      members,
      ownerId: owner._id,
      leaderRole: ownerRoleDef.role,
      maximumMembers: maxMembers,
    });

    const requiredSkills = {
      frontend: bp.tech.some((t) => ['React', 'Next.js', 'Tailwind CSS', 'TypeScript'].includes(t)) ? 8 : 5,
      backend: bp.tech.some((t) => ['Node.js', 'Express', 'FastAPI', 'MongoDB', 'PostgreSQL', 'Go'].includes(t)) ? 8 : 5,
      aiMl: bp.category === 'AI/ML' || bp.tech.some((t) => ['PyTorch', 'LangChain', 'Python'].includes(t)) ? 9 : 4,
      uiUx: bp.tech.includes('Figma') ? 9 : 6,
      devOps: bp.tech.some((t) => ['Docker', 'Kubernetes', 'Redis'].includes(t)) ? 8 : 5,
      vibeCoding: 6 + (idx % 4),
    };

    const slug = `${bp.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')}-vssut-${String(idx + 1).padStart(2, '0')}`;

    return {
      name: bp.name,
      initials,
      slug,
      description: `${bp.projectTitle} — built by VSSUT Burla builders focusing on ${bp.tech.join(', ')}.`,
      logo: buildTeamSvgLogo(initials, idx),
      owner: owner._id,
      leaderRole: ownerRoleDef.role,
      members,
      projectTitle: bp.projectTitle,
      projectDescription: `Collaborative sprint team at ${university.name} shipping ${bp.projectTitle} with ${bp.tech.join(', ')}.`,
      category: bp.category,
      technologies: bp.tech,
      expectedOutcome: idx % 2 === 0 ? 'Hackathon Demo & Open Source Release' : 'Production MVP',
      requiredSkills,
      requiredRoles: syncedRoles,
      maximumMembers: maxMembers,
      minimumMembers: minMembers,
      minFemaleMembers,
      targetNetwork: idx % 4 === 0 ? 'any_university' : 'within_university',
      university: university._id,
      universityName: university.name,
      collaborationMode: idx % 3 === 0 ? 'hybrid' : 'remote',
      preferredExperience: EXPERIENCE_LEVELS[(idx + 1) % EXPERIENCE_LEVELS.length],
      duration: idx % 2 === 0 ? '4 Weeks' : '6 Weeks',
      hackathonParticipation: idx % 6 !== 0,
      visibility: 'public',
      status: isFullSquad ? 'full' : 'recruiting',
    };
  });

  const insertedSquads = await Squad.insertMany(squadsToInsert, { ordered: true });

  const manifest = {
    seededAt: new Date().toISOString(),
    universityId: university._id.toString(),
    universityName: university.name,
    userIds: insertedUsers.map((u) => u._id.toString()),
    squadIds: insertedSquads.map((s) => s._id.toString()),
  };
  await fs.writeFile(MANIFEST_PATH, JSON.stringify(manifest, null, 2));

  console.log(
    JSON.stringify(
      {
        action: 'seeded',
        university: university.name,
        totalUsersAdded: insertedUsers.length,
        maleUsersAdded: maleUsers.length,
        femaleUsersAdded: femaleUsers.length,
        totalSquadsAdded: insertedSquads.length,
        manifestFile: 'Backend/scripts/synthetic-seed-manifest.json',
      },
      null,
      2
    )
  );
}

async function main() {
  validateEnvironment();
  await connectDB();
  try {
    if (process.argv.includes('--remove')) {
      await removeSyntheticData();
    } else {
      await seedSyntheticData();
    }
  } finally {
    await disconnectDB();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
