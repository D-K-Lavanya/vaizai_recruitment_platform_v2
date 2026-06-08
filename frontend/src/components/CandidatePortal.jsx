import { useState, useEffect } from 'react';
import api from '../api/axios';
import CodeWindow from './CodeWindow';

export default function CandidatePortal({ forceAssessment = false }) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    skills: '',
  });
  const [resume, setResume] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [assessmentActive, setAssessmentActive] = useState(false);
  const [jobs, setJobs] = useState([]);
  const [selectedJobId, setSelectedJobId] = useState('');
  
  // New state for existing profile
  const [profile, setProfile] = useState(null);
  const [interviews, setInterviews] = useState([]);

  // Get name from storage for immediate display - Unified Auth Model
  const sessionUser = JSON.parse(sessionStorage.getItem('user') || localStorage.getItem('user') || '{}');
  const displayName = sessionUser.name || 'Candidate';

  useEffect(() => {
    // Reset assessment state when switching tabs
    setAssessmentActive(false);
  }, [forceAssessment]);

  useEffect(() => {
    const fetchStatus = async () => {
      try {
        const response = await api.get('/candidate-portal/my-status');
        setProfile(response.data.candidate);
        setInterviews(response.data.interviews);
      } catch (err) {
        // If 404, it means no profile yet, which is fine
        console.log('No existing profile found.');
      }
    };

    const fetchJobs = async () => {
      try {
        const response = await api.get('/jobs');
        setJobs(response.data);
        if (response.data.length > 0) {
          setSelectedJobId(response.data[0]._id);
        }
      } catch (err) {
        console.error('Failed to fetch active jobs:', err);
      }
    };

    fetchStatus();
    fetchJobs();
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e) => {
    setResume(e.target.files[0]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    const data = new FormData();
    data.append('name', formData.name);
    data.append('email', formData.email);
    data.append('phone', formData.phone);
    data.append('skills', formData.skills);
    data.append('jobId', selectedJobId);
    if (resume) {
      data.append('resume', resume);
    }

    try {
      const response = await api.post('/candidate-portal/submit', data);
      const selectedJob = jobs.find(j => j._id === selectedJobId);
      setMessage(`Application for ${selectedJob ? selectedJob.title : 'Position'} submitted! Analyzed by VaizAI Intelligence.`);
      
      // Refresh status after submission
      const statusRes = await api.get('/candidate-portal/my-status');
      setProfile(statusRes.data.candidate);
      
      setFormData({ name: '', email: '', phone: '', skills: '' });
      setResume(null);
    } catch (error) {
      setMessage('Error submitting profile: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleLinkedInSync = async () => {
    setLoading(true);
    setMessage('');
    
    // Simulate a structured payload from a LinkedIn sourcing tool
    const mockLinkedInData = {
      candidateName: formData.name || 'LinkedIn Professional',
      localizedHeadline: 'Senior Software Engineer | Cloud Architect | AI Enthusiast',
      profilePicture: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=200&h=200',
      currentSkillsArray: ['React', 'Node.js', 'AWS', 'Python', 'Docker', 'Kubernetes'],
      employmentHistory: [
        {
          company: 'Tech Innovators Inc.',
          role: 'Lead Developer',
          startDate: '2021-01-01',
          description: 'Leading a team of 15 engineers in building scalable microservices.'
        },
        {
          company: 'Digital Solutions Ltd.',
          role: 'Software Engineer',
          startDate: '2018-05-15',
          endDate: '2020-12-31',
          description: 'Developed and maintained enterprise-level web applications.'
        }
      ]
    };

    try {
      const response = await api.post('/linkedin/sync', mockLinkedInData);
      setMessage(`LinkedIn profile synchronized! ${response.data.message}`);
      
      // Refresh status after sync
      const statusRes = await api.get('/candidate-portal/my-status');
      setProfile(statusRes.data.candidate);
    } catch (error) {
      setMessage('LinkedIn Sync failed: ' + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleAssessmentSubmit = async (solutions, candidateEmail) => {
    try {
      const emailToUse = candidateEmail || profile?.email || formData.email;
      
      // 1. Fetch available assessments to get the first one (for demo)
      const res = await api.get('/assessments');
      const assessmentId = res.data[0]?._id;

      if (!assessmentId) {
        alert('No active assessment module found.');
        return;
      }

      const response = await api.post(`/assessments/${assessmentId}/submit`, { 
        solutions, 
        email: emailToUse 
      });
      
      alert(response.data.message || 'Comprehensive evaluation completed!');
      setAssessmentActive(false);
      
      // Refresh status after assessment
      const statusRes = await api.get('/candidate-portal/my-status');
      setProfile(statusRes.data.candidate);
      
      setFormData({ name: '', email: '', phone: '', skills: '' });
      setResume(null);
      setMessage('');
    } catch (error) {
      console.error('Assessment submission failed:', error);
      alert('Failed to submit evaluation set. Please try again.');
    }
  };

  const [activeAssessment, setActiveAssessment] = useState(null);

  const defaultAssessment = {
    _id: 'default-neural-v1',
    title: 'Standard Neural Evaluation',
    easyQuestion: {
      title: 'Array Reversal',
      description: 'Write a function to reverse an array without using built-in methods. The input will be an array of integers or strings.',
      starterCode: 'function solution(arr) {\n  // Write your code here\n}',
      testCases: [
        { input: '[1,2,3]', expectedOutput: '[3,2,1]' },
        { input: '["a","b","c"]', expectedOutput: '["c","b","a"]' }
      ],
      timeLimit: 1200 // 20 mins
    },
    mediumQuestion: {
      title: 'LRU Cache Implementation',
      description: 'Design a data structure that follows the constraints of a Least Recently Used (LRU) cache. Implement the get and put methods.',
      starterCode: 'class LRUCache {\n  constructor(capacity) {\n    this.capacity = capacity;\n    this.cache = new Map();\n  }\n  get(key) {}\n  put(key, value) {}\n}',
      testCases: [
        { input: '["LRUCache", "put", "put", "get", "put", "get"]\n[[2], [1, 1], [2, 2], [1], [3, 3], [2]]', expectedOutput: '[null, null, null, 1, null, -1]' }
      ],
      timeLimit: 2400 // 40 mins
    },
    hardQuestion: {
      title: 'Merge K Sorted Lists',
      description: 'You are given an array of k linked-lists lists, each linked-list is sorted in ascending order. Merge all the linked-lists into one sorted linked-list and return it.',
      starterCode: '/**\n * function ListNode(val, next) {\n *     this.val = (val===undefined ? 0 : val)\n *     this.next = (next===undefined ? null : next)\n * }\n */\nfunction mergeKLists(lists) {\n  // Write your code here\n}',
      testCases: [
        { input: '[[1,4,5],[1,3,4],[2,6]]', expectedOutput: '[1,1,2,3,4,4,5,6]' }
      ],
      timeLimit: 3600 // 60 mins
    }
  };

  useEffect(() => {
    if (assessmentActive) {
      const fetchAssessment = async () => {
        try {
          const res = await api.get('/assessments');
          if (res.data && res.data.length > 0) {
            setActiveAssessment(res.data[0]);
          } else {
            setActiveAssessment(defaultAssessment);
          }
        } catch (err) {
          console.error('Failed to load assessment data, using fallback');
          setActiveAssessment(defaultAssessment);
        }
      };
      fetchAssessment();
    }
  }, [assessmentActive]);

  if (forceAssessment) {
    if (assessmentActive) {
      if (activeAssessment) {
        return (
          <CodeWindow 
            assessment={activeAssessment} 
            candidateEmail={profile?.email || formData.email}
            onSubmit={(solutions) => handleAssessmentSubmit(solutions, profile?.email)} 
          />
        );
      }
      return (
        <div className="flex flex-col items-center justify-center p-20 space-y-4">
          <div className="w-16 h-16 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-emerald-400 font-black uppercase tracking-[0.2em]">Loading Neural Set...</p>
        </div>
      );
    }
    
    return (
      <div className="w-full max-w-4xl mx-auto py-20 animate-in fade-in duration-700">
        <div className="p-12 bg-emerald-500/5 border border-emerald-500/20 rounded-[3rem] text-center relative overflow-hidden group">
          <div className="absolute top-0 left-0 w-full h-1 bg-emerald-500/20 group-hover:bg-emerald-500 transition-all" />
          <div className="w-20 h-20 bg-emerald-500/10 rounded-3xl flex items-center justify-center text-3xl mb-8 mx-auto border border-emerald-500/20">🚀</div>
          <h4 className="text-3xl font-black text-white mb-4">Ready for the <span className="text-emerald-400">Next Step?</span></h4>
          <p className="text-slate-400 text-sm mb-10 max-w-md mx-auto font-medium leading-relaxed">
            Your profile is active in our neural pipeline. To qualify for direct recruiter review and unlocked premium features, complete our specialized pattern assessment.
          </p>
          <button 
            onClick={() => setAssessmentActive(true)}
            className="px-12 py-5 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black rounded-2xl uppercase tracking-[0.2em] transition-all shadow-xl shadow-emerald-500/20 active:scale-95"
          >
            Begin Neural Assessment
          </button>
        </div>
      </div>
    );
  }

  if (profile) {
    return (
      <div className="w-full space-y-8 animate-in fade-in duration-700">
        <div className="p-10 bg-slate-900 border border-slate-800 rounded-[3rem] shadow-2xl relative overflow-hidden text-left flex items-center gap-8">
          <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 blur-[100px] pointer-events-none" />
          
          <div className="flex-1 relative z-10">
            <h2 className="text-4xl font-black text-white mb-2">Welcome back, <span className="text-emerald-400">{displayName}</span></h2>
            <p className="text-slate-400 font-medium text-lg">Your next career milestone starts here.</p>
          </div>
        </div>

        <div className="p-10 bg-slate-900 border border-slate-800 rounded-[3rem] text-left">
          <h3 className="text-xl font-black text-white mb-2 uppercase tracking-widest flex items-center gap-3">
            <span className="w-2 h-6 bg-emerald-500 rounded-full" />
            Upload <span className="text-emerald-400">Resume</span>
          </h3>
          <p className="text-slate-500 text-xs font-bold mb-8 uppercase tracking-widest">Update your profile with your latest experience and skills.</p>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="relative group">
              <input type="file" onChange={handleFileChange} accept=".pdf,.docx" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20" />
              <div className="w-full px-6 py-10 bg-slate-950 border-2 border-dashed border-slate-800 group-hover:border-emerald-500/50 rounded-2xl flex flex-col items-center justify-center transition-all duration-200">
                <div className="w-12 h-12 bg-emerald-500/10 rounded-xl flex items-center justify-center text-emerald-400 mb-4 group-hover:scale-110 transition-transform">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                  </svg>
                </div>
                <p className="text-sm font-semibold text-slate-300">{resume ? resume.name : 'Drag & drop or click to select file (.pdf, .docx)'}</p>
              </div>
            </div>

            <div className="flex gap-4">
              <button type="submit" disabled={loading} className="flex-1 py-4 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black rounded-xl transition-all duration-200 uppercase tracking-widest shadow-lg shadow-emerald-500/20">
                {loading ? 'Processing Neural Data...' : 'Analyze & Update Profile'}
              </button>
            </div>
            {message && <div className="mt-4 p-4 rounded-xl text-center text-sm font-bold border bg-emerald-500/10 border-emerald-500/50 text-emerald-400">{message}</div>}
          </form>
        </div>

        {interviews.length > 0 && (
          <div className="space-y-4 text-left">
            <h3 className="text-xl font-black text-white px-2 flex items-center gap-3">
              <span className="w-2 h-6 bg-blue-500 rounded-full" />
              Upcoming <span className="text-blue-400">Interviews</span>
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {interviews.map(interview => (
                <div key={interview._id} className="p-6 bg-slate-900 border border-slate-800 rounded-2xl hover:border-blue-500/30 transition-all group">
                  <div className="flex justify-between items-start mb-4">
                    <span className="px-3 py-1 bg-blue-500/10 border border-blue-500/20 text-blue-400 text-[10px] font-black rounded-lg uppercase tracking-widest">
                      {interview.type} Session
                    </span>
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">
                      {new Date(interview.scheduledAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                  <h4 className="text-lg font-black text-white mb-1">{new Date(interview.scheduledAt).toLocaleDateString([], { month: 'long', day: 'numeric', year: 'numeric' })}</h4>
                  <p className="text-xs text-slate-400 font-medium mb-4">With {interview.recruiterName}</p>
                  
                  {interview.roomLink ? (
                    <a 
                      href={interview.roomLink} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="inline-block w-full py-3 bg-blue-500 hover:bg-blue-400 text-slate-950 text-center text-[10px] font-black rounded-xl uppercase tracking-widest transition-all"
                    >
                      Join Meeting Room
                    </a>
                  ) : (
                    <div className="w-full py-3 bg-slate-950 border border-slate-800 text-slate-600 text-[10px] font-black rounded-xl uppercase tracking-widest text-center">
                      Link Pending
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="p-8 bg-slate-950 border border-slate-800 rounded-3xl text-center">
          <p className="text-sm text-slate-500 font-medium">Want to update your profile? <button onClick={() => setProfile(null)} className="text-emerald-400 hover:underline font-bold">Resubmit Resume</button></p>
        </div>

        {/* New Job Openings Section */}
        <div className="space-y-6 text-left pt-10 border-t border-slate-800/50">
          <h3 className="text-xl font-black text-white px-2 flex items-center gap-3">
            <span className="w-2 h-6 bg-emerald-500 rounded-full" />
            Active Job <span className="text-emerald-400">Openings</span>
          </h3>
          <div className="grid grid-cols-1 gap-4">
            {jobs.map(job => (
              <div key={job._id} className="p-6 bg-slate-900 border border-slate-800 rounded-2xl hover:border-emerald-500/30 transition-all flex flex-col md:flex-row md:items-center justify-between gap-6 group">
                <div>
                  <h4 className="text-lg font-black text-white group-hover:text-emerald-400 transition-colors">{job.title}</h4>
                  <div className="flex gap-4 mt-1">
                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-1">
                      📍 {job.location}
                    </span>
                    <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-1">
                      🏢 {job.company}
                    </span>
                  </div>
                  <p className="text-xs text-slate-400 mt-3 line-clamp-1 max-w-xl">{job.description}</p>
                </div>
                <button 
                  onClick={() => { setProfile(null); setSelectedJobId(job._id); }}
                  className="px-6 py-3 bg-slate-950 border border-slate-800 text-emerald-400 text-[10px] font-black rounded-xl uppercase tracking-widest hover:bg-emerald-500 hover:text-slate-950 transition-all whitespace-nowrap"
                >
                  Apply Now
                </button>
              </div>
            ))}
            {jobs.length === 0 && (
              <div className="p-12 text-center bg-slate-950 border border-slate-800 rounded-2xl border-dashed">
                <p className="text-slate-600 text-xs font-black uppercase tracking-widest">No additional openings found in neural cache</p>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full space-y-8 animate-in fade-in duration-700">
      <div className="p-10 bg-slate-900 border border-slate-800 rounded-[3rem] shadow-2xl relative overflow-hidden text-left flex items-center gap-8">
        <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 blur-[100px] pointer-events-none" />
        <div className="flex-1 relative z-10">
          <h2 className="text-4xl font-black text-white mb-2">Welcome, <span className="text-emerald-400">{displayName}</span></h2>
          <p className="text-slate-400 font-medium text-lg">Complete your profile to join our elite talent network.</p>
        </div>
      </div>

      <div className="w-full p-10 bg-slate-900 border border-slate-800 rounded-[3rem] shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 blur-3xl pointer-events-none" />
        
        <div className="relative z-10 text-left">
          <h2 className="text-2xl font-black text-white mb-2">Profile <span className="text-emerald-400">Submission</span></h2>
          <p className="text-slate-400 text-sm mb-8 font-medium uppercase tracking-wider">Initialize your neural footprint</p>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <input type="text" name="name" value={formData.name} onChange={handleChange} required className="w-full px-5 py-3 bg-slate-950 border border-slate-800 rounded-xl focus:ring-2 focus:ring-emerald-500/50 text-white transition-all outline-none" placeholder="Full Name" />
            <input type="email" name="email" value={formData.email} onChange={handleChange} required className="w-full px-5 py-3 bg-slate-950 border border-slate-800 rounded-xl focus:ring-2 focus:ring-emerald-500/50 text-white transition-all outline-none" placeholder="Email Address" />
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Target Job Role</label>
            <select 
              value={selectedJobId} 
              onChange={(e) => setSelectedJobId(e.target.value)}
              className="w-full px-5 py-3 bg-slate-950 border border-slate-800 rounded-xl focus:ring-2 focus:ring-emerald-500/50 text-white transition-all outline-none appearance-none cursor-pointer"
            >
              {jobs.length > 0 ? (
                jobs.map(job => (
                  <option key={job._id} value={job._id}>{job.title} ({job.location})</option>
                ))
              ) : (
                <option disabled value="">No active openings currently available</option>
              )}
            </select>
          </div>

          <div className="relative group">
            <input type="file" onChange={handleFileChange} accept=".pdf" className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20" />
            <div className="w-full px-6 py-10 bg-slate-950 border-2 border-dashed border-slate-800 group-hover:border-emerald-500/50 rounded-2xl flex flex-col items-center justify-center transition-all duration-200">
              <p className="text-sm font-semibold text-slate-300">{resume ? resume.name : 'Click to upload Resume (PDF)'}</p>
            </div>
          </div>

          <div className="flex gap-4">
            <button type="submit" disabled={loading} className="flex-1 py-4 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black rounded-xl transition-all duration-200 uppercase tracking-widest shadow-lg shadow-emerald-500/20">
              {loading ? 'Processing...' : 'Submit Profile'}
            </button>
          </div>

          {message && <div className="mt-4 p-4 rounded-xl text-center text-sm font-bold border bg-emerald-500/10 border-emerald-500/50 text-emerald-400">{message}</div>}
        </form>
      </div>
    </div>
  );
}
