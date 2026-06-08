import mongoose from 'mongoose';

const candidateSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  email: {
    type: String,
    required: true,
  },
  phone: {
    type: String,
  },
  skills: {
    type: [String],
    default: [],
  },
  matchScore: {
    type: Number,
    default: 0,
  },
  status: {
    type: String,
    enum: ['Applied', 'Shortlisted', 'Assessment', 'Interview', 'Rejected'],
    default: 'Applied',
  },
  resumeUrl: {
    type: String,
  },
  resumeText: {
    type: String,
  },
  headline: {
    type: String,
  },
  profilePicture: {
    type: String,
  },
  employmentHistory: [{
    company: String,
    role: String,
    startDate: Date,
    endDate: Date,
    description: String,
  }],
  easyScore: {
    type: Number,
    default: 0,
  },
  mediumScore: {
    type: Number,
    default: 0,
  },
  hardScore: {
    type: Number,
    default: 0,
  },
  jobId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Job',
  },
  assessmentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Assessment',
  },
}, {
  timestamps: true,
});

export default mongoose.model('Candidate', candidateSchema);
