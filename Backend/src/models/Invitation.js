import mongoose from 'mongoose';

const invitationSchema = new mongoose.Schema(
  {
    squad: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Squad',
      required: true,
    },
    inviter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    invitee: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    role: {
      type: String,
      trim: true,
      default: 'Collaborator',
      maxlength: [80, 'Role cannot exceed 80 characters'],
    },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'rejected', 'cancelled'],
      default: 'pending',
    },
    respondedAt: {
      type: Date,
    },
  },
  {
    timestamps: true,
    collection: 'invitations',
  }
);

invitationSchema.index(
  { squad: 1, invitee: 1 },
  { unique: true, partialFilterExpression: { status: 'pending' } }
);
invitationSchema.index({ invitee: 1, status: 1 });

export const Invitation = mongoose.model('Invitation', invitationSchema);
export default Invitation;
