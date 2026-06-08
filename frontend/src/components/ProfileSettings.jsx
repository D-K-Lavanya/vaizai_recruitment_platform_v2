import { useState } from 'react';

export default function ProfileSettings() {
  const [profile, setProfile] = useState({
    fullName: "LAVANYA D K",
    email: "lavanya.dk.test@recruitment.com",
    graduationYear: "2026",
    skills: ["Python", "FastAPI", "React.js", "JavaScript", "MongoDB", "Git"]
  });

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="text-left">
        <h2 className="text-3xl font-black text-white mb-2">Profile Settings</h2>
        <p className="text-slate-500 text-sm font-bold uppercase tracking-widest">Candidate Identity Management</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="bg-slate-900 border border-slate-800 p-8 rounded-[2rem] space-y-6 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 blur-3xl pointer-events-none" />
          
          <h3 className="text-lg font-black text-white flex items-center gap-3">
            <span className="w-8 h-8 bg-emerald-500/10 text-emerald-500 rounded-lg flex items-center justify-center">👤</span>
            Personal Information
          </h3>

          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Full Legal Name</label>
              <input 
                type="text" 
                value={profile.fullName} 
                onChange={(e) => setProfile({...profile, fullName: e.target.value})}
                className="w-full px-5 py-4 bg-slate-950 border border-slate-800 rounded-2xl text-white outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all font-bold" 
              />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Primary Email Address</label>
              <input 
                type="email" 
                value={profile.email} 
                onChange={(e) => setProfile({...profile, email: e.target.value})}
                className="w-full px-5 py-4 bg-slate-950 border border-slate-800 rounded-2xl text-white outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all font-bold" 
              />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Graduation Year</label>
              <input 
                type="text" 
                value={profile.graduationYear} 
                onChange={(e) => setProfile({...profile, graduationYear: e.target.value})}
                className="w-full px-5 py-4 bg-slate-950 border border-slate-800 rounded-2xl text-white outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all font-bold" 
              />
            </div>
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-8 rounded-[2rem] space-y-6 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 blur-3xl pointer-events-none" />
          
          <h3 className="text-lg font-black text-white flex items-center gap-3">
            <span className="w-8 h-8 bg-blue-500/10 text-blue-500 rounded-lg flex items-center justify-center">🛠️</span>
            Technical Expertise
          </h3>

          <div className="space-y-4">
            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Current Skill Stack</label>
            <div className="flex flex-wrap gap-3">
              {profile.skills.map((skill, index) => (
                <div key={index} className="px-4 py-2 bg-slate-950 border border-slate-800 rounded-xl flex items-center gap-3 group hover:border-emerald-500/50 transition-all">
                  <span className="text-xs font-black text-white">{skill}</span>
                  <button className="text-slate-600 hover:text-red-400 transition-colors">×</button>
                </div>
              ))}
              <button className="px-4 py-2 bg-emerald-500/10 border border-emerald-500/20 text-emerald-500 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-emerald-500 hover:text-slate-950 transition-all">
                + Add Skill
              </button>
            </div>
          </div>
          
          <div className="pt-6 border-t border-slate-800/50">
             <button className="w-full py-4 bg-emerald-500 text-slate-950 font-black rounded-2xl uppercase tracking-[0.2em] shadow-lg shadow-emerald-500/20 hover:bg-emerald-400 transition-all active:scale-[0.98] text-[11px]">
               Update Neural Profile
             </button>
          </div>
        </div>
      </div>
    </div>
  );
}
