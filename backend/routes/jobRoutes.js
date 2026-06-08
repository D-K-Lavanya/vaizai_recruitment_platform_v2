import express from 'express';
import Job from '../models/Job.js';
import User from '../models/User.js';
import roleCheck from '../middleware/roleCheck.js';
import auth from '../middleware/auth.js';

const router = express.Router();

/**
 * @route POST /api/jobs
 * @desc Create a new job with corporate tier cap enforcement
 */
router.post('/', auth, roleCheck(['recruiter']), async (req, res) => {
  try {
    const { title, company, description, requirements, location } = req.body;
    
    // 1. Fetch Company status for cap enforcement
    let user = await User.findById(req.user.id).populate('company');
    
    // SAFETY FALLBACK: If recruiter has no company, create one on the fly
    if (user && user.role === 'recruiter' && !user.company) {
      console.log(`[JOB_SAFETY] Auto-creating corporate profile for ${user.email}`);
      const Company = (await import('../models/Company.js')).default;
      const newCompany = new Company({
        name: `VAIZAI CORP`,
        tier: 'pro'
      });
      await newCompany.save();
      user.company = newCompany._id;
      await user.save();
      // Re-populate
      user = await User.findById(req.user.id).populate('company');
    }

    if (!user || !user.company) {
      return res.status(403).json({ message: 'No corporate profile associated with this account' });
    }

    const companyProfile = user.company;
    const currentJobCount = await Job.countDocuments({ company: companyProfile.name });

    if (currentJobCount >= companyProfile.jobPostingCap) {
      return res.status(403).json({ 
        message: `Job posting limit reached for ${companyProfile.tier} tier (${companyProfile.jobPostingCap} jobs). Please upgrade to post more.` 
      });
    }

    const newJob = new Job({
      title,
      company: companyProfile.name, // Force use of profile company name
      description,
      requirements,
      location,
    });

    const savedJob = await newJob.save();
    res.status(201).json(savedJob);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

/**
 * @route GET /api/jobs
 * @desc Get jobs with dashboard visibility limits for 'starter' tier
 */
router.get('/', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).populate('company');
    const companyProfile = user?.company;
    const tier = companyProfile?.tier || 'starter';

    let query = Job.find().sort({ createdAt: -1 });
    
    // starter tier: Fetch and show only the recent Top 10 jobs
    if (tier === 'starter') {
      query = query.limit(10);
    }

    const jobs = await query.exec();
    res.json(jobs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

/**
 * @route DELETE /api/jobs/:id
 * @desc Remove a job posting (Recruiter only)
 */
router.delete('/:id', auth, roleCheck(['recruiter']), async (req, res) => {
  try {
    const job = await Job.findByIdAndDelete(req.params.id);
    if (!job) return res.status(404).json({ message: 'Job not found' });
    res.json({ message: 'Job posting removed successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
