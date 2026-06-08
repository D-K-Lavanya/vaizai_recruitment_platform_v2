import { useState } from 'react';
import api, { setRoleContext } from '../api/axios';

export default function Login({ onLogin }) {
  const [isRegister, setIsRegister] = useState(false);
  const [role, setRole] = useState('candidate'); 
  const [name, setName] = useState('');
  const [registerNumber, setRegisterNumber] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const validatePassword = (pass) => {
    return pass.length >= 6; // Relaxed for presentation
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');

    if (isRegister) {
      if (password !== confirmPassword) {
        setError('Passwords do not match');
        setLoading(false);
        return;
      }
      if (!validatePassword(password)) {
        setError('Password must be at least 6 characters long.');
        setLoading(false);
        return;
      }
    }

    try {
      if (isRegister) {
        await api.post('/auth/register', { 
          name, 
          email: email.toLowerCase().trim(), 
          password, 
          role,
          metadata: { registerNumber }
        });
        setSuccess('Account created successfully! Please sign in.');
        setIsRegister(false);
        setPassword('');
        setConfirmPassword('');
      } else {
        const response = await api.post('/auth/login', { 
          email: email.toLowerCase().trim(), 
          password,
          role // Pass role to backend for presentation mode auto-creation
        });
        
        const userData = response.data.user;
        const userRole = userData.role;
        const token = response.data.token;

        // Role-partitioned storage logic
        if (userRole === 'recruiter' || userRole === 'admin') {
          localStorage.setItem('recruiter_token', token);
          localStorage.setItem('recruiter_user', JSON.stringify(userData));
          setRoleContext('recruiter');
        } else {
          localStorage.setItem('candidate_token', token);
          localStorage.setItem('candidate_user', JSON.stringify(userData));
          setRoleContext('candidate');
        }

        // Global flag for UI initialization (matching App.jsx expectations)
        // Using sessionStorage to isolate roles across different tabs
        sessionStorage.setItem('user', JSON.stringify(userData));
        
        onLogin(userRole);
      }
    } catch (err) {
      const msg = err.response?.data?.message || err.message || 'Authentication failed. Please check your credentials.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col items-center justify-center p-6 relative overflow-hidden text-left font-sans">
      <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-emerald-500/10 blur-[120px] rounded-full" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-500/10 blur-[120px] rounded-full" />

      <div className="w-full max-w-md relative z-10">
        <div className="text-center mb-10 animate-in fade-in slide-in-from-bottom-2 duration-700">
          <div className="w-16 h-16 bg-emerald-500 rounded-2xl flex items-center justify-center text-slate-950 text-3xl font-black mx-auto mb-6 shadow-lg shadow-emerald-500/20">V</div>
          <h1 className="text-3xl font-black text-white mb-2">VaizAI <span className="text-emerald-400 font-black">Platform</span></h1>
          <p className="text-slate-500 text-[10px] font-black uppercase tracking-[0.4em]">
            {isRegister ? 'Initialize Enterprise Identity' : 'Modern Recruitment Intelligence'}
          </p>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-8 rounded-[2.5rem] shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 blur-3xl pointer-events-none" />
          
          <div className="text-left mb-8">
            <h2 className="text-2xl font-black text-white mb-1">
              {isRegister ? 'Create Account' : 'Welcome back'}
            </h2>
            <p className="text-slate-500 text-xs font-bold uppercase tracking-widest">
              {isRegister ? 'Join the neural talent network' : 'Secure Authorization Required'}
            </p>
          </div>

          <div className="flex gap-4 mb-8">
            <button onClick={() => setRole('recruiter')} className={`flex-1 py-3 rounded-xl border-2 transition-all text-[10px] font-black uppercase tracking-widest ${role === 'recruiter' ? 'border-emerald-500 text-emerald-400 bg-emerald-500/5' : 'border-slate-800 text-slate-600'}`}>Recruiter</button>
            <button onClick={() => setRole('candidate')} className={`flex-1 py-3 rounded-xl border-2 transition-all text-[10px] font-black uppercase tracking-widest ${role === 'candidate' ? 'border-emerald-500 text-emerald-400 bg-emerald-500/5' : 'border-slate-800 text-slate-600'}`}>Candidate</button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {error && <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-red-400 text-[10px] font-black uppercase tracking-widest animate-shake">{error}</div>}
            {success && <div className="p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-emerald-400 text-[10px] font-black uppercase tracking-widest">{success}</div>}
            
            {isRegister && (
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Full Legal Name</label>
                <input type="text" required value={name} onChange={(e) => setName(e.target.value)} className="w-full px-5 py-4 bg-slate-950 border border-slate-800 rounded-2xl text-white outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all placeholder:text-slate-700" placeholder="e.g. John Doe" />
              </div>
            )}
            
            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Work Email Address</label>
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-5 py-4 bg-slate-950 border border-slate-800 rounded-2xl text-white outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all placeholder:text-slate-700" placeholder="name@vaizai.com" />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Access Password</label>
              <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} className="w-full px-5 py-4 bg-slate-950 border border-slate-800 rounded-2xl text-white outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all placeholder:text-slate-700" placeholder="••••••••" />
            </div>

            {isRegister && (
              <div className="space-y-2">
                <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">Confirm Access Password</label>
                <input type="password" required value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className="w-full px-5 py-4 bg-slate-950 border border-slate-800 rounded-2xl text-white outline-none focus:ring-2 focus:ring-emerald-500/50 transition-all placeholder:text-slate-700" placeholder="••••••••" />
                <div className="pt-2 px-1 flex flex-wrap gap-2">
                   {['8+ Chars', 'Upper', 'Lower', 'Num', 'Spec'].map(tag => (
                     <span key={tag} className="text-[8px] font-black text-slate-600 bg-slate-950 px-2 py-0.5 rounded border border-slate-800 uppercase tracking-widest">{tag}</span>
                   ))}
                </div>
              </div>
            )}

            <button type="submit" disabled={loading} className="w-full py-4 bg-emerald-500 text-slate-950 font-black rounded-2xl uppercase tracking-[0.2em] shadow-lg shadow-emerald-500/20 hover:bg-emerald-400 transition-all active:scale-[0.98] disabled:opacity-50 mt-4 text-[11px]">
              {loading ? 'Processing...' : (isRegister ? 'Register Identity' : 'Authorize Entry')}
            </button>
          </form>

          <div className="mt-10 pt-6 border-t border-slate-800/50 flex items-center justify-center gap-8">
            <button 
              onClick={() => { setIsRegister(false); setError(''); setSuccess(''); }}
              className="text-[10px] font-black uppercase tracking-widest transition-all hover:scale-110 text-emerald-400 hover:text-emerald-300"
            >
              Sign In
            </button>
            <div className="w-1.5 h-1.5 rounded-full bg-slate-700" />
            <button 
              onClick={() => { setIsRegister(true); setError(''); setSuccess(''); }}
              className="text-[10px] font-black uppercase tracking-widest transition-all hover:scale-110 text-emerald-400 hover:text-emerald-300"
            >
              Create Account
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
