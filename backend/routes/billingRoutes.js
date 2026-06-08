import express from 'express';
import Razorpay from 'razorpay';
import crypto from 'crypto';
import auth from '../middleware/auth.js';
import Company from '../models/Company.js';
import User from '../models/User.js';

const router = express.Router();

// Use environment variables for Razorpay credentials
const RAZORPAY_KEY_ID = process.env.RAZORPAY_KEY_ID;
const RAZORPAY_KEY_SECRET = process.env.RAZORPAY_KEY_SECRET;

const razorpayInstance = new Razorpay({
  key_id: RAZORPAY_KEY_ID,
  key_secret: RAZORPAY_KEY_SECRET,
});

const USD_TO_INR_MULTIPLIER = 83.50;

/**
 * @route POST /api/billing/create-order
 * @desc Accepts target tiers and creates order in INR
 */
router.post('/create-order', auth, async (req, res) => {
  try {
    const { targetTier } = req.body;
    
    let amountINR;
    // Pricing for both Recruiter and Candidate
    if (targetTier === 'starter' || targetTier === 'candidate-starter') {
      amountINR = 199;
    } else if (targetTier === 'pro' || targetTier === 'candidate-pro') {
      amountINR = 299;
    } else if (targetTier === 'elite' || targetTier === 'candidate-elite') {
      amountINR = 599;
    } else {
      return res.status(400).json({ message: 'Invalid target tier selected' });
    }

    // Convert to lowest unit (paise)
    const amountPaise = Math.round(amountINR * 100);

    const options = {
      amount: amountPaise,
      currency: 'INR',
      receipt: `sub_${targetTier}_${Date.now()}`,
      notes: {
        tier: targetTier
      }
    };

    const order = await razorpayInstance.orders.create(options);

    res.status(200).json({
      success: true,
      order_id: order.id,
      amount: order.amount,
      currency: order.currency,
      tier: targetTier
    });
  } catch (error) {
    console.error('[BILLING_ERROR] Order creation failed:', error);
    res.status(500).json({ message: 'Failed to initiate payment order' });
  }
});

/**
 * @route POST /api/billing/verify-subscription
 * @desc Cryptographically confirm payment and update models
 */
router.post('/verify-subscription', auth, async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, selectedPlan } = req.body;

    // 1. Cryptographic Verification
    const hmac = crypto.createHmac('sha256', RAZORPAY_KEY_SECRET);
    hmac.update(razorpay_order_id + "|" + razorpay_payment_id);
    const generatedSignature = hmac.digest('hex');

    if (generatedSignature !== razorpay_signature) {
      return res.status(400).json({ success: false, message: 'Payment verification failed: Invalid signature' });
    }

    // 2. Update logic based on plan type
    let user = await User.findById(req.user.id).populate('company');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Candidate Tier Logic
    if (selectedPlan.startsWith('candidate-')) {
      const tier = selectedPlan.replace('candidate-', '');
      user.candidateTier = tier;
      user.razorpayOrderId = razorpay_order_id;
      user.razorpayPaymentId = razorpay_payment_id;
      await user.save();

      return res.status(200).json({
        success: true,
        message: `Subscription active! ${tier.charAt(0).toUpperCase() + tier.slice(1)} features unlocked.`,
        candidateTier: tier
      });
    }

    // Recruiter Plans
    let company;
    if (!user.company) {
      company = new Company({
        name: `${user.name}'s Organization`,
      });
    } else {
      company = await Company.findById(user.company._id);
    }

    // Apply Tier Specific Settings
    if (selectedPlan === 'starter') {
      company.tier = 'starter';
      company.jobPostingCap = 10;
      company.advancedAIEnabled = false;
      company.neuralSortingEnabled = false;
    } else if (selectedPlan === 'pro') {
      company.tier = 'pro';
      company.jobPostingCap = 50;
      company.advancedAIEnabled = true;
      company.neuralSortingEnabled = true;
    } else if (selectedPlan === 'elite') {
      company.tier = 'pro'; // Reuse pro settings or add custom elite logic
      company.jobPostingCap = 100;
      company.advancedAIEnabled = true;
      company.neuralSortingEnabled = true;
    } else {
      return res.status(400).json({ message: 'Invalid plan selected during verification' });
    }

    company.subscriptionActive = true;
    company.razorpayOrderId = razorpay_order_id;
    company.razorpayPaymentId = razorpay_payment_id;
    
    await company.save();

    if (!user.company) {
      user.company = company._id;
      await user.save();
    }

    res.status(200).json({
      success: true,
      message: 'Subscription active. Enterprise features enabled.',
      tier: company.tier
    });
  } catch (error) {
    console.error('[BILLING_ERROR] Verification failed:', error);
    res.status(500).json({ message: 'Internal server error during payment verification' });
  }
});

export default router;
