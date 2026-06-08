import { useState, useEffect } from 'react';
import api from '../api/axios';
import InterviewScheduler from './InterviewScheduler';

export default function ScreeningDashboard({ jobId, onBack }) {
  const [analytics, setAnalytics] = useState({
    jobTitle: 'Hiring Analysis',
    rankings: []
  });
  const [loading, setLoading] = useState(true);
  const [schedulingCandidate, setSchedulingCandidate] = useState(null);

  const handleDelete = async (candidateId) => {
    if (!window.confirm('Are you sure you want to remove this applicant?')) return;
    
    try {
      await api.delete(`/candidates/${candidateId}`);
      setAnalytics(prev => ({
        ...prev,
        rankings: prev.rankings.filter(c => c._id !== candidateId)
      }));
    } catch (err) {
      console.error('Deletion failed:', err);
      alert('Failed to delete candidate.');
    }
  };

  const handleStatusUpdate = async (candidateId, newStatus) => {
    try {
      await api.patch(`/candidates/${candidateId}/status`, { status: newStatus });
      setAnalytics(prev => ({
        ...prev,
        rankings: prev.rankings.map(c => c._id === candidateId ? { ...c, status: newStatus } : c)
      }));
    } catch (err) {
      console.error('Status update failed:', err);
      alert('Failed to update status.');
    }
  };

  const handleScheduleSuccess = () => {
    const candidateId = schedulingCandidate._id;
    setAnalytics(prev => ({
      ...prev,
      rankings: prev.rankings.map(c => c._id === candidateId ? { ...c, status: 'Interview' } : c)
    }));
    setSchedulingCandidate(null);
    alert('Interview session confirmed and notification sent!');
  };

  useEffect(() => {
    const fetchAnalytics = async () => {
      setLoading(true);
      try {
        const response = await api.get(`/candidates/job/${jobId}/analytics`);
        setAnalytics(response.data);
      } catch (err) {
        console.error('Failed to fetch analytics:', err);
      } finally {
        setLoading(false);
      }
    };
    if (jobId) fetchAnalytics();
  }, [jobId]);

  return (
    <div className="space-y-8 animate-in fade-in duration-700 text-left">
      {schedulingCandidate && (
        <InterviewScheduler 
          candidate={schedulingCandidate} 
          onClose={() => setSchedulingCandidate(null)} 
          onSuccess={handleScheduleSuccess}
        />
      )}
      
      <div className="flex items-center justify-between">
        <button 
          onClick={onBack} 
          className="text-brand-muted hover:text-brand-primary text-xs font-bold uppercase tracking-widest flex items-center gap-2 transition-colors"
        >
          ← Back to pipeline
        </button>
        <div className="flex gap-2">
          <div className="h-2 w-2 rounded-full bg-brand-primary animate-pulse" />
          <span className="text-[10px] font-black text-brand-muted uppercase tracking-widest">Live Intelligence Active</span>
        </div>
      </div>
      
      <div>
        <h2 className="text-3xl font-black text-brand-text tracking-tight">Screening <span className="text-brand-primary">Intelligence</span></h2>
        <p className="text-brand-muted font-bold uppercase tracking-widest text-[10px] mt-1">{analytics.jobTitle}</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-6 bg-brand-surface border border-brand-border rounded-3xl shadow-sm relative overflow-hidden group hover:border-brand-primary/20 transition-all">
          <div className="absolute top-0 right-0 w-16 h-16 bg-brand-primary/5 blur-2xl group-hover:bg-brand-primary/10 transition-all" />
          <p className="text-[10px] font-black text-brand-muted uppercase tracking-widest mb-1 relative z-10">Total Applicants</p>
          <span className="text-4xl font-black text-white relative z-10">{analytics.totalApplicants || 0}</span>
        </div>
        <div className="p-6 bg-brand-surface border border-brand-border rounded-3xl shadow-sm relative overflow-hidden group hover:border-brand-primary/20 transition-all">
          <div className="absolute top-0 right-0 w-16 h-16 bg-brand-primary/5 blur-2xl group-hover:bg-brand-primary/10 transition-all" />
          <p className="text-[10px] font-black text-brand-muted uppercase tracking-widest mb-1 relative z-10">Average Match Score</p>
          <span className="text-4xl font-black text-brand-primary relative z-10">{analytics.averageScore || 0}%</span>
        </div>
        <div className="p-6 bg-brand-surface border border-brand-border rounded-3xl shadow-sm relative overflow-hidden group hover:border-brand-primary/20 transition-all">
          <div className="absolute top-0 right-0 w-16 h-16 bg-brand-primary/5 blur-2xl group-hover:bg-brand-primary/10 transition-all" />
          <p className="text-[10px] font-black text-brand-muted uppercase tracking-widest mb-1 relative z-10">Top Accuracy</p>
          <span className="text-4xl font-black text-emerald-400 relative z-10">{analytics.topScore || 0}%</span>
        </div>
      </div>

      <div className="bg-brand-surface border border-brand-border rounded-3xl overflow-hidden shadow-2xl transition-all">
        {loading ? (
          <div className="p-20 text-center">
            <div className="w-10 h-10 border-4 border-brand-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-brand-muted font-bold uppercase tracking-widest text-xs">Analyzing Pipeline...</p>
          </div>
        ) : analytics.rankings.length > 0 ? (
          <div className="divide-y divide-brand-border">
            {analytics.rankings.map((c, i) => (
              <div key={c._id} className="p-8 flex items-center justify-between group hover:bg-brand-primary/5 transition-all min-h-[140px]">
                <div className="flex items-center gap-8 w-full">
                  {/* 1. Identity Column */}
                  <div className="flex items-center gap-6 min-w-[300px]">
                    <div className="w-12 h-12 rounded-full bg-brand-bg border border-brand-border flex items-center justify-center text-xs font-black text-brand-muted group-hover:text-brand-primary group-hover:border-brand-primary/30 transition-all shrink-0">
                      #{i + 1}
                    </div>
                    <div className="flex flex-col justify-center min-w-0">
                      <h4 className="text-2xl font-black text-brand-text tracking-tight mb-2 leading-tight truncate">
                        {c.name && c.name.trim() ? c.name : (c.email ? c.email.split('@')[0].toUpperCase() : 'Unknown Candidate')}
                      </h4>
                      <div className="flex items-center gap-3">
                        <p className="text-xs text-brand-primary font-bold lowercase tracking-wider truncate">
                          {String(c.email || 'no-email-provided').toLowerCase()}
                        </p>
                        <span className="text-[9px] font-black text-slate-600 uppercase tracking-tighter">
                          Applied: {new Date(c.appliedDate).toLocaleDateString([], { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                        </span>
                        <span className={`px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-tighter border shrink-0 ${
                          c.status === 'Shortlisted' || c.status === 'Interview' ? 'bg-brand-primary/10 border-brand-primary/30 text-brand-primary' :
                          c.status === 'Rejected' ? 'bg-red-500/10 border-red-500/30 text-red-400' :
                          'bg-brand-bg border-brand-border text-brand-muted'
                        }`}>
                          {c.status || 'Applied'}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 mt-3 flex-wrap">
                        {c.matchedSkills && c.matchedSkills.length > 0 ? (
                          c.matchedSkills.slice(0, 3).map((skill) => (
                            <span key={skill} className="px-2 py-0.5 bg-slate-900 border border-slate-800 rounded text-[7px] font-black text-slate-500 uppercase tracking-widest">
                              {skill}
                            </span>
                          ))
                        ) : null}
                      </div>
                    </div>
                  </div>

                  {/* 2. Technical Depth Column (Scores) */}
                  <div className="flex-1 flex items-center justify-center">
                    <div className="p-5 bg-slate-950/40 border border-brand-border/50 rounded-3xl flex items-center gap-8 shadow-inner">
                       <div className="flex flex-col items-center border-r border-brand-border/20 pr-8">
                          <span className="text-[7px] font-black text-slate-500 uppercase tracking-[0.2em] mb-1">Easy</span>
                          <span className="text-3xl font-black text-emerald-400 tabular-nums">{c.easyScore || 0}</span>
                       </div>
                       <div className="flex flex-col items-center border-r border-brand-border/20 pr-8">
                          <span className="text-[7px] font-black text-slate-500 uppercase tracking-[0.2em] mb-1">Med</span>
                          <span className="text-3xl font-black text-blue-400 tabular-nums">{c.mediumScore || 0}</span>
                       </div>
                       <div className="flex flex-col items-center">
                          <span className="text-[7px] font-black text-slate-500 uppercase tracking-[0.2em] mb-1">Hard</span>
                          <span className="text-3xl font-black text-rose-500 tabular-nums">{c.hardScore || 0}</span>
                       </div>
                    </div>
                  </div>

                  {/* 3. Action Control Center (Big Buttons) */}
                  <div className="flex flex-col gap-2 min-w-[160px]">
                    <div className="grid grid-cols-2 gap-2">
                       <button 
                        onClick={() => handleStatusUpdate(c._id, 'Shortlisted')}
                        className="py-3 bg-brand-primary/10 hover:bg-brand-primary text-brand-primary hover:text-slate-950 border border-brand-primary/20 text-[9px] font-black uppercase rounded-xl transition-all shadow-sm"
                      >
                        Shortlist
                      </button>
                      <button 
                        onClick={() => setSchedulingCandidate(c)}
                        className="py-3 bg-blue-500/10 hover:bg-blue-500 text-blue-400 hover:text-white border border-blue-500/20 text-[9px] font-black uppercase rounded-xl transition-all shadow-sm"
                      >
                        Schedule
                      </button>
                    </div>
                    <button 
                      onClick={() => handleStatusUpdate(c._id, 'Rejected')}
                      className="py-2 bg-red-500/5 hover:bg-red-500/20 text-red-500/60 hover:text-red-400 border border-red-500/10 text-[8px] font-black uppercase rounded-lg transition-all"
                    >
                      Reject Applicant
                    </button>
                  </div>

                  {/* 4. Match & Analytics Column */}
                  <div className="flex items-center gap-10 shrink-0 pr-4">
                    <div className="text-right">
                      <p className="text-[8px] font-black text-brand-muted uppercase tracking-widest mb-1 opacity-50">AI Match</p>
                      <span className="text-4xl font-black text-brand-primary tabular-nums">
                        {c.matchScore || 0}%
                      </span>
                    </div>
                    <button 
                      onClick={() => handleDelete(c._id)}
                      className="p-4 text-brand-muted hover:text-red-500 hover:bg-red-500/10 rounded-2xl transition-all border border-transparent hover:border-red-500/20"
                      title="Delete Applicant"
                    >
                      <svg xmlns="http://www.w3.org/2000/svg" className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-20 text-center">
            <p className="text-brand-muted font-bold uppercase tracking-widest text-xs">No applicants found for this position yet.</p>
          </div>
        )}
      </div>
    </div>
  );
}
