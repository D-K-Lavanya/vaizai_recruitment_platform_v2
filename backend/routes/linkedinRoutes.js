import express from 'express';
import Candidate from '../models/Candidate.js';
import auth from '../middleware/auth.js';

const router = express.Router();

/**
 * @route POST /api/linkedin/sync
 * @desc Sync LinkedIn profile data into Candidate profile
 */
router.post('/sync', auth, async (req, res) => {
  try {
    const profileData = req.body;
    const authenticatedEmail = req.user.email.toLowerCase().trim();

    if (!profileData) {
      return res.status(400).json({ success: false, message: 'No profile data provided' });
    }

    // 1. Robust Data Parsing & Normalization
    const parsedProfile = {
      name: profileData.candidateName || profileData.name || 'LinkedIn Member',
      email: authenticatedEmail, // Maintain identity integrity
      headline: profileData.localizedHeadline || profileData.headline || '',
      profilePicture: profileData.profilePicture || '',
      skills: Array.isArray(profileData.currentSkillsArray) 
        ? profileData.currentSkillsArray 
        : (profileData.skills ? (Array.isArray(profileData.skills) ? profileData.skills : [profileData.skills]) : []),
      employmentHistory: Array.isArray(profileData.employmentHistory) 
        ? profileData.employmentHistory.map(exp => ({
            company: exp.company || 'Unknown Company',
            role: exp.role || 'Professional',
            startDate: exp.startDate ? new Date(exp.startDate) : null,
            endDate: exp.endDate ? new Date(exp.endDate) : null,
            description: exp.description || ''
          })) 
        : []
    };

    // 2. Upsert logic using email filter
    let candidate = await Candidate.findOne({ email: authenticatedEmail });

    if (candidate) {
      // Overwrite existing record parameters
      Object.assign(candidate, parsedProfile);
      candidate.status = candidate.status || 'Applied'; 
      await candidate.save();
    } else {
      // Create new record
      candidate = new Candidate({
        ...parsedProfile,
        status: 'Applied'
      });
      await candidate.save();
    }

    res.status(200).json({
      success: true,
      message: 'LinkedIn profile synchronized successfully',
      candidateId: candidate._id
    });

  } catch (error) {
    console.error('[LINKEDIN_SYNC_ERROR]', error);
    res.status(500).json({ success: false, message: 'Failed to synchronize LinkedIn profile' });
  }
});

export default router;
