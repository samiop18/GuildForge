import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const nodeEnv = process.env.NODE_ENV || 'development';

function parseList(raw, fallback = []) {
  if (raw === undefined) return fallback;
  return raw
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

function normalizeOriginList(raw, fallback = []) {
  return parseList(raw, fallback).map((origin) => origin.replace(/\/+$/, ''));
}

const corsOrigins = normalizeOriginList(process.env.CLIENT_URL, ['http://localhost:5173']);
const resolvedBackendUrl = (
  process.env.BACKEND_URL ||
  process.env.RENDER_EXTERNAL_URL ||
  `http://localhost:${Number(process.env.PORT) || 3000}`
)
  .trim()
  .replace(/\/+$/, '');
const isHostedHttps =
  nodeEnv === 'production' ||
  process.env.RENDER === 'true' ||
  Boolean(process.env.RENDER_EXTERNAL_URL) ||
  resolvedBackendUrl.startsWith('https://');

export const env = {
  nodeEnv,
  isProduction: nodeEnv === 'production',
  isHostedHttps,
  isTest: nodeEnv === 'test',
  port: Number(process.env.PORT) || 3000,
  backendUrl: resolvedBackendUrl,
  frontendUrl: (process.env.FRONTEND_URL || corsOrigins[0] || 'http://localhost:5173')
    .trim()
    .replace(/\/+$/, ''),
  mongoUri: process.env.MONGODB_URI || process.env.MONGO_URI || '',
  mongoDnsServers: parseList(
    process.env.MONGO_DNS_SERVERS,
    isHostedHttps ? [] : ['8.8.8.8', '8.8.4.4']
  ),
  jwtSecret: process.env.JWT_SECRET || '',
  sessionTtlDays: 7,
  sessionTtlMs: 7 * 24 * 60 * 60 * 1000,
  jwtExpiresIn: '7d',
  cookieName: process.env.COOKIE_NAME || 'guildTokens',
  oauthCookieName: 'gf_oauth_state',
  cookieSameSite: process.env.COOKIE_SAME_SITE || (isHostedHttps ? 'none' : 'lax'),
  corsOrigins,
  githubClientId: process.env.GITHUB_CLIENT_ID || '',
  githubClientSecret: process.env.GITHUB_CLIENT_SECRET || '',
  githubCallbackUrl:
    process.env.GITHUB_CALLBACK_URL ||
    `http://localhost:${Number(process.env.PORT) || 3000}/api/auth/github/callback`,
  authRateLimitWindowMs: Number(process.env.AUTH_RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
  authRateLimitMax: Number(process.env.AUTH_RATE_LIMIT_MAX) || 25,
  apiRateLimitWindowMs: Number(process.env.API_RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,
  apiRateLimitMax: Number(process.env.API_RATE_LIMIT_MAX) || 200,
};

export function validateEnvironment() {
  const missing = [];
  if (!env.mongoUri) missing.push('MONGO_URI (or MONGODB_URI)');
  if (!env.jwtSecret) missing.push('JWT_SECRET');

  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  }
}

export function isGitHubOAuthConfigured() {
  return Boolean(env.githubClientId && env.githubClientSecret && env.githubCallbackUrl);
}
