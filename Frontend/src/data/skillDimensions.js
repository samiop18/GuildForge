export const SKILL_DIMENSION_META = [
  {
    key: 'Frontend',
    label: 'Frontend',
    shortDesc: 'Component architecture, state management, responsive CSS, and browser performance.',
    defaultTechs: ['React', 'HTML', 'CSS', 'JavaScript', 'Tailwind CSS'],
    angle: 0,
  },
  {
    key: 'Backend',
    label: 'Backend',
    shortDesc: 'APIs, distributed services, database modeling, auth, and server-side reliability.',
    defaultTechs: ['Node.js', 'Express', 'Python', 'PostgreSQL', 'REST APIs'],
    angle: 60,
  },
  {
    key: 'AI/ML',
    label: 'AI/ML',
    shortDesc: 'LLM orchestration, embeddings, model evaluation, and applied machine learning.',
    defaultTechs: ['Python', 'TensorFlow', 'PyTorch', 'Machine Learning', 'RAG'],
    angle: 120,
  },
  {
    key: 'UI/UX',
    label: 'UI/UX',
    shortDesc: 'Design systems, user flows, wireframing, accessibility, and interactive prototyping.',
    defaultTechs: ['Figma', 'Wireframing', 'Prototyping', 'Design Systems'],
    angle: 180,
  },
  {
    key: 'DevOps',
    label: 'DevOps',
    shortDesc: 'Containerization, CI/CD pipelines, cloud infrastructure, and observability.',
    defaultTechs: ['Docker', 'Git', 'CI/CD', 'GitHub Actions', 'Linux'],
    angle: 240,
  },
  {
    key: 'Vibe Coding',
    label: 'Vibe Coding',
    shortDesc: 'AI-assisted development speed, prompt engineering, and agentic LLM workflows.',
    defaultTechs: ['Prompt Engineering', 'AI Coding Tools', 'LLM Workflows'],
    angle: 300,
  },
];

export const SKILL_KEYS = SKILL_DIMENSION_META.map((d) => d.key);

export function getProficiencyLabel(score) {
  if (score <= 2) return 'Beginner';
  if (score <= 4) return 'Basic';
  if (score <= 6) return 'Intermediate';
  if (score <= 8) return 'Advanced';
  return 'Expert';
}
