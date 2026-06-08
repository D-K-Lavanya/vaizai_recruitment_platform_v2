import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import User from './models/User.js';
import Job from './models/Job.js';
import Assessment from './models/Assessment.js';
import Company from './models/Company.js';

dotenv.config();

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB');

    // 0. Create Company
    await Company.deleteMany({});
    const vaizaiCompany = new Company({
      name: 'VaizAI Corp',
      tier: 'pro',
      jobPostingCap: 100,
      advancedAIEnabled: true,
      neuralSortingEnabled: true,
      subscriptionActive: true
    });
    await vaizaiCompany.save();
    console.log('VaizAI Corp company created');

    // Reset Admin User
    await User.deleteOne({ email: 'admin@recruitment.com' });
    const admin = new User({
      name: 'System Admin',
      email: 'admin@recruitment.com',
      password: 'password123',
      role: 'recruiter',
      company: vaizaiCompany._id
    });
    await admin.save();
    console.log('Admin user created: admin@recruitment.com / password123');

    // Add dklavanya14@gmail.com
    await User.deleteOne({ email: 'dklavanya14@gmail.com' });
    const user = new User({
      name: 'Lavanya D K',
      email: 'dklavanya14@gmail.com',
      password: 'password123',
      role: 'recruiter',
      company: vaizaiCompany._id
    });
    await user.save();
    console.log('User created: dklavanya14@gmail.com / password123');

    // Add sample candidate
    await User.deleteOne({ email: 'candidate@recruitment.com' });
    const candidate = new User({
      name: 'Sample Candidate',
      email: 'candidate@recruitment.com',
      password: 'password123',
      role: 'candidate'
    });
    await candidate.save();
    console.log('Candidate user created: candidate@recruitment.com / password123');

    // Add vaizai candidate
    await User.deleteOne({ email: 'candidate@vaizai.com' });
    const vaizaiCandidate = new User({
      name: 'VaizAI Candidate',
      email: 'candidate@vaizai.com',
      password: 'password123',
      role: 'candidate'
    });
    await vaizaiCandidate.save();
    console.log('Candidate user created: candidate@vaizai.com / Recruitment_Secure_2026!');

    // Add sarasara7 candidate
    await User.deleteOne({ email: 'sarasara7@gmail.com' });
    const sarasara = new User({
      name: 'Sara',
      email: 'sarasara7@gmail.com',
      password: 'password123',
      role: 'candidate'
    });
    await sarasara.save();
    console.log('Candidate user created: sarasara7@gmail.com / password123');

    // Create a sample job if none exist
    const jobCount = await Job.countDocuments();
    if (jobCount === 0) {
      const sampleJob = new Job({
        title: 'Senior AI Engineer',
        company: 'Recruitment',
        location: 'Remote',
        description: 'We are looking for a Senior AI Engineer to join our core platform team. You will be responsible for building and scaling our NLP-based resume parsing engine.'
      });
      await sampleJob.save();
      console.log('Sample job created');
    }

    // Create a comprehensive 3-difficulty Assessment
    await Assessment.deleteMany({});
    const globalAssessment = new Assessment({
      title: "Neural Architecture & DSA Challenge",
      instructions: [
        "Complete all three sections to demonstrate full-stack proficiency.",
        "Optimization and space complexity will be evaluated.",
        "System design patterns are highly encouraged."
      ],
      easyQuestion: {
        title: "Array Pattern Recognition",
        description: "Given an array of integers, return indices of the two numbers such that they add up to a specific target.",
        difficulty: "Easy",
        timeLimit: 1800, // 30 minutes
        testCases: [{ input: "[2,7,11,15], 9", expectedOutput: "[0,1]" }],
        starterCode: "function twoSum(nums, target) {\n  // Implement logic\n}"
      },
      mediumQuestion: {
        title: "LRU Cache Implementation",
        description: "Design a data structure that follows the constraints of a Least Recently Used (LRU) cache.",
        difficulty: "Medium",
        timeLimit: 2700, // 45 minutes
        testCases: [{ input: "['LRUCache', [2]]", expectedOutput: "null" }],
        starterCode: "class LRUCache {\n  constructor(capacity) {\n    this.capacity = capacity;\n  }\n}"
      },
      hardQuestion: {
        title: "Sudoku Solver Engine",
        description: "Write a program to solve a Sudoku puzzle by filling the empty cells.",
        difficulty: "Hard",
        timeLimit: 3600, // 60 minutes
        testCases: [{ input: "board", expectedOutput: "solved_board" }],
        starterCode: "function solveSudoku(board) {\n  // Implement backtracking\n}"
      },
      language: "javascript",
      timeLimit: 3600 // 1 hour
    });
    await globalAssessment.save();
    console.log('Comprehensive assessment created');

    console.log('Seeding completed successfully');
    process.exit(0);
  } catch (err) {
    console.error('Seeding error:', err);
    process.exit(1);
  }
};

seed();
