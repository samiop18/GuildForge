import mongoose from 'mongoose';

const universitySchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'University name is required'],
      trim: true,
      maxlength: [160, 'University name cannot exceed 160 characters'],
    },
    normalizedName: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    shortName: {
      type: String,
      trim: true,
      default: '',
      maxlength: [32, 'Short name cannot exceed 32 characters'],
    },
    domain: {
      type: String,
      trim: true,
      lowercase: true,
      default: '',
    },
    country: {
      type: String,
      trim: true,
      default: '',
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
    collection: 'universities',
  }
);

universitySchema.index({ name: 1 });

universitySchema.pre('validate', function () {
  if (this.name) {
    this.name = this.name.trim().replace(/\s+/g, ' ');
    this.normalizedName = this.name.toLowerCase();
  }
});

export const University = mongoose.model('University', universitySchema);
export default University;
