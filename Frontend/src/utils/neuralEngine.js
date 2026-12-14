import { SKILL_KEYS } from '../data/skillDimensions';

/**
 * Local mock requirement analyzer for Phase 2 Neural Engine.
 * Designed to be replaced cleanly by a Gemini API backend service in Phase 3.
 */
export function analyzeRequirementsPrompt(rawQuery, developers = [], squads = []) {
  const query = (rawQuery || '').toLowerCase();

  // Base illustrative vector
  const vector = {
    Frontend: 3,
    Backend: 4,
    'AI/ML': 3,
    'UI/UX': 3,
    DevOps: 3,
    'Vibe Coding': 4,
  };

  const extractedTechs = {
    Frontend: [],
    Backend: [],
    'AI/ML': [],
    'UI/UX': [],
    DevOps: [],
    'Vibe Coding': [],
  };

  const rolesNeeded = [];

  // Keyword rules for deterministic, realistic demo vector extraction
  if (query.includes('backend') || query.includes('node') || query.includes('api') || query.includes('postgres')) {
    vector.Backend = 9;
    vector.DevOps = Math.max(vector.DevOps, 4);
    extractedTechs.Backend.push('Node.js', 'Express', 'REST APIs');
    rolesNeeded.push('Backend Developer');
  }

  if (query.includes('ai') || query.includes('ml') || query.includes('machine learning') || query.includes('llm') || query.includes('python')) {
    vector['AI/ML'] = query.includes('ai/ml') || query.includes('machine learning') ? 9 : 6;
    vector.Backend = Math.max(vector.Backend, 6);
    extractedTechs['AI/ML'].push('Python', 'Machine Learning', 'LLM Workflows');
    rolesNeeded.push('AI/ML Engineer');
  }

  if (query.includes('ui') || query.includes('ux') || query.includes('design') || query.includes('figma')) {
    vector['UI/UX'] = 9;
    vector.Frontend = Math.max(vector.Frontend, 7);
    extractedTechs['UI/UX'].push('Figma', 'Design Systems', 'Prototyping');
    rolesNeeded.push('UI/UX Designer');
  }

  if (query.includes('frontend') || query.includes('react') || query.includes('startup') || query.includes('web')) {
    vector.Frontend = 9;
    vector['UI/UX'] = Math.max(vector['UI/UX'], 7);
    extractedTechs.Frontend.push('React', 'JavaScript', 'Tailwind CSS');
    rolesNeeded.push('Frontend Developer');
  }

  if (query.includes('devops') || query.includes('docker') || query.includes('cloud') || query.includes('ci/cd')) {
    vector.DevOps = 9;
    extractedTechs.DevOps.push('Docker', 'CI/CD', 'Git');
    rolesNeeded.push('DevOps Engineer');
  }

  if (query.includes('vibe') || query.includes('rapid') || query.includes('prototype') || query.includes('prompt')) {
    vector['Vibe Coding'] = 9;
    extractedTechs['Vibe Coding'].push('Prompt Engineering', 'AI Coding Tools');
  }

  if (query.includes('fintech') || query.includes('hackathon') || query.includes('balanced')) {
    vector.Frontend = Math.max(vector.Frontend, 7);
    vector.Backend = Math.max(vector.Backend, 8);
    vector['UI/UX'] = Math.max(vector['UI/UX'], 7);
    vector['AI/ML'] = Math.max(vector['AI/ML'], 6);
    if (!extractedTechs.Backend.length) extractedTechs.Backend.push('Node.js', 'PostgreSQL');
    if (!extractedTechs.Frontend.length) extractedTechs.Frontend.push('React', 'Tailwind CSS');
    if (rolesNeeded.length === 0) rolesNeeded.push('Full-Stack Developer', 'UI/UX Designer');
  }

  // Exact prompt match for the spec's illustrative example
  if (
    query.includes('backend developer') &&
    query.includes('node') &&
    query.includes('ai project')
  ) {
    vector.Frontend = 2;
    vector.Backend = 9;
    vector['AI/ML'] = 6;
    vector['UI/UX'] = 1;
    vector.DevOps = 4;
    vector['Vibe Coding'] = 3;
  }

  const structuredVector = SKILL_KEYS.map((key) => {
    const score = vector[key];
    const relevance = score >= 8 ? 'Critical' : score >= 5 ? 'Supporting' : 'Optional';
    return {
      dimension: key,
      requiredProficiency: score,
      relevance,
      technologies: extractedTechs[key],
      requiredRole:
        score >= 7
          ? `${key} Specialist`
          : score >= 5
            ? `${key} Collaborator`
            : 'General Awareness',
    };
  });

  // Score developers against extracted vector
  const devRecommendations = developers
    .map((dev) => {
      let weightedSum = 0;
      let weightTotal = 0;
      const matchedSkills = [];
      const complementary = [];

      SKILL_KEYS.forEach((key) => {
        const req = vector[key];
        const actual = dev.skills[key] || 0;
        const weight = req >= 6 ? 2 : 1;
        const closeness = 10 - Math.min(10, Math.abs(req - actual));
        const bonus = actual >= req && req >= 6 ? 1.2 : 0;
        weightedSum += (closeness + bonus) * weight;
        weightTotal += 10 * weight;

        if (req >= 6 && actual >= 7) {
          matchedSkills.push(`${key} (${actual}/10)`);
        } else if (actual >= 8 && req < 6) {
          complementary.push(`${key} (${actual}/10)`);
        }
      });

      const matchPct = Math.min(98, Math.max(62, Math.round((weightedSum / weightTotal) * 100)));

      return {
        ...dev,
        matchPercentage: matchPct,
        whyMatch:
          matchedSkills.length > 0
            ? `Strong alignment in ${matchedSkills.join(', ')}.`
            : `Balanced generalist fit across your target stack.`,
        factors: {
          relevantSkills: matchedSkills.length ? matchedSkills : ['General Engineering'],
          complementaryExpertise: complementary.length
            ? complementary
            : ['Cross-functional collaboration'],
          roleCoverage: dev.primarySpecialization,
          technologyOverlap: Object.values(dev.technologies || {})
            .flat()
            .slice(0, 4),
          missingCoverage:
            complementary.length > 0
              ? `Adds bonus depth in ${complementary[0]}`
              : 'Covers core requested roles',
        },
      };
    })
    .sort((a, b) => b.matchPercentage - a.matchPercentage)
    .slice(0, 4);

  // Score squads against query & vector
  const squadRecommendations = squads
    .map((squad) => {
      const openRoleSkills = squad.openRoles
        .filter((r) => r.status === 'Open')
        .map((r) => r.skill);
      const categoryHit =
        (query.includes('fintech') && squad.category === 'FinTech') ||
        (query.includes('ai') && squad.category === 'AI/ML') ||
        (query.includes('web') && squad.category === 'Web Development');

      let score = 74 + (categoryHit ? 14 : 0);
      openRoleSkills.forEach((sk) => {
        if ((vector[sk] || 0) >= 6) score += 6;
      });
      const matchPercentage = Math.min(97, score);

      return {
        ...squad,
        matchPercentage,
        missingRoles: squad.openRoles.filter((r) => r.status === 'Open').map((r) => r.role),
        whyRelevant: categoryHit
          ? `Matches your ${squad.category} focus and has open complementary roles.`
          : `Active squad with ${squad.openRoles.filter((r) => r.status === 'Open').length} open positions aligned with your query.`,
        factors: {
          relevantSkills: openRoleSkills.length ? openRoleSkills : ['Multi-disciplinary'],
          complementaryExpertise: squad.technologies.slice(0, 3),
          roleCoverage: `${squad.memberIds.length}/${squad.maxSize} members active`,
          technologyOverlap: squad.technologies,
          missingCoverage: squad.openRoles
            .filter((r) => r.status === 'Open')
            .map((r) => r.role)
            .join(', ') || 'Team near capacity',
        },
      };
    })
    .sort((a, b) => b.matchPercentage - a.matchPercentage)
    .slice(0, 3);

  return {
    query: rawQuery,
    rolesNeeded: rolesNeeded.length ? [...new Set(rolesNeeded)] : ['Complementary Builder'],
    structuredVector,
    developerRecommendations: devRecommendations,
    squadRecommendations,
  };
}
