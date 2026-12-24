import { University } from '../models/University.js';
import { ApiError } from '../utils/ApiError.js';
import { sendSuccess } from '../utils/ApiResponse.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { resolveOrCreateUniversity } from '../utils/universityResolver.js';

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function serializeUniversity(doc) {
  if (!doc) return null;
  const obj = typeof doc.toObject === 'function' ? doc.toObject() : doc;
  return {
    id: obj._id?.toString(),
    name: obj.name,
    shortName: obj.shortName || '',
    domain: obj.domain || '',
    country: obj.country || '',
    isVerified: Boolean(obj.isVerified),
  };
}

export const listUniversities = asyncHandler(async (req, res) => {
  const rawQuery = (req.query?.q || '').toString().trim();
  const limitNum = Math.min(100, Math.max(1, Number.parseInt(req.query?.limit || '50', 10) || 50));

  const filter = {};
  if (rawQuery) {
    const safeRegex = new RegExp(escapeRegex(rawQuery), 'i');
    filter.$or = [{ name: safeRegex }, { shortName: safeRegex }, { domain: safeRegex }];
  }

  const universities = await University.find(filter).sort({ name: 1 }).limit(limitNum);

  return sendSuccess(res, 200, 'Universities retrieved.', {
    universities: universities.map(serializeUniversity),
  });
});

export const createOrResolveUniversity = asyncHandler(async (req, res) => {
  const { name, shortName, domain, country } = req.body || {};
  if (!name || typeof name !== 'string' || !name.trim()) {
    throw new ApiError(400, 'University name is required.');
  }

  const university = await resolveOrCreateUniversity({
    universityName: name,
    shortName,
    domain,
    country,
  });

  return sendSuccess(res, 201, 'University linked.', {
    university: serializeUniversity(university),
  });
});
