import { useState, useEffect } from 'react';
import api from '../api/axios';

export default function SkillGapAnalysis() {
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchGapAnalysis = async () => {
      try {
        setLoading(true);
        const response = await api.get('/assessments/gap-analysis');
        const data = response.data;
        // Ensure severityScale is a number
        data.severityScale = Number(data.severityScale) || 0;
        setAnalysis(data);
      } catch (err) {
        console.error('Failed to load gap analysis:', err);
        setError(err.response?.data?.message || 'Failed to initialize AI Analytics pipeline.');
      } finally {
        setLoading(false);
      }
    };
    fetchGapAnalysis();
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center p-20 space-y-4">
        <div className="w-16 h-16 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-emerald-400 font-black uppercase tracking-[0.2em] animate-pulse">Initializing Core AI Analytics...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-10 bg-red-500/10 border border-red-500/20 rounded-3xl text-center">
        <h3 className="text-xl font-black text-red-400 mb-2 uppercase tracking-widest">Pipeline Initialization Error</h3>
        <p className="text-slate-400 text-sm font-medium">{error}</p>
      </div>
    );
  }

  if (!analysis) return null;

  return (
    <div className="space-y-8 animate-in fade-in duration-700 text-left">
      <div className="p-8 bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 blur-3xl pointer-events-none" />
        <h2 className="text-3xl font-black text-white mb-2">Neural <span className="text-blue-400">Skill Gap</span> Analysis</h2>
        <p className="text-slate-500 text-xs font-black uppercase tracking-[0.2em]">Active Intelligence Pipeline v2.0</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="p-8 bg-slate-900 border border-slate-800 rounded-3xl relative overflow-hidden group">
          <div className={`absolute top-0 left-0 w-full h-1 transition-all ${
            analysis.severityScale > 7 ? 'bg-red-500' : analysis.severityScale > 4 ? 'bg-amber-500' : 'bg-emerald-500'
          }`} />
          <h4 className="text-lg font-black text-white mb-6 uppercase tracking-widest">Mismatch Severity</h4>
          <div className="flex items-center gap-6">
            <div className="text-6xl font-black text-white">{analysis.severityScale}<span className="text-slate-700">/10</span></div>
            <div className="flex-1">
              <div className="h-4 bg-slate-950 rounded-full overflow-hidden border border-slate-800">
                <div 
                  className={`h-full transition-all duration-1000 ${
                    analysis.severityScale > 7 ? 'bg-red-500 shadow-[0_0_15px_rgba(239,68,68,0.5)]' : 
                    analysis.severityScale > 4 ? 'bg-amber-500 shadow-[0_0_15px_rgba(245,158,11,0.5)]' : 
                    'bg-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.5)]'
                  }`}
                  style={{ width: `${analysis.severityScale * 10}%` }}
                />
              </div>
            </div>
          </div>
          <p className="mt-6 text-sm text-slate-400 font-medium">
            {analysis.severityScale > 7 ? 'Critical skill gaps detected. Immediate action required.' : 
             analysis.severityScale > 4 ? 'Moderate gaps identified. Suggested bridge learning ahead.' : 
             'Excellent alignment. Minor refinements recommended.'}
          </p>
        </div>

        <div className="p-8 bg-slate-900 border border-slate-800 rounded-3xl">
          <h4 className="text-lg font-black text-white mb-6 uppercase tracking-widest">Identified Missing Skills</h4>
          <div className="flex flex-wrap gap-3">
            {analysis.missingSkills.map((skill, idx) => (
              <span key={idx} className="px-4 py-2 bg-slate-950 border border-slate-800 rounded-xl text-xs font-bold text-slate-300">
                {skill}
              </span>
            ))}
          </div>
        </div>
      </div>

      <div className="p-8 bg-slate-900 border border-slate-800 rounded-3xl">
        <h4 className="text-lg font-black text-white mb-8 uppercase tracking-widest flex items-center gap-3">
          <span className="w-2 h-6 bg-emerald-500 rounded-full" />
          Actionable <span className="text-emerald-400">Bridge Learning</span>
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {analysis.actionableLinks.map((item, idx) => (
            <div key={idx} className="p-6 bg-slate-950 border border-slate-800 rounded-2xl hover:border-emerald-500/30 transition-all group">
              <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-2">Resource for</p>
              <h5 className="text-white font-black mb-4">{item.skill}</h5>
              <div 
                className="text-emerald-400 text-xs font-bold underline cursor-pointer hover:text-emerald-300 prose prose-invert"
                dangerouslySetInnerHTML={{ __html: item.link.replace(/\[(.*?)\]\((.*?)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>') }}
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
