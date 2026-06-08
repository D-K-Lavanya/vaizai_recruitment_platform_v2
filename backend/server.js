import express from 'express';
/* ### [RECRUITMENT_PLATFORM_STABILIZATION_FLOW_ANCHOR_v1.0] ### */
import cors from 'cors';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import path from 'path';
import { fileURLToPath } from 'url';

// Route Imports
import jobRoutes from './routes/jobRoutes.js';
import candidateRoutes from './routes/candidateRoutes.js';
import candidatePortalRoutes from './routes/candidatePortalRoutes.js';
import assessmentRoutes from './routes/assessmentRoutes.js';
import interviewRoutes from './routes/interviewRoutes.js';
import authRoutes from './routes/authRoutes.js';
import billingRoutes from './routes/billingRoutes.js';
import linkedinRoutes from './routes/linkedinRoutes.js';

// Middleware Imports
import auth from './middleware/auth.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware configurations
app.use(cors({
  origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'x-layout-context'],
  optionsSuccessStatus: 200
}));
app.use(cookieParser());
app.use(express.json());

// Request Logger
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// Serve static files from uploads folder
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/candidate-portal', candidatePortalRoutes); // Public portal for candidates

// Protected Routes (Require JWT)
app.use('/api/jobs', auth, jobRoutes);
app.use('/api/candidates', auth, candidateRoutes);
app.use('/api/assessments', auth, assessmentRoutes);
app.use('/api/interviews', auth, interviewRoutes);
app.use('/api/billing', auth, billingRoutes);
app.use('/api/linkedin', auth, linkedinRoutes);

// Database Connection
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ MongoDB connected successfully to recruitment_platform');
  } catch (err) {
    console.error('❌ MongoDB initial connection error:', err.message);
    setTimeout(connectDB, 5000); // Retry after 5 seconds
  }
};

mongoose.connection.on('error', err => {
  console.error('❌ MongoDB runtime error:', err);
});

mongoose.connection.on('disconnected', () => {
  console.warn('⚠️ MongoDB disconnected. Attempting to reconnect...');
});

connectDB();

// Fallback Route
app.get('/', (req, res) => {
  res.send('Recruitment Recruitment Platform API is active.');
});

// 404 Handler
app.use((req, res) => {
  res.status(404).json({ message: `Route ${req.originalUrl} not found` });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('[GLOBAL_ERROR]', err.stack);
  res.status(500).json({
    success: false,
    message: 'An internal server error occurred',
    error: process.env.NODE_ENV === 'development' ? err.message : {}
  });
});

const server = app.listen(PORT, () => {
  console.log(`🚀 Server booting up on http://localhost:${PORT}`);
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`❌ Port ${PORT} is already in use. Please close the process using this port and restart.`);
  } else {
    console.error('❌ Server error:', err.stack);
  }
});
