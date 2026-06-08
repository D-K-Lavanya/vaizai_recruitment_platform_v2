import express from 'express';
import Candidate from '../models/Candidate.js';
import Job from '../models/Job.js';
import User from '../models/User.js';
import upload from '../middleware/upload.js';
import { calculateMatchScore } from '../utils/rankEngine.js';
import { sendStatusUpdate } from '../utils/emailService.js';
import roleCheck from '../middleware/roleCheck.js';
import auth from '../middleware/auth.js';
import { extractTextFromPDF } from '../controllers/parserController.js';
import aiClientService from '../services/aiClientService.js';

const router = express.Router();

/**
 * @route PATCH /api/candidates/:id/status
 */
router.patch('/:id/status', auth, roleCheck(['recruiter']), async (req, res) => {
  try {
    const { status } = req.body;
    const candidate = await Candidate.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    if (!candidate) return res.status(404).json({ message: 'Candidate not found' });

    await sendStatusUpdate(candidate.email, candidate.name, status);
    res.json(candidate);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

/**
 * @route GET /api/candidates/job/:jobId/analytics
 * @desc Enforce Tier-based AI sorting and Top 3/5 visibility
 */
router.get('/job/:jobId/analytics', auth, roleCheck(['recruiter']), async (req, res) => {
  try {
    const { jobId } = req.params;
    
    const user = await User.findById(req.user.id).populate('company');
    const companyProfile = user?.company;
    const tier = companyProfile?.tier || 'starter';

    const job = await Job.findById(jobId);
    if (!job) return res.status(404).json({ message: 'Job not found' });

    const stopWords = ['a', 'an', 'the', 'and', 'or', 'but', 'is', 'if', 'then', 'else', 'of', 'at', 'by', 'for', 'with', 'no', 'not', 'only', 'own', 'same', 'so', 'than', 'too', 'very', 's', 't', 'can', 'will', 'just', 'don', 'should', 'now'];
    const titleKeywords = job.title.split(/\s+/).filter(word => word.length > 2 && !stopWords.includes(word.toLowerCase()));
    const targetKeywords = [...new Set([...job.requirements, ...titleKeywords])];
    
    const candidates = await Candidate.find();

    const rankedCandidates = candidates.map(candidate => {
      // Basic keyword verification matching for starter, Neural sorting for pro
      const matchData = calculateMatchScore(candidate, targetKeywords);
      const sanitizedName = (candidate.name === 'Pandas' || !candidate.name || candidate.name === 'LinkedIn Professional') ? (candidate.email ? candidate.email.split('@')[0].toUpperCase() : 'Anonymous Candidate') : candidate.name;

      return {
        _id: candidate._id,
        name: sanitizedName,
        email: candidate.email,
        matchScore: matchData.score,
        matchedSkills: matchData.matchedSkills,
        status: candidate.status,
        appliedDate: candidate.createdAt,
        easyScore: candidate.easyScore || 0,
        mediumScore: candidate.mediumScore || 0,
        hardScore: candidate.hardScore || 0,
      };
    });

    // Sort descending by match score
    rankedCandidates.sort((a, b) => b.matchScore - a.matchScore);

    // Apply Tier Restrictions
    const finalRankings = rankedCandidates.map((c, index) => {
      const isTopFive = index < 5;
      
      // 'starter': Disable advanced neural sorting; they only receive basic AI keyword verification matching.
      // We mask the high precision score for starter tier for the top candidates to encourage upgrade.
      const matchScore = (tier === 'pro') ? c.matchScore : (isTopFive ? Math.round(c.matchScore * 0.7) : c.matchScore);
      
      return {
        ...c,
        matchScore: matchScore,
        // 'pro' enables Top 3 or Top 5 ranked candidate highlighting
        isTopRanked: tier === 'pro' && isTopFive,
        tierRestriction: tier === 'starter' && isTopFive ? 'Neural Score Locked' : 'Full AI Access'
      };
    });

    res.json({
      jobTitle: job.title,
      tier: tier,
      totalApplicants: finalRankings.length,
      rankings: finalRankings,
      averageScore: Math.round(finalRankings.reduce((acc, c) => acc + c.matchScore, 0) / (finalRankings.length || 1)),
      topScore: finalRankings.length > 0 ? Math.max(...finalRankings.map(c => c.matchScore)) : 0
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

/**
 * @route DELETE /api/candidates/:id
 */
router.delete('/:id', auth, roleCheck(['recruiter']), async (req, res) => {
  try {
    const candidate = await Candidate.findByIdAndDelete(req.params.id);
    if (!candidate) return res.status(404).json({ message: 'Candidate not found' });
    res.json({ message: 'Candidate removed successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

/**
 * @route GET /api/candidates/job/:jobId/rankings
 * @desc Enforce Top 3/5 candidate highlights for Pro tier
 */
router.get('/job/:jobId/rankings', auth, roleCheck(['recruiter']), async (req, res) => {
  try {
    const { jobId } = req.params;
    const user = await User.findById(req.user.id).populate('company');
    const tier = user?.company?.tier || 'starter';

    const job = await Job.findById(jobId);
    if (!job) return res.status(404).json({ message: 'Job not found' });

    const keywords = [...job.requirements, job.title];
    const candidates = await Candidate.find();

    const rankedCandidates = candidates.map(candidate => {
      const matchData = calculateMatchScore(candidate, keywords);
      return {
        ...candidate.toObject(),
        matchScore: matchData.score,
        matchedSkills: matchData.matchedSkills
      };
    });

    rankedCandidates.sort((a, b) => b.matchScore - a.matchScore);

    const results = rankedCandidates.map((c, index) => {
      const isTopThree = index < 3;
      return {
        ...c,
        // starter tier hides neural metadata for top candidates
        matchedSkills: tier === 'pro' ? c.matchedSkills : (isTopThree ? [] : c.matchedSkills),
        matchScore: tier === 'pro' ? c.matchScore : (isTopThree ? 0 : c.matchScore),
        aiRecommended: tier === 'pro' && isTopThree,
        restrictionNote: tier === 'starter' && isTopThree ? 'Upgrade to Pro for Neural Matrix' : null
      };
    });

    res.json(results);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST a new candidate (Application)
router.post('/', upload.single('resume'), async (req, res) => {
  try {
    const { name, email, phone, skills } = req.body;
    let parsedSkills = Array.isArray(skills) ? skills : (typeof skills === 'string' ? JSON.parse(skills) : []);

    let resumeText = '';
    let aiParsedData = null;

    if (req.file) {
      try {
        resumeText = await extractTextFromPDF(req.file.path);
      } catch (e) {
        resumeText = 'PDF extraction failed';
      }
      aiParsedData = await aiClientService.parseResume(req.file.path);
    }

    const newCandidate = new Candidate({
      name: (aiParsedData && !aiParsedData.fallback) ? aiParsedData.name : name,
      email: (aiParsedData && !aiParsedData.fallback) ? aiParsedData.email : email,
      phone: (aiParsedData && !aiParsedData.fallback) ? aiParsedData.phone : phone,
      skills: (aiParsedData && !aiParsedData.fallback) ? aiParsedData.skills : parsedSkills,
      resumeUrl: req.file ? req.file.path : null,
      resumeText: aiParsedData?.raw_text || resumeText,
      status: 'Applied'
    });

    const saved = await newCandidate.save();
    res.status(201).json(saved);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

export default router;
