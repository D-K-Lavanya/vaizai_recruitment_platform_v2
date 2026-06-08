import { useState, useEffect } from 'react';
import api from '../api/axios';

export default function AssessmentManager() {
  const [assessments, setAssessments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [viewingAnalytics, setViewingAnalytics] = useState(null);
  const [analyticsData, setAnalyticsData] = useState([]);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    easy: { title: '', description: '', starterCode: '' },
    medium: { title: '', description: '', starterCode: '' },
    hard: { title: '', description: '', starterCode: '' }
  });

  const fetchAssessments = async () => {
    try {
      setLoading(true);
      const response = await api.get('/assessments');
      setAssessments(response.data);
    } catch (err) {
      console.error('Failed to fetch assessments:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchAnalytics = async (assessment) => {
    try {
      setViewingAnalytics(assessment);
      setLoading(true);
      const res = await api.get(`/assessments/analytics/${assessment._id}`);
      setAnalyticsData(res.data);
    } catch (err) {
      console.error('Failed to fetch analytics:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAssessments();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        title: formData.title,
        description: formData.description,
        easyQuestion: { ...formData.easy, difficulty: 'Easy', testCases: [{ input: '1', expectedOutput: '1' }] },
        mediumQuestion: { ...formData.medium, difficulty: 'Medium', testCases: [{ input: '1', expectedOutput: '1' }] },
        hardQuestion: { ...formData.hard, difficulty: 'Hard', testCases: [{ input: '1', expectedOutput: '1' }] },
        timeLimit: 3600
      };
      await api.post('/assessments', payload);
      setShowForm(false);
      setFormData({
        title: '',
        description: '',
        easy: { title: '', description: '', starterCode: '' },
        medium: { title: '', description: '', starterCode: '' },
        hard: { title: '', description: '', starterCode: '' }
      });
      fetchAssessments();
    } catch (err) {
      console.error('Failed to create assessment:', err);
      alert('Error creating challenge. Check console.');
    }
  };

  const handleQuestionChange = (level, field, value) => {
    setFormData(prev => ({
      ...prev,
      [level]: { ...prev[level], [field]: value }
    }));
  };

  if (showForm) {
    return (
      <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 text-left">
        <div className="flex items-center justify-between">
          <h2 className="text-3xl font-black text-white">Deploy <span className="text-brand-primary">New Challenge</span></h2>
          <button onClick={() => setShowForm(false)} className="text-brand-muted hover:text-white text-xs font-black uppercase tracking-widest">Cancel ×</button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          <div className="bg-brand-surface border border-brand-border p-8 rounded-[2.5rem] space-y-6">
            <h3 className="text-sm font-black text-brand-primary uppercase tracking-widest">Global Meta</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <input 
                type="text" 
                placeholder="Assessment Title (e.g., Senior Backend Suite)"
                className="w-full px-5 py-4 bg-slate-950 border border-slate-800 rounded-2xl text-white outline-none focus:ring-2 focus:ring-brand-primary/50 transition-all font-bold"
                value={formData.title}
                onChange={e => setFormData({...formData, title: e.target.value})}
                required
              />
              <input 
                type="text" 
                placeholder="High-level description..."
                className="w-full px-5 py-4 bg-slate-950 border border-slate-800 rounded-2xl text-white outline-none focus:ring-2 focus:ring-brand-primary/50 transition-all font-bold"
                value={formData.description}
                onChange={e => setFormData({...formData, description: e.target.value})}
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-6">
            {['easy', 'medium', 'hard'].map((level) => (
              <div key={level} className="bg-brand-surface border border-brand-border p-8 rounded-[2.5rem] space-y-6">
                <h3 className={`text-sm font-black uppercase tracking-widest ${
                  level === 'easy' ? 'text-emerald-400' : level === 'medium' ? 'text-blue-400' : 'text-rose-500'
                }`}>
                  {level.toUpperCase()} MODULE ASSIGNMENT
                </h3>
                <div className="space-y-4">
                  <input 
                    type="text" 
                    placeholder="Question Title"
                    className="w-full px-5 py-3 bg-slate-950 border border-slate-800 rounded-xl text-white outline-none focus:ring-2 focus:ring-brand-primary/30 transition-all text-sm font-bold"
                    value={formData[level].title}
                    onChange={e => handleQuestionChange(level, 'title', e.target.value)}
                    required
                  />
                  <textarea 
                    placeholder="Problem statement & constraints..."
                    rows={3}
                    className="w-full px-5 py-3 bg-slate-950 border border-slate-800 rounded-xl text-white outline-none focus:ring-2 focus:ring-brand-primary/30 transition-all text-xs font-medium"
                    value={formData[level].description}
                    onChange={e => handleQuestionChange(level, 'description', e.target.value)}
                    required
                  />
                  <textarea 
                    placeholder="Starter Code..."
                    rows={4}
                    className="w-full px-5 py-3 bg-slate-950 border border-slate-800 rounded-xl text-white font-mono text-[10px] outline-none focus:ring-2 focus:ring-brand-primary/30 transition-all"
                    value={formData[level].starterCode}
                    onChange={e => handleQuestionChange(level, 'starterCode', e.target.value)}
                  />
                </div>
              </div>
            ))}
          </div>

          <button type="submit" className="w-full py-5 bg-brand-primary text-slate-950 font-black rounded-3xl uppercase tracking-[0.3em] shadow-2xl shadow-brand-primary/20 hover:bg-brand-secondary transition-all active:scale-[0.98]">
            Commit Neural Challenge Set
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-700 text-left">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-black text-brand-text tracking-tight">Challenge <span className="text-brand-primary">Factory</span></h2>
          <p className="text-brand-muted font-bold uppercase tracking-widest text-[10px] mt-1">Manage technical evaluation modules</p>
        </div>
        <button 
          onClick={() => setShowForm(true)}
          className="px-6 py-3 bg-brand-primary text-slate-950 text-xs font-black uppercase tracking-widest rounded-2xl shadow-lg shadow-brand-primary/20 hover:bg-brand-secondary transition-all"
        >
          Deploy New Challenge +
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {loading ? (
          <div className="col-span-full p-20 text-center">
            <div className="w-10 h-10 border-4 border-brand-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-brand-muted font-bold uppercase tracking-widest text-xs">Syncing Challenge Bank...</p>
          </div>
        ) : assessments.length > 0 ? (
          assessments.map((assessment) => (
            <div key={assessment._id} className="p-8 bg-brand-surface border border-brand-border rounded-[2.5rem] relative overflow-hidden group hover:border-brand-primary/20 transition-all">
              <div className="flex justify-between items-start mb-6">
                 <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-slate-950 border border-brand-border rounded-xl flex items-center justify-center text-xl">💻</div>
                    <div>
                      <h4 className="text-lg font-black text-white leading-tight">{assessment.title}</h4>
                      <p className="text-[10px] text-brand-muted font-bold uppercase tracking-widest">{assessment.timeLimit / 60} Min Evaluation</p>
                    </div>
                 </div>
                 <button className="text-brand-muted hover:text-white transition-colors">
                    <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
                    </svg>
                 </button>
              </div>
              <p className="text-xs text-brand-muted font-bold leading-relaxed mb-8 line-clamp-2">{assessment.description}</p>
              
              <div className="flex items-center justify-between pt-6 border-t border-brand-border/50">
                 <div className="flex -space-x-2">
                    {[1,2,3].map(i => (
                      <div key={i} className="w-6 h-6 rounded-full bg-slate-800 border-2 border-brand-surface flex items-center justify-center text-[6px] font-black text-slate-500">ID</div>
                    ))}
                    <span className="text-[8px] font-black text-brand-muted ml-4 uppercase tracking-widest flex items-center">
                      {assessment.submissionCount || 0} Submissions
                    </span>
                 </div>
                 <button 
                  onClick={() => fetchAnalytics(assessment)}
                  className="text-[10px] font-black text-brand-primary uppercase tracking-[0.2em] hover:underline"
                 >
                  View Analytics →
                 </button>
              </div>
            </div>
          ))
        ) : (
           <div className="col-span-full p-20 text-center bg-brand-surface border border-brand-border rounded-[3rem]">
            <p className="text-brand-muted font-bold uppercase tracking-widest text-xs">Your Challenge Bank is currently empty.</p>
          </div>
        )}
      </div>
    </div>
  );
}
