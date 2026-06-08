import mongoose from 'mongoose';

const testCaseSchema = new mongoose.Schema({
  input: {
    type: String,
    required: true,
  },
  expectedOutput: {
    type: String,
    required: true,
  },
  isHidden: {
    type: Boolean,
    default: false,
  },
});

const questionSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  testCases: [testCaseSchema],
  starterCode: { type: String, default: '' },
  difficulty: { type: String, enum: ['Easy', 'Medium', 'Hard'] },
  timeLimit: { type: Number, default: 1800 } // Individual question time in seconds
});

const assessmentSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
  },
  instructions: {
    type: [String],
    default: [],
  },
  easyQuestion: questionSchema,
  mediumQuestion: questionSchema,
  hardQuestion: questionSchema,
  language: {
    type: String,
    default: 'javascript',
  },
  timeLimit: {
    type: Number, // total in seconds
    default: 1800, // 30 mins
  },
}, {
  timestamps: true,
});

export default mongoose.model('Assessment', assessmentSchema);
