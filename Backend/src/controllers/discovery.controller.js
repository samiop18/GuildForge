import mongoose from 'mongoose';
import { University } from '../models/University.js';
import { User } from '../models/User.js';
import { ApiError } from '../utils/ApiError.js';
import { sendSuccess } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { serializePublicUser } from '../utils/userSerializer.js';

const SKILL_ALIAS_MAP = {
  frontend: 'frontend',
  backend: 'backend',
  aiml: 'aiMl',
  'ai/ml': 'aiMl',
  uiux: 'uiUx',
  'ui/ux': 'uiUx',
  devops: 'devOps',
  vibecoding: 'vibeCoding',
  'vibe coding': 'vibeCoding',
};

const SKILL_DIMENSIONS = [
  { key: 'frontend', legacyKey: 'frontend', roleLabel: 'Frontend Engineer' },
  { key: 'backend', legacyKey: 'backend', roleLabel: 'Backend Architect' },
  { key: 'aiMl', legacyKey: 'aiml', roleLabel: 'AI/ML Engineer' },
  { key: 'uiUx', legacyKey: 'uiux', roleLabel: 'UI/UX Designer' },
  { key: 'devOps', legacyKey: 'devops', roleLabel: 'DevOps Engineer' },
  { key: 'vibeCoding', legacyKey: 'vibeCoding', roleLabel: 'AI-Native Builder' },
];

const TECH_DIMENSIONS = SKILL_DIMENSIONS.map((d) => d.key);

function escapeRegex(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function parseCsvParam(rawValue) {
  if (!rawValue) return [];
  const items = Array.isArray(rawValue) ? rawValue : String(rawValue).split(',');
  return items.map((s) => String(s).trim()).filter(Boolean);
}

function normalizeSkillKeys(rawSkills) {
  if (!rawSkills || typeof rawSkills !== 'string') return [];
  return rawSkills
    .split(',')
    .map((s) => SKILL_ALIAS_MAP[s.trim().toLowerCase()])
    .filter(Boolean);
}

function parseMultiValueParam(rawValue) {
  if (!rawValue) return [];
  const items = Array.isArray(rawValue) ? rawValue : [rawValue];
  return items.map((s) => String(s).trim()).filter(Boolean);
}

const ROLE_KEYWORD_MAP = {
  'frontend engineer': /\b(frontend|front-end|react|vue|angular|next)\b/i,
  frontend: /\b(frontend|front-end|react|vue|angular|next)\b/i,
  'backend architect': /\b(backend|back-end|api|server|node|django|express)\b/i,
  backend: /\b(backend|back-end|api|server|node|django|express)\b/i,
  'ai/ml engineer': /\b(ai\/ml|ai|ml|llm)\b|machine learning|data science/i,
  'ai/ml': /\b(ai\/ml|ai|ml|llm)\b|machine learning|data science/i,
  'ui/ux designer': /\b(ui\/ux|ui|ux|figma|product design)\b|\bdesign/i,
  'ui/ux': /\b(ui\/ux|ui|ux|figma|product design)\b|\bdesign/i,
  'devops engineer': /\b(devops|cloud|infra|docker|kubernetes|sre)\b|ci\/cd/i,
  devops: /\b(devops|cloud|infra|docker|kubernetes|sre)\b|ci\/cd/i,
  'ai-native builder': /\b(vibe|prompt)\b|ai-native|vibe coding/i,
  'vibe coding': /\b(vibe|prompt)\b|ai-native|vibe coding/i,
};

function buildTechStackMatchClause(stackText) {
  const regex = new RegExp(escapeRegex(stackText), 'i');
  return {
    $or: [
      ...TECH_DIMENSIONS.map((dim) => ({ [`technologies.${dim}`]: regex })),
      { 'portfolio.technologies': regex },
      { technicalInterests: regex },
    ],
  };
}

function buildRoleFilterClauses(roleText) {
  const exactRegex = new RegExp(escapeRegex(roleText), 'i');
  const keywordRegex = ROLE_KEYWORD_MAP[roleText.toLowerCase()];
  const clauses = [
    { _computedRole: exactRegex },
    { specialization: exactRegex },
    { secondarySpecialization: exactRegex },
  ];
  if (keywordRegex) {
    clauses.push(
      { _computedRole: keywordRegex },
      { specialization: keywordRegex },
      { secondarySpecialization: keywordRegex }
    );
  }
  return clauses;
}

function buildComputedRoleExpr() {
  const sFrontend = { $ifNull: ['$skills.frontend', { $ifNull: ['$skillMatrix.frontend', 0] }] };
  const sBackend = { $ifNull: ['$skills.backend', { $ifNull: ['$skillMatrix.backend', 0] }] };
  const sAiMl = { $ifNull: ['$skills.aiMl', { $ifNull: ['$skillMatrix.aiml', 0] }] };
  const sUiUx = { $ifNull: ['$skills.uiUx', { $ifNull: ['$skillMatrix.uiux', 0] }] };
  const sDevOps = { $ifNull: ['$skills.devOps', { $ifNull: ['$skillMatrix.devops', 0] }] };
  const sVibe = { $ifNull: ['$skills.vibeCoding', { $ifNull: ['$skillMatrix.vibeCoding', 0] }] };

  const maxExpr = { $max: [sFrontend, sBackend, sAiMl, sUiUx, sDevOps, sVibe] };

  const topSkillRoleExpr = {
    $cond: [
      { $eq: [sFrontend, maxExpr] },
      'Frontend Engineer',
      {
        $cond: [
          { $eq: [sBackend, maxExpr] },
          'Backend Architect',
          {
            $cond: [
              { $eq: [sAiMl, maxExpr] },
              'AI/ML Engineer',
              {
                $cond: [
                  { $eq: [sUiUx, maxExpr] },
                  'UI/UX Designer',
                  {
                    $cond: [
                      { $eq: [sDevOps, maxExpr] },
                      'DevOps Engineer',
                      'AI-Native Builder',
                    ],
                  },
                ],
              },
            ],
          },
        ],
      },
    ],
  };

  return {
    $cond: [
      { $eq: ['$profileVisibility.showSkills', false] },
      { $ifNull: ['$specialization', 'Software Developer'] },
      topSkillRoleExpr,
    ],
  };
}

function buildCompatibilityExpr(viewerSkills) {
  if (!viewerSkills || typeof viewerSkills !== 'object') {
    return 82;
  }

  const diffs = [];
  const bonuses = [];

  for (const dim of SKILL_DIMENSIONS) {
    const u = Number(viewerSkills[dim.key] ?? 0);
    const tExpr = {
      $ifNull: [`$skills.${dim.key}`, { $ifNull: [`$skillMatrix.${dim.legacyKey}`, 0] }],
    };

    diffs.push({ $abs: { $subtract: [u, tExpr] } });

    if (u >= 7) {
      bonuses.push({ $cond: [{ $lte: [tExpr, 5] }, 3.5, 0] });
    } else if (u <= 5) {
      bonuses.push({ $cond: [{ $gte: [tExpr, 7] }, 3.5, 0] });
    }
  }

  const totalDiffExpr = { $add: diffs };
  const bonusExpr = bonuses.length > 0 ? { $add: bonuses } : 0;
  const rawScoreExpr = {
    $round: [
      {
        $add: [{ $subtract: [100, { $multiply: [totalDiffExpr, 1.4] }] }, bonusExpr],
      },
      0,
    ],
  };

  return {
    $cond: [
      { $eq: ['$profileVisibility.showSkills', false] },
      0,
      { $max: [64, { $min: [98, rawScoreExpr] }] },
    ],
  };
}

export const discoverDevelopers = asyncHandler(async (req, res) => {
  const {
    q,
    search,
    role,
    roles,
    gender,
    universityIds,
    universities,
    specialization,
    experience,
    experienceLevel,
    availability,
    technology,
    techStacks,
    skills,
    minProficiency,
    minFrontend,
    minBackend,
    minAiMl,
    minUiUx,
    minDevOps,
    minVibeCoding,
    collaboration,
    interest,
    category,
    hackathonInterest,
    sort = 'recent',
    excludeSelf,
    page = '1',
    limit = '12',
  } = req.query;

  const pageNum = Math.max(1, Number.parseInt(page, 10) || 1);
  const limitNum = Math.min(50, Math.max(1, Number.parseInt(limit, 10) || 12));
  const skip = (pageNum - 1) * limitNum;

  const andClauses = [
    { isActive: { $ne: false } },
    { 'profileVisibility.isPublic': { $ne: false } },
    { username: { $exists: true, $ne: null } },
  ];

  if (excludeSelf === 'true' && req.user?._id) {
    andClauses.push({ _id: { $ne: req.user._id } });
  }

  // Regex Search across Username, Name, University, Role, and Tech Stack
  const rawSearch = (q ?? search ?? '').toString().trim();
  if (rawSearch) {
    const tokens = rawSearch
      .split(/[\s,]+/)
      .map((t) => t.trim())
      .filter(Boolean)
      .slice(0, 6);

    for (const rawToken of tokens) {
      const cleanHandle = rawToken.replace(/^@+/, '');
      const tokenRegex = new RegExp(escapeRegex(rawToken), 'i');
      const handleRegex = cleanHandle ? new RegExp(escapeRegex(cleanHandle), 'i') : tokenRegex;

      const matchedUniversities = await University.find(
        {
          $or: [{ name: tokenRegex }, { shortName: tokenRegex }, { domain: tokenRegex }],
        },
        '_id'
      ).lean();
      const matchedUniIds = matchedUniversities.map((u) => u._id);

      const tokenOrClauses = [
        { username: handleRegex },
        { fullName: tokenRegex },
        { name: tokenRegex },
        { university: tokenRegex },
        { _computedRole: tokenRegex },
        { specialization: tokenRegex },
        { secondarySpecialization: tokenRegex },
        { bio: tokenRegex },
        { technicalInterests: tokenRegex },
        ...TECH_DIMENSIONS.map((dim) => ({ [`technologies.${dim}`]: tokenRegex })),
        { 'portfolio.technologies': tokenRegex },
      ];

      if (matchedUniIds.length > 0) {
        tokenOrClauses.push({ universityId: { $in: matchedUniIds } });
      }

      andClauses.push({ $or: tokenOrClauses });
    }
  }

  // 1. Role Filter (matches computed role from top skill OR user specialization)
  const selectedRoles = parseCsvParam(roles ?? role).filter(
    (r) => !['all', 'any'].includes(r.toLowerCase())
  );
  if (selectedRoles.length > 0) {
    const roleOrClauses = selectedRoles.flatMap((r) => buildRoleFilterClauses(r));
    andClauses.push({ $or: roleOrClauses });
  }

  // 2. Gender Filter (male, female, or not required / any)
  const normalizedGender = (gender || '').toString().trim().toLowerCase();
  if (normalizedGender === 'male' || normalizedGender === 'female') {
    andClauses.push({ gender: normalizedGender });
  }

  // 3. University Filter (single, multiple, or any — handles university names with commas)
  const requestedUniIds = parseCsvParam(universityIds).filter((id) =>
    mongoose.isValidObjectId(id)
  );
  const requestedUniNames = parseMultiValueParam(universities).filter(
    (u) => !['all', 'any', 'any university'].includes(u.toLowerCase())
  );

  if (requestedUniIds.length > 0 || requestedUniNames.length > 0) {
    const uniLookupOr = [];
    const uniObjectIds = requestedUniIds.map((id) => new mongoose.Types.ObjectId(id));
    if (uniObjectIds.length > 0) {
      uniLookupOr.push({ _id: { $in: uniObjectIds } });
    }
    const nameRegexes = requestedUniNames.map((n) => new RegExp(`^${escapeRegex(n)}$`, 'i'));
    if (nameRegexes.length > 0) {
      uniLookupOr.push({ name: { $in: nameRegexes } });
    }

    const uniDocs = uniLookupOr.length
      ? await University.find({ $or: uniLookupOr }, '_id name').lean()
      : [];

    const allUniIds = [
      ...uniObjectIds,
      ...uniDocs.map((u) => u._id),
    ];
    const allUniNames = new Set([
      ...requestedUniNames,
      ...uniDocs.map((u) => u.name).filter(Boolean),
    ]);

    const uniMatchOr = [];
    if (allUniIds.length > 0) {
      uniMatchOr.push({ universityId: { $in: allUniIds } });
    }
    for (const uName of allUniNames) {
      uniMatchOr.push({ university: new RegExp(`^${escapeRegex(uName)}$`, 'i') });
    }
    if (uniMatchOr.length > 0) {
      andClauses.push({ $or: uniMatchOr });
    }
  }

  // Legacy specialization filter support
  if (specialization && specialization !== 'All') {
    const specRegex = new RegExp(escapeRegex(specialization.trim()), 'i');
    andClauses.push({
      $or: [{ specialization: specRegex }, { secondarySpecialization: specRegex }],
    });
  }

  const expValue = experienceLevel || experience;
  if (expValue && expValue !== 'All') {
    andClauses.push({ experienceLevel: expValue });
  }

  if (availability && availability !== 'All') {
    andClauses.push({ availability });
  }

  if (hackathonInterest === 'true') {
    andClauses.push({ hackathonInterest: true });
  } else if (hackathonInterest === 'false') {
    andClauses.push({ hackathonInterest: false });
  }

  // 5. Required Tech Stacks (supports multiple comma-separated stacks + legacy `technology`)
  const requiredStacks = parseCsvParam(techStacks);
  if (technology && technology !== 'All') {
    requiredStacks.push(technology.trim());
  }
  const uniqueStacks = [...new Set(requiredStacks.map((s) => s.trim()).filter(Boolean))];
  for (const stack of uniqueStacks) {
    andClauses.push(buildTechStackMatchClause(stack));
  }

  if (collaboration && collaboration !== 'All') {
    andClauses.push({ collaborationPreferences: new RegExp(escapeRegex(collaboration.trim()), 'i') });
  }

  const interestValue = interest || category;
  if (interestValue && interestValue !== 'All') {
    const intRegex = new RegExp(escapeRegex(interestValue.trim()), 'i');
    andClauses.push({
      $or: [{ preferredProjectCategories: intRegex }, { technicalInterests: intRegex }],
    });
  }

  // 4. Individual 6-Axis Skill Thresholds
  const perAxisMins = {
    frontend: Math.min(10, Math.max(0, Number(minFrontend) || 0)),
    backend: Math.min(10, Math.max(0, Number(minBackend) || 0)),
    aiMl: Math.min(10, Math.max(0, Number(minAiMl) || 0)),
    uiUx: Math.min(10, Math.max(0, Number(minUiUx) || 0)),
    devOps: Math.min(10, Math.max(0, Number(minDevOps) || 0)),
    vibeCoding: Math.min(10, Math.max(0, Number(minVibeCoding) || 0)),
  };

  let hasAnySkillThreshold = false;
  for (const dim of SKILL_DIMENSIONS) {
    const threshold = perAxisMins[dim.key];
    if (threshold > 0) {
      hasAnySkillThreshold = true;
      andClauses.push({
        $or: [
          { [`skills.${dim.key}`]: { $gte: threshold } },
          { [`skillMatrix.${dim.legacyKey}`]: { $gte: threshold } },
        ],
      });
    }
  }

  // Legacy skills + minProficiency filter support
  const parsedMin = Math.min(10, Math.max(0, Number(minProficiency) || 0));
  const selectedSkillKeys = normalizeSkillKeys(skills);

  if (selectedSkillKeys.length > 0) {
    hasAnySkillThreshold = true;
    const threshold = Math.max(1, parsedMin);
    selectedSkillKeys.forEach((key) => {
      const legacyKey =
        key === 'aiMl' ? 'aiml' : key === 'uiUx' ? 'uiux' : key === 'devOps' ? 'devops' : key;
      andClauses.push({
        $or: [
          { [`skills.${key}`]: { $gte: threshold } },
          { [`skillMatrix.${legacyKey}`]: { $gte: threshold } },
        ],
      });
    });
  } else if (parsedMin > 0) {
    hasAnySkillThreshold = true;
    andClauses.push({
      $or: TECH_DIMENSIONS.map((dim) => ({ [`skills.${dim}`]: { $gte: parsedMin } })),
    });
  }

  if (hasAnySkillThreshold) {
    andClauses.push({ 'profileVisibility.showSkills': { $ne: false } });
  }

  const pipeline = [
    {
      $addFields: {
        _computedRole: buildComputedRoleExpr(),
        _compatibilityScore: buildCompatibilityExpr(req.user?.skills),
        _sortName: { $toLower: { $ifNull: ['$fullName', { $ifNull: ['$name', ''] }] } },
        _expRank: {
          $switch: {
            branches: [
              { case: { $eq: ['$experienceLevel', 'Expert'] }, then: 4 },
              { case: { $eq: ['$experienceLevel', 'Advanced'] }, then: 3 },
              { case: { $eq: ['$experienceLevel', 'Intermediate'] }, then: 2 },
              { case: { $eq: ['$experienceLevel', 'Beginner'] }, then: 1 },
            ],
            default: 0,
          },
        },
        _totalSkillScore: {
          $add: [
            { $ifNull: ['$skills.frontend', { $ifNull: ['$skillMatrix.frontend', 0] }] },
            { $ifNull: ['$skills.backend', { $ifNull: ['$skillMatrix.backend', 0] }] },
            { $ifNull: ['$skills.aiMl', { $ifNull: ['$skillMatrix.aiml', 0] }] },
            { $ifNull: ['$skills.uiUx', { $ifNull: ['$skillMatrix.uiux', 0] }] },
            { $ifNull: ['$skills.devOps', { $ifNull: ['$skillMatrix.devops', 0] }] },
            { $ifNull: ['$skills.vibeCoding', { $ifNull: ['$skillMatrix.vibeCoding', 0] }] },
          ],
        },
      },
    },
    { $match: { $and: andClauses } },
  ];

  let sortStage = { createdAt: -1, _id: -1 };
  if (sort === 'match' || sort === 'compatibility') {
    sortStage = { _compatibilityScore: -1, _totalSkillScore: -1, createdAt: -1 };
  } else if (sort === 'experience') {
    sortStage = { _expRank: -1, _totalSkillScore: -1, createdAt: -1 };
  } else if (sort === 'skill') {
    sortStage = { _totalSkillScore: -1, _expRank: -1, createdAt: -1 };
  } else if (sort === 'alphabetical') {
    sortStage = { _sortName: 1, _id: 1 };
  }

  pipeline.push(
    { $sort: sortStage },
    {
      $facet: {
        metadata: [{ $count: 'totalResults' }],
        results: [{ $skip: skip }, { $limit: limitNum }],
      },
    }
  );

  const [aggregated] = await User.aggregate(pipeline);
  const totalResults = aggregated?.metadata?.[0]?.totalResults || 0;
  const totalPages = Math.max(1, Math.ceil(totalResults / limitNum));
  const rawDevelopers = aggregated?.results || [];

  const developers = rawDevelopers.map((doc) => serializePublicUser(doc));

  return sendSuccess(res, 200, 'Developers retrieved.', {
    developers,
    pagination: {
      page: pageNum,
      limit: limitNum,
      totalResults,
      totalPages,
    },
  });
});

export const discoverDeveloperByUsername = asyncHandler(async (req, res) => {
  const normalizedUsername = req.params.username.trim().toLowerCase();
  const user = await User.findOne({ username: normalizedUsername, isActive: { $ne: false } });

  if (!user) {
    throw new ApiError(404, 'Developer profile not found.');
  }

  const isOwnerOrAdmin =
    req.user && (req.user._id.equals(user._id) || req.user.role === 'admin');

  if (user.profileVisibility?.isPublic === false && !isOwnerOrAdmin) {
    throw new ApiError(403, 'This developer profile is private.');
  }

  return sendSuccess(res, 200, 'Developer profile retrieved.', {
    developer: serializePublicUser(user),
  });
});
