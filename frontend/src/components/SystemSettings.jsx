import { useState } from 'react';

export default function SystemSettings() {
  const [settings, setSettings] = useState({
    companyName: "Recruitment System Corp",
    passingScore: 75,
    fileFormats: [".pdf", ".docx"],
    smtpHost: "smtp.hostinger.com",
    senderIdentity: "Recruitment System HR Team <hr.manager@recruitment.com>"
  });

  return (
    <div className="max-w-5xl mx-auto space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="text-left">
        <h2 className="text-3xl font-black text-white mb-2">System Configuration</h2>
        <p className="text-slate-500 text-sm font-bold uppercase tracking-widest">Enterprise Operations & Security</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Core Operations */}
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-slate-900 border border-slate-800 p-8 rounded-[2.5rem] space-y-8 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 blur-[100px] pointer-events-none" />
            
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-black text-white flex items-center gap-4">
                <span className="w-10 h-10 bg-emerald-500/10 text-emerald-500 rounded-xl flex items-center justify-center">🏢</span>
                Corporate Identity
              </h3>
              <span className="text-[10px] font-black text-emerald-500 bg-emerald-500/10 px-3 py-1 rounded-full uppercase tracking-widest">Active Tier: Pro</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Company Legal Name</label>
                <input 
                  type="text" 
                  value={settings.companyName} 
                  onChange={(e) => setSettings({...settings, companyName: e.target.value})}
                  className="w-full px-5 py-4 bg-slate-950 border border-slate-800 rounded-2xl text-white outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all font-bold" 
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Interview Passing Threshold (%)</label>
                <div className="relative">
                  <input 
                    type="number" 
                    value={settings.passingScore} 
                    onChange={(e) => setSettings({...settings, passingScore: parseInt(e.target.value)})}
                    className="w-full px-5 py-4 bg-slate-950 border border-slate-800 rounded-2xl text-white outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all font-bold" 
                  />
                  <span className="absolute right-5 top-1/2 -translate-y-1/2 text-slate-700 font-black">%</span>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Restricted Document Formats</label>
              <div className="flex gap-4">
                {['.pdf', '.docx', '.txt', '.png'].map(format => (
                  <label key={format} className="flex-1 cursor-pointer group">
                    <input 
                      type="checkbox" 
                      className="hidden peer" 
                      checked={settings.fileFormats.includes(format)}
                      onChange={(e) => {
                        const newFormats = e.target.checked 
                          ? [...settings.fileFormats, format]
                          : settings.fileFormats.filter(f => f !== format);
                        setSettings({...settings, fileFormats: newFormats});
                      }}
                    />
                    <div className="py-4 rounded-2xl border-2 border-slate-800 text-center transition-all peer-checked:border-emerald-500 peer-checked:bg-emerald-500/5 group-hover:border-slate-700">
                      <span className="text-xs font-black text-slate-500 peer-checked:text-emerald-400">{format.toUpperCase()}</span>
                    </div>
                  </label>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 p-8 rounded-[2.5rem] space-y-8 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-blue-500/5 blur-[100px] pointer-events-none" />
            
            <h3 className="text-xl font-black text-white flex items-center gap-4">
              <span className="w-10 h-10 bg-blue-500/10 text-blue-500 rounded-xl flex items-center justify-center">📧</span>
              Communication Gateway
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">SMTP Gateway Host</label>
                <input 
                  type="text" 
                  value={settings.smtpHost} 
                  onChange={(e) => setSettings({...settings, smtpHost: e.target.value})}
                  className="w-full px-5 py-4 bg-slate-950 border border-slate-800 rounded-2xl text-white outline-none focus:ring-2 focus:ring-blue-500/50 transition-all font-bold" 
                />
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Active Sender Identity Mask</label>
                <input 
                  type="text" 
                  value={settings.senderIdentity} 
                  onChange={(e) => setSettings({...settings, senderIdentity: e.target.value})}
                  className="w-full px-5 py-4 bg-slate-950 border border-slate-800 rounded-2xl text-white outline-none focus:ring-2 focus:ring-blue-500/50 transition-all font-bold" 
                />
              </div>
            </div>
          </div>
        </div>

        {/* Action Panel */}
        <div className="space-y-8">
          <div className="bg-emerald-500 p-8 rounded-[2.5rem] text-slate-950 space-y-6 shadow-2xl shadow-emerald-500/20">
            <h4 className="text-lg font-black uppercase tracking-widest">Global Patch</h4>
            <p className="text-xs font-bold leading-relaxed opacity-80">Deploy these configuration changes across all recruitment nodes instantly.</p>
            <button className="w-full py-4 bg-slate-950 text-white font-black rounded-2xl uppercase tracking-[0.2em] hover:bg-slate-800 transition-all active:scale-[0.98] text-[11px]">
              Synchronize Core
            </button>
          </div>

          <div className="bg-slate-900 border border-slate-800 p-8 rounded-[2.5rem] space-y-6">
            <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Security Status</h4>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white">SSL Encryption</span>
                <div className="w-10 h-5 bg-emerald-500/20 rounded-full relative">
                  <div className="absolute right-1 top-1 w-3 h-3 bg-emerald-500 rounded-full" />
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white">2FA Enforcement</span>
                <div className="w-10 h-5 bg-slate-800 rounded-full relative">
                  <div className="absolute left-1 top-1 w-3 h-3 bg-slate-600 rounded-full" />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
