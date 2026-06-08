import { useState, useEffect } from 'react';
import api from '../api/axios';

export default function Sidebar({ role, activeTab, setActiveTab, onLogout }) {
  const isRecruiter = role === 'recruiter' || role === 'admin';

  const recruiterTabs = [
    { id: 'jobs', name: 'HR Dashboard', icon: '💼' },
    { id: 'candidates', name: 'Candidate Ranking', icon: '🧠' },
    { id: 'interviews', name: 'Video Interviews', icon: '🎥' },
    { id: 'assessments', name: 'Coding Challenges', icon: '💻' },
    { id: 'billing', name: 'Subscription', icon: '💳' },
    { id: 'settings', name: 'System Settings', icon: '⚙️' },
  ];

  const candidateTabs = [
    { id: 'portal', name: 'My Applications', icon: '📝' },
    { id: 'assessment', name: 'Take Assessment', icon: '🚀' },
    { id: 'interviews', name: 'My Interviews', icon: '📅' },
    { id: 'skill-gap', name: 'Skill Analysis', icon: '📈' },
    { id: 'billing', name: 'Subscription', icon: '💳' },
    { id: 'settings', name: 'Profile Settings', icon: '👤' },
  ];

  const [userPlan, setUserPlan] = useState('Basic Plan');
  
  // Synchronize name logic with CandidatePortal - Unified Auth Model
  const sessionUser = JSON.parse(sessionStorage.getItem('user') || localStorage.getItem('user') || '{}');
  const [userName, setUserName] = useState(sessionUser.name || '');

  useEffect(() => {
    // Initial sync
    if (sessionUser.name) setUserName(sessionUser.name);

    const fetchUserData = async () => {
      try {
        const { data } = await api.get('/auth/me');
        // Only update if it's the same user to avoid stale session flickering
        if (data.email === sessionUser.email) {
          setUserName(data.name);
          // Keep storage in sync
          sessionStorage.setItem('user', JSON.stringify({ ...sessionUser, name: data.name }));
        }
        if (isRecruiter) {
          if (data.company && data.company.tier === 'pro') {
            setUserPlan('Professional Plan');
          } else if (data.company && data.company.tier === 'starter') {
            setUserPlan('Starter Plan');
          } else {
            setUserPlan('Standard Plan');
          }
        } else {
          if (data.candidateTier === 'elite') {
            setUserPlan('Elite Plan');
          } else if (data.candidateTier === 'pro') {
            setUserPlan('Pro Plan');
          } else if (data.candidateTier === 'starter') {
            setUserPlan('Starter Plan');
          } else {
            setUserPlan('Basic Plan');
          }
        }
      } catch (err) {
        console.error('Error fetching plan status:', err);
      }
    };
    fetchUserData();
  }, [isRecruiter]);

  const tabs = isRecruiter ? recruiterTabs : candidateTabs;

  return (
    <aside className="w-72 h-screen bg-slate-900 border-r border-brand-border flex flex-col sticky top-0">
      <div className="p-8">
        <h1 className="text-2xl font-black text-brand-text tracking-tight flex items-center gap-3">
          <span className="w-8 h-8 bg-brand-primary rounded-lg flex items-center justify-center text-slate-950 text-xl font-black shadow-lg shadow-brand-primary/20">R</span>
          Recruitment System
        </h1>
        <p className="text-[10px] font-black text-brand-muted uppercase tracking-[0.2em] mt-2 ml-1">Enterprise Core Pipeline</p>
      </div>

      <nav className="flex-1 px-4 space-y-2 overflow-y-auto">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl text-sm font-bold transition-all duration-200 ${
              activeTab === tab.id
                ? 'bg-brand-primary text-slate-950 shadow-lg shadow-brand-primary/20'
                : 'text-brand-muted hover:text-white hover:bg-slate-800'
            }`}
          >
            <span className="text-lg">{tab.icon}</span>
            {tab.name}
          </button>
        ))}
      </nav>

      <div className="p-6 border-t border-brand-border space-y-4">
        <div className="flex items-center gap-3 px-2">
          <div className="w-10 h-10 rounded-full bg-slate-800 border border-brand-border flex items-center justify-center text-xs font-black text-brand-primary">
            {userName ? userName[0].toUpperCase() : role[0].toUpperCase()}
          </div>
          <div className="text-left overflow-hidden">
            <p className="text-xs font-black text-white truncate">{userName || 'Candidate'}</p>
            <p className="text-[10px] text-brand-muted font-bold truncate uppercase">{role} • {userPlan}</p>
          </div>
        </div>
        <button
          onClick={onLogout}
          className="w-full py-3 bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-black rounded-xl hover:bg-red-500 hover:text-white transition-all uppercase tracking-widest"
        >
          Logout
        </button>
      </div>
    </aside>
  );
}
