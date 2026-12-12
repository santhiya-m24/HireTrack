const mongoose = require('mongoose');
const bcrypt = require('bcrypt');

const experienceSchema = new mongoose.Schema(
  {
    title: { type: String, trim: true, required: true },
    company: { type: String, trim: true, required: true },
    location: { type: String, trim: true, default: '' },
    startDate: { type: String, trim: true, default: '' },
    endDate: { type: String, trim: true, default: 'Present' },
    description: { type: String, trim: true, default: '' }
  },
  { _id: true }
);

const educationSchema = new mongoose.Schema(
  {
    degree: { type: String, trim: true, required: true },
    institution: { type: String, trim: true, required: true },
    year: { type: String, trim: true, default: '' }
  },
  { _id: true }
);

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Full name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [80, 'Name cannot exceed 80 characters']
    },
    email: {
      type: String,
      required: [true, 'Email address is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email address']
    },
    password: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false
    },
    role: {
      type: String,
      enum: {
        values: ['job_seeker', 'recruiter', 'admin'],
        message: 'Role must be job_seeker, recruiter, or admin'
      },
      default: 'job_seeker'
    },
    isActive: {
      type: Boolean,
      default: true
    },
    phone: {
      type: String,
      trim: true,
      default: ''
    },
    location: {
      type: String,
      trim: true,
      default: ''
    },
    headline: {
      type: String,
      trim: true,
      maxlength: [140, 'Headline cannot exceed 140 characters'],
      default: ''
    },
    bio: {
      type: String,
      trim: true,
      maxlength: [1500, 'Bio cannot exceed 1500 characters'],
      default: ''
    },
    skills: {
      type: [String],
      default: []
    },
    experience: {
      type: [experienceSchema],
      default: []
    },
    education: {
      type: [educationSchema],
      default: []
    },
    resume: {
      filename: { type: String, default: '' },
      originalName: { type: String, default: '' },
      mimeType: { type: String, default: '' },
      size: { type: Number, default: 0 },
      path: { type: String, default: '' },
      uploadedAt: { type: Date }
    },
    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      default: null
    }
  },
  {
    timestamps: true
  }
);

userSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.comparePassword = async function comparePassword(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
