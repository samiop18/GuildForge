import crypto from 'crypto';
import mongoose from 'mongoose';
import { normalizeAndSyncRoleSlots } from '../utils/roleSlotHelper.js';

function createReqSkillField() {
  return {
    type: Number,
    default: 5,
    min: [0, 'Required skill score cannot be negative'],
    max: [10, 'Required skill score cannot exceed 10'],
  };
}

const squadMemberSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    role: {
      type: String,
      enum: ['Owner', 'Admin', 'Member'],
      default: 'Member',
    },
    positionTitle: {
      type: String,
      trim: true,
      default: 'Collaborator',
      maxlength: [80, 'Role position title cannot exceed 80 characters'],
    },
    joinedAt: {
      type: Date,
      default: Date.now,
    },
    membershipStatus: {
      type: String,
      enum: ['active', 'left'],
      default: 'active',
    },
  },
  { _id: false }
);

const requiredRoleSchema = new mongoose.Schema(
  {
    role: {
      type: String,
      required: true,
      trim: true,
      maxlength: [80, 'Role title cannot exceed 80 characters'],
    },
    skill: {
      type: String,
      trim: true,
      default: 'Frontend',
    },
    slots: {
      type: Number,
      default: 1,
      min: [1, 'Role must have at least 1 slot'],
      max: [12, 'Role slots cannot exceed 12'],
    },
    filledSlots: {
      type: Number,
      default: 0,
      min: [0, 'Filled slots cannot be negative'],
      max: [12, 'Filled slots cannot exceed 12'],
    },
    isLeaderSlot: {
      type: Boolean,
      default: false,
    },
    status: {
      type: String,
      enum: ['Open', 'Filled'],
      default: 'Open',
    },
  },
  { _id: false }
);

const squadSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Squad name is required'],
      trim: true,
      maxlength: [80, 'Squad name cannot exceed 80 characters'],
    },
    initials: {
      type: String,
      trim: true,
      uppercase: true,
      maxlength: 2,
    },
    slug: {
      type: String,
      trim: true,
      lowercase: true,
      unique: true,
    },
    description: {
      type: String,
      trim: true,
      default: '',
      maxlength: [1000, 'Description cannot exceed 1000 characters'],
    },
    logo: {
      type: String,
      default: '',
    },
    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    leaderRole: {
      type: String,
      trim: true,
      default: 'Squad Lead',
      maxlength: [80, 'Leader role cannot exceed 80 characters'],
    },
    members: {
      type: [squadMemberSchema],
      default: [],
    },
    projectTitle: {
      type: String,
      required: [true, 'Project title is required'],
      trim: true,
      maxlength: [120, 'Project title cannot exceed 120 characters'],
    },
    projectDescription: {
      type: String,
      trim: true,
      default: '',
      maxlength: [2000, 'Project description cannot exceed 2000 characters'],
    },
    category: {
      type: String,
      trim: true,
      default: 'AI/ML',
    },
    technologies: {
      type: [String],
      default: [],
    },
    expectedOutcome: {
      type: String,
      trim: true,
      default: 'Working MVP',
    },
    requiredSkills: {
      frontend: createReqSkillField(),
      backend: createReqSkillField(),
      aiMl: createReqSkillField(),
      uiUx: createReqSkillField(),
      devOps: createReqSkillField(),
      vibeCoding: createReqSkillField(),
    },
    requiredRoles: {
      type: [requiredRoleSchema],
      default: [],
    },
    maximumMembers: {
      type: Number,
      default: 4,
      min: [2, 'Squad maximum size must be at least 2'],
      max: [12, 'Squad maximum size cannot exceed 12'],
    },
    minimumMembers: {
      type: Number,
      default: 2,
      min: [1, 'Squad minimum size must be at least 1'],
      max: [12, 'Squad minimum size cannot exceed 12'],
    },
    minFemaleMembers: {
      type: Number,
      default: 0,
      min: [0, 'Minimum female members cannot be negative'],
      max: [12, 'Minimum female members cannot exceed 12'],
    },
    targetNetwork: {
      type: String,
      enum: ['within_university', 'any_university'],
      default: 'any_university',
    },
    university: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'University',
      default: null,
    },
    universityName: {
      type: String,
      trim: true,
      default: '',
    },
    collaborationMode: {
      type: String,
      enum: ['remote', 'onsite', 'hybrid'],
      default: 'remote',
    },
    preferredExperience: {
      type: String,
      trim: true,
      default: 'Intermediate',
    },
    duration: {
      type: String,
      trim: true,
      default: '4 Weeks',
    },
    hackathonParticipation: {
      type: Boolean,
      default: true,
    },
    visibility: {
      type: String,
      enum: ['public', 'private'],
      default: 'public',
    },
    status: {
      type: String,
      enum: ['recruiting', 'full', 'active', 'completed', 'archived'],
      default: 'recruiting',
    },
  },
  {
    timestamps: true,
    collection: 'squads',
  }
);

squadSchema.index({ owner: 1 });
squadSchema.index({ 'members.userId': 1 });
squadSchema.index({ visibility: 1, status: 1, category: 1 });
squadSchema.index({ targetNetwork: 1, university: 1 });

squadSchema.pre('validate', function () {
  if (!this.initials && this.name) {
    this.initials = this.name
      .split(/\s+/)
      .map((w) => w[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  }

  if (!this.slug && this.name) {
    const base =
      this.name
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 48) || 'squad';
    const suffix = crypto.randomBytes(3).toString('hex');
    this.slug = `${base}-${suffix}`;
  }
});

squadSchema.pre('save', function () {
  this.requiredRoles = normalizeAndSyncRoleSlots({
    requiredRoles: this.requiredRoles,
    members: this.members,
    ownerId: this.owner,
    leaderRole: this.leaderRole,
    maximumMembers: this.maximumMembers,
  });

  const activeCount = (this.members || []).filter((m) => m.membershipStatus === 'active').length;
  if (activeCount >= this.maximumMembers) {
    if (this.status === 'recruiting') {
      this.status = 'full';
    }
  } else {
    if (this.status === 'full') {
      this.status = 'recruiting';
    }
    // Private visibility is permitted only when the squad is full
    if (this.visibility === 'private') {
      this.visibility = 'public';
    }
  }
});

export const Squad = mongoose.model('Squad', squadSchema);
export default Squad;
