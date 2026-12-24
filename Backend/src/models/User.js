import crypto from 'crypto';
import bcrypt from 'bcrypt';
import mongoose from 'mongoose';

const SKILL_KEYS = ['frontend', 'backend', 'aiMl', 'uiUx', 'devOps', 'vibeCoding'];

function createSkillScoreField() {
  return {
    type: Number,
    default: 0,
    min: [0, 'Skill score cannot be less than 0'],
    max: [10, 'Skill score cannot exceed 10'],
    validate: {
      validator: (val) => Number.isFinite(val) && val >= 0 && val <= 10,
      message: 'Skill score must be a valid number between 0 and 10',
    },
  };
}

const portfolioProjectSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Project title is required'],
      trim: true,
      maxlength: [120, 'Project title cannot exceed 120 characters'],
    },
    description: {
      type: String,
      trim: true,
      default: '',
      maxlength: [1000, 'Project description cannot exceed 1000 characters'],
    },
    technologies: {
      type: [String],
      default: [],
    },
    githubUrl: {
      type: String,
      trim: true,
      default: '',
    },
    liveUrl: {
      type: String,
      trim: true,
      default: '',
    },
    category: {
      type: String,
      trim: true,
      default: '',
    },
    status: {
      type: String,
      enum: ['Idea', 'In Progress', 'Completed', 'Archived'],
      default: 'Completed',
    },
  },
  { timestamps: true }
);

const githubAccountSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      trim: true,
    },
    username: {
      type: String,
      trim: true,
      default: '',
    },
    avatarUrl: {
      type: String,
      trim: true,
      default: '',
    },
    profileUrl: {
      type: String,
      trim: true,
      default: '',
    },
    bio: {
      type: String,
      trim: true,
      default: '',
    },
    publicRepos: {
      type: Number,
      default: 0,
      min: 0,
    },
    followers: {
      type: Number,
      default: 0,
      min: 0,
    },
    following: {
      type: Number,
      default: 0,
      min: 0,
    },
    accessToken: {
      type: String,
      select: false,
    },
    connectedAt: {
      type: Date,
    },
    lastSyncedAt: {
      type: Date,
    },
  },
  { _id: false }
);

const userSchema = new mongoose.Schema(
  {
    // Basic Information
    fullName: {
      type: String,
      trim: true,
      maxlength: [80, 'Full name cannot exceed 80 characters'],
    },
    name: {
      type: String,
      trim: true,
      maxlength: [80, 'Name cannot exceed 80 characters'],
    },
    username: {
      type: String,
      trim: true,
      lowercase: true,
      unique: true,
      sparse: true,
      match: [
        /^[a-zA-Z0-9_-]{3,39}$/,
        'Username must be 3-39 characters using letters, numbers, underscores, or hyphens',
      ],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      trim: true,
      lowercase: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'Please provide a valid email address'],
    },
    password: {
      type: String,
      select: false,
    },
    avatar: {
      type: String,
      default: '',
    },
    bio: {
      type: String,
      trim: true,
      default: '',
      maxlength: [500, 'Bio cannot exceed 500 characters'],
    },
    location: {
      type: String,
      trim: true,
      default: '',
      maxlength: [100, 'Location cannot exceed 100 characters'],
    },

    // Gender & University Linkage
    gender: {
      type: String,
      enum: ['male', 'female', 'others'],
      default: 'others',
    },
    universityId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'University',
      default: null,
    },
    university: {
      type: String,
      trim: true,
      default: '',
    },
    githubId: {
      type: String,
      trim: true,
      unique: true,
      sparse: true,
    },

    // Structured GitHub OAuth & Profile Sync Subdocument
    github: {
      type: githubAccountSchema,
      default: undefined,
    },

    // Professional Information
    specialization: {
      type: String,
      trim: true,
      default: '',
      maxlength: [100, 'Specialization cannot exceed 100 characters'],
    },
    secondarySpecialization: {
      type: String,
      trim: true,
      default: '',
      maxlength: [100, 'Secondary specialization cannot exceed 100 characters'],
    },
    experienceLevel: {
      type: String,
      enum: ['Beginner', 'Intermediate', 'Advanced', 'Expert'],
      default: 'Intermediate',
    },
    technicalInterests: {
      type: [String],
      default: [],
    },
    preferredProjectCategories: {
      type: [String],
      default: [],
    },
    collaborationPreferences: {
      type: String,
      trim: true,
      default: '',
      maxlength: [200, 'Collaboration preferences cannot exceed 200 characters'],
    },
    availability: {
      type: String,
      enum: ['Available', 'Evenings & Weekends', 'Busy', 'Open to Hackathons', 'Not Available'],
      default: 'Available',
    },
    hackathonInterest: {
      type: Boolean,
      default: true,
    },

    // Six-Dimensional Skill Matrix (0 - 10)
    skills: {
      frontend: createSkillScoreField(),
      backend: createSkillScoreField(),
      aiMl: createSkillScoreField(),
      uiUx: createSkillScoreField(),
      devOps: createSkillScoreField(),
      vibeCoding: createSkillScoreField(),
    },

    // Legacy skillMatrix object preserved for backward compatibility
    skillMatrix: {
      frontend: createSkillScoreField(),
      backend: createSkillScoreField(),
      aiml: createSkillScoreField(),
      uiux: createSkillScoreField(),
      devops: createSkillScoreField(),
      vibeCoding: createSkillScoreField(),
    },

    // Technologies per dimension
    technologies: {
      frontend: { type: [String], default: [] },
      backend: { type: [String], default: [] },
      aiMl: { type: [String], default: [] },
      uiUx: { type: [String], default: [] },
      devOps: { type: [String], default: [] },
      vibeCoding: { type: [String], default: [] },
    },

    // Portfolio Projects
    portfolio: {
      type: [portfolioProjectSchema],
      default: [],
    },

    // Privacy & Visibility Controls
    profileVisibility: {
      isPublic: { type: Boolean, default: true },
      showSkills: { type: Boolean, default: true },
      showPortfolio: { type: Boolean, default: true },
      showAvailability: { type: Boolean, default: true },
    },

    // Account Information
    role: {
      type: String,
      enum: ['user', 'moderator', 'admin'],
      default: 'user',
    },
    permissions: {
      type: [String],
      default: [],
    },
    tokenVersion: {
      type: Number,
      default: 0,
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    passwordResetTokenHash: {
      type: String,
      select: false,
    },
    passwordResetExpiresAt: {
      type: Date,
      select: false,
    },
  },
  {
    timestamps: true,
    collection: 'users',
  }
);

userSchema.index({ specialization: 1 });
userSchema.index({ availability: 1 });
userSchema.index({ experienceLevel: 1 });
userSchema.index({ universityId: 1 });
userSchema.index({ gender: 1 });
userSchema.index({ 'github.id': 1 }, { unique: true, sparse: true });

userSchema.pre('save', async function () {
  if (this.fullName && !this.name) {
    this.name = this.fullName;
  } else if (this.name && !this.fullName) {
    this.fullName = this.name;
  }

  if (this.github?.id && !this.githubId) {
    this.githubId = String(this.github.id);
  }

  if (this.isModified('skills')) {
    this.skillMatrix = {
      frontend: this.skills?.frontend ?? 0,
      backend: this.skills?.backend ?? 0,
      aiml: this.skills?.aiMl ?? 0,
      uiux: this.skills?.uiUx ?? 0,
      devops: this.skills?.devOps ?? 0,
      vibeCoding: this.skills?.vibeCoding ?? 0,
    };
  }

  if (this.isModified('password') && this.password) {
    this.password = await bcrypt.hash(this.password, 12);
  }
});

userSchema.methods.comparePassword = async function (candidatePassword) {
  if (!this.password || !candidatePassword) return false;
  return bcrypt.compare(candidatePassword, this.password);
};

userSchema.methods.createPasswordResetToken = function () {
  const rawToken = crypto.randomBytes(32).toString('hex');
  this.passwordResetTokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');
  this.passwordResetExpiresAt = new Date(Date.now() + 15 * 60 * 1000);
  return rawToken;
};

export const User = mongoose.model('User', userSchema);
export { SKILL_KEYS };
export default User;
