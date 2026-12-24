import mongoose from 'mongoose';
import { University } from '../models/University.js';

export function normalizeUniversityName(name) {
  if (!name || typeof name !== 'string') return '';
  return name.trim().replace(/\s+/g, ' ').toLowerCase();
}

/**
 * Resolves an existing University document by ObjectId or name, or creates a new
 * University document when a non-empty university name is provided.
 */
export async function resolveOrCreateUniversity({
  universityId,
  universityName,
  shortName = '',
  domain = '',
  country = '',
} = {}) {
  if (universityId && mongoose.isValidObjectId(universityId)) {
    const foundById = await University.findById(universityId);
    if (foundById) return foundById;
  }

  const trimmed =
    typeof universityName === 'string' ? universityName.trim().replace(/\s+/g, ' ') : '';
  if (!trimmed) return null;

  const normalizedName = trimmed.toLowerCase();
  const existing = await University.findOne({ normalizedName });
  if (existing) return existing;

  try {
    return await University.create({
      name: trimmed,
      normalizedName,
      shortName: typeof shortName === 'string' ? shortName.trim() : '',
      domain: typeof domain === 'string' ? domain.trim().toLowerCase() : '',
      country: typeof country === 'string' ? country.trim() : '',
    });
  } catch (err) {
    if (err?.code === 11000) {
      return University.findOne({ normalizedName });
    }
    throw err;
  }
}
