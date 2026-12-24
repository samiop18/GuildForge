import crypto from 'crypto';
import mongoose from 'mongoose';

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

const authSessionSchema = new mongoose.Schema(
  {
    sessionId: {
      type: String,
      required: true,
      unique: true,
      default: () => crypto.randomBytes(24).toString('hex'),
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    tokenVersion: {
      type: Number,
      default: 0,
    },
    role: {
      type: String,
      default: 'user',
    },
    authMethod: {
      type: String,
      enum: ['password', 'github', 'register'],
      default: 'password',
    },
    userAgent: {
      type: String,
      trim: true,
      default: '',
      maxlength: 256,
    },
    ipAddress: {
      type: String,
      trim: true,
      default: '',
      maxlength: 100,
    },
    issuedAt: {
      type: Date,
      default: Date.now,
    },
    lastActiveAt: {
      type: Date,
      default: Date.now,
    },
    expiresAt: {
      type: Date,
      required: true,
      default: () => new Date(Date.now() + SEVEN_DAYS_MS),
    },
    revokedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    collection: 'auth_sessions',
  }
);

// Automatically purge expired 7-day session records in MongoDB
authSessionSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
authSessionSchema.index({ userId: 1, revokedAt: 1, expiresAt: 1 });

export const AuthSession = mongoose.model('AuthSession', authSessionSchema);
export { SEVEN_DAYS_MS };
export default AuthSession;
