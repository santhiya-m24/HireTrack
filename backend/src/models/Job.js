const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Job title is required'],
      trim: true,
      maxlength: [140, 'Job title cannot exceed 140 characters']
    },
    description: {
      type: String,
      required: [true, 'Job description is required'],
      trim: true
    },
    requirements: {
      type: [String],
      default: []
    },
    responsibilities: {
      type: [String],
      default: []
    },
    skills: {
      type: [String],
      default: []
    },
    category: {
      type: String,
      trim: true,
      default: 'Engineering'
    },
    location: {
      type: String,
      required: [true, 'Job location is required'],
      trim: true
    },
    workMode: {
      type: String,
      enum: ['On-site', 'Remote', 'Hybrid'],
      default: 'Hybrid'
    },
    jobType: {
      type: String,
      enum: ['Full-time', 'Part-time', 'Contract', 'Internship'],
      default: 'Full-time'
    },
    experienceLevel: {
      type: String,
      enum: ['Entry', 'Mid', 'Senior', 'Lead'],
      default: 'Mid'
    },
    salaryMin: {
      type: Number,
      min: 0,
      default: 0
    },
    salaryMax: {
      type: Number,
      min: 0,
      default: 0
    },
    currency: {
      type: String,
      default: 'USD',
      trim: true
    },
    openings: {
      type: Number,
      min: 1,
      default: 1
    },
    deadline: {
      type: Date,
      default: null
    },
    status: {
      type: String,
      enum: ['Open', 'Closed', 'Paused'],
      default: 'Open'
    },
    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Company',
      required: true
    },
    recruiter: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    applicantsCount: {
      type: Number,
      default: 0
    }
  },
  {
    timestamps: true
  }
);

jobSchema.index({ title: 'text', description: 'text', skills: 'text', location: 'text' });

module.exports = mongoose.model('Job', jobSchema);
