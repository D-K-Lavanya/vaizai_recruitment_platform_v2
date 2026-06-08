import mongoose from 'mongoose';

const companySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
  },
  tier: {
    type: String,
    enum: ['starter', 'pro'],
    default: 'starter',
  },
  jobPostingCap: {
    type: Number,
    default: 10,
  },
  advancedAIEnabled: {
    type: Boolean,
    default: false,
  },
  neuralSortingEnabled: {
    type: Boolean,
    default: false,
  },
  subscriptionActive: {
    type: Boolean,
    default: false,
  },
  razorpayOrderId: {
    type: String,
  },
  razorpayPaymentId: {
    type: String,
  }
}, {
  timestamps: true,
});

export default mongoose.model('Company', companySchema);
