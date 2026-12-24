import mongoose from 'mongoose';

const joinRequestSchema = new mongoose.Schema(
  {
    squad: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Squad',
      required: true,
    },
    applicant: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    role: {
      type: String,
      required: [true, 'Requested role is required'],
      trim: true,
      maxlength: [80, 'Role cannot exceed 80 characters'],
    },
    intro: {
      type: String,
      trim: true,
      default: '',
      maxlength: [1000, 'Introduction cannot exceed 1000 characters'],
    },
    motivation: {
      type: String,
      trim: true,
      default: '',
      maxlength: [1000, 'Motivation cannot exceed 1000 characters'],
    },
    experience: {
      type: String,
      trim: true,
      default: '',
      maxlength: [500, 'Experience cannot exceed 500 characters'],
    },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'rejected', 'cancelled'],
      default: 'pending',
    },
    reviewedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
    reviewedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
    collection: 'joinrequests',
  }
);

joinRequestSchema.index(
  { squad: 1, applicant: 1 },
  { unique: true, partialFilterExpression: { status: 'pending' } }
);
joinRequestSchema.index({ applicant: 1, status: 1 });

export const JoinRequest = mongoose.model('JoinRequest', joinRequestSchema);
export default JoinRequest;
