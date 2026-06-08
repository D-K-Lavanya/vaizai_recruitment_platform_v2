import express from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import Company from '../models/Company.js';
import auth from '../middleware/auth.js';

const router = express.Router();

/**
 * @route GET /api/auth/me
 * @desc Get current user profile and company tier
 */
router.get('/me', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).populate('company');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

/**
 * @route POST /api/auth/register
 * @desc Register a new user
 */
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role } = req.body;
    
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ 
        message: `Account already exists for ${email}. Please Sign In instead of creating a new account.` 
      });
    }

    const user = new User({ name, email, password, role });
    
    // Create default company for recruiters
    if (role === 'recruiter') {
      const company = new Company({
        name: `${name}'s Org`,
        tier: 'starter'
      });
      await company.save();
      user.company = company._id;
    }

    await user.save();

    res.status(201).json({ message: 'User registered successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

/**
 * @route POST /api/auth/login
 * @desc Authenticate user & get token (Presentation Mode: Always Success)
 */
router.post('/login', async (req, res) => {
  try {
    const { email, password, role = 'candidate' } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const normalizedEmail = email.toLowerCase().trim();
    console.log(`[AUTH_PRESENTATION] login attempt: ${normalizedEmail}`);
    
    let user = await User.findOne({ email: normalizedEmail });
    
    // Auto-create or Update user for Presentation Mode
    if (!user) {
      console.log(`[AUTH_PRESENTATION] Creating new presentation user: ${normalizedEmail}`);
      user = new User({
        name: normalizedEmail.split('@')[0].toUpperCase(),
        email: normalizedEmail,
        password: password,
        role: role
      });
    } else {
      // Role Switching Support: If user exists but logs in with a different role, update it
      if (user.role !== role) {
        console.log(`[AUTH_PRESENTATION] Switching role for ${normalizedEmail} from ${user.role} to ${role}`);
        user.role = role;
      }
    }

    // Ensure Recruiter always has a company link
    if (user.role === 'recruiter' && !user.company) {
      console.log(`[AUTH_PRESENTATION] Creating missing corporate profile for: ${normalizedEmail}`);
      const company = new Company({
        name: user.name.includes(' ') ? `${user.name}'s Org` : `${user.name} Enterprise Corp`,
        tier: 'pro'
      });
      await company.save();
      user.company = company._id;
    }
    
    await user.save();

    // Bypass password check for Presentation Mode
    // const isMatch = await user.comparePassword(password);
    
    // Create token
    const token = jwt.sign(
      { id: user._id, role: user.role, email: user.email, name: user.name },
      process.env.JWT_SECRET || 'your_fallback_secret_key_123',
      { expiresIn: '24h' }
    );

    res.cookie('token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 24 * 60 * 60 * 1000
    });

    res.status(200).json({
      success: true,
      message: 'Presentation authentication successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    console.error(`[AUTH] Login error: ${error.message}`);
    res.status(500).json({ success: false, message: 'Internal server error' });
  }
});

/**
 * @route POST /api/auth/logout
 * @desc Logout user & clear cookie
 */
router.post('/logout', (req, res) => {
  res.clearCookie('token');
  res.json({ message: 'Logged out successfully' });
});

export default router;
