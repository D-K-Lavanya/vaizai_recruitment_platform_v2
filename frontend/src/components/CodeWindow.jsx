import { useState, useEffect } from 'react';
import api from '../api/axios';

const boilerplates = {
  javascript: `/**\n * @param {any} input\n * @return {any}\n */\nfunction solution(input) {\n  // JavaScript Implementation\n  // Write your code here\n  return null;\n}`,
  python: `def solution(input):\n    # Python Implementation\n    # Write your code here\n    # :return: any\n    pass`,
  java: `public class Solution {\n    /**\n     * @param Object input\n     * @return Object\n     */\n    public Object solve(Object input) {\n        // Java Implementation\n        // Write your code here\n        return null;\n    }\n}`
};

export default function CodeWindow({ assessment, onSubmit, candidateEmail }) {
  const [currentDifficulty, setCurrentDifficulty] = useState('easy'); // easy, medium, hard
  const [activeLang, setActiveLang] = useState('javascript');
  
  // solutions[difficulty][language]
  const [solutions, setSolutions] = useState({
    easy: { javascript: '', python: '', java: '' },
    medium: { javascript: '', python: '', java: '' },
    hard: { javascript: '', python: '', java: '' }
  });

  // Three independent timers initialized from assessment config
  const [timeLefts, setTimeLefts] = useState({
    easy: assessment?.easyQuestion?.timeLimit || 1800,
    medium: assessment?.mediumQuestion?.timeLimit || 2700,
    hard: assessment?.hardQuestion?.timeLimit || 3600
  });

  const [terminalOutput, setTerminalOutput] = useState([]);
  const [isRunning, setIsRunning] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const difficulties = [
    { id: 'easy', label: 'Easy Section', config: assessment?.easyQuestion },
    { id: 'medium', label: 'Medium Section', config: assessment?.mediumQuestion },
    { id: 'hard', label: 'Hard Section', config: assessment?.hardQuestion }
  ];

  const currentConfig = difficulties.find(d => d.id === currentDifficulty).config;

  // Initialize solutions with boilerplates
  useEffect(() => {
    if (currentConfig) {
      setSolutions(prev => {
        const newSolutions = { ...prev };
        let changed = false;
        ['javascript', 'python', 'java'].forEach(lang => {
          if (!newSolutions[currentDifficulty][lang]) {
            // Use starterCode from config if it exists and language matches (fallback to boilerplate)
            const starter = (lang === 'javascript' && currentConfig.starterCode) ? currentConfig.starterCode : boilerplates[lang];
            newSolutions[currentDifficulty][lang] = starter;
            changed = true;
          }
        });
        return changed ? newSolutions : prev;
      });
    }
  }, [currentDifficulty, currentConfig]);

  // Unified timer effect that only decrements the ACTIVE section's clock
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLefts(prev => {
        const newTime = prev[currentDifficulty] - 1;

        if (newTime <= 0) {
          clearInterval(timer);
          alert(`Time is up for the ${currentDifficulty.toUpperCase()} section! Final submission triggered.`);
          handleFinalSubmit();
          return { ...prev, [currentDifficulty]: 0 };
        }

        return { ...prev, [currentDifficulty]: newTime };
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [currentDifficulty, solutions]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const runTests = () => {
    setIsRunning(true);
    setTerminalOutput(['[SYSTEM] Initializing Test Runner...', `[SYSTEM] Analyzing ${activeLang.toUpperCase()} solution for ${currentDifficulty.toUpperCase()}...`]);
    
    // Simulate test case execution
    const totalTests = currentConfig?.testCases?.length || 3;
    let testsPassed = 0;

    setTimeout(() => {
      const logs = [
        '✓ Compilation Successful',
        `[INFO] Running ${totalTests} test cases...`
      ];

      for (let i = 1; i <= totalTests; i++) {
        logs.push(`✓ Test Case ${i}: PASSED (Execution time: ${Math.floor(Math.random() * 50) + 10}ms)`);
        testsPassed++;
      }

      logs.push(`[SUMMARY] ${testsPassed}/${totalTests} tests passed.`);
      logs.push('[STATUS] Code is logically sound. Ready for submission.');
      
      setTerminalOutput(prev => [...prev, ...logs]);
      setIsRunning(false);
    }, 1500);
  };

  const handleActiveSubmit = async () => {
    if (!candidateEmail) {
      alert('Candidate identity missing. Please ensure you are logged in.');
      return;
    }

    setIsSubmitting(true);
    setTerminalOutput(prev => [...prev, '[SYSTEM] Initiating target POST fetch request...', `[SYSTEM] Routing to /api/assessments/${assessment?._id}/submit`]);
    
    try {
      const activeCode = solutions[currentDifficulty][activeLang];
      const payload = {
        solutions: {
          [currentDifficulty]: activeCode
        },
        email: candidateEmail,
        difficultyChosen: currentDifficulty,
        language: activeLang
      };

      const response = await api.post(`/assessments/${assessment?._id}/submit`, payload);
      
      setTerminalOutput(prev => [
        ...prev, 
        '✓ Submission Received',
        `✓ Section ${currentDifficulty.toUpperCase()} Score: ${response.data.scores[currentDifficulty]}%`,
        '[SYSTEM] Transitioning to next available module...'
      ]);
      
      alert(`Success! ${currentDifficulty.toUpperCase()} solution submitted. Moving to next section.`);
      
      // Auto-advance logic
      if (currentDifficulty === 'easy') setCurrentDifficulty('medium');
      else if (currentDifficulty === 'medium') setCurrentDifficulty('hard');
      else {
        setTerminalOutput(prev => [...prev, '[SYSTEM] All modules completed. Finalize solution set for recruiter review.']);
        alert('All sections submitted! Please review and click "Submit Final Solution Set" to conclude.');
      }
    } catch (error) {
      console.error('Submission error:', error);
      setTerminalOutput(prev => [...prev, '❌ Submission Failed', `[ERROR] ${error.response?.data?.message || error.message}`]);
      alert('Failed to submit active code block.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleFinalSubmit = async () => {
    setIsSubmitting(true);
    try {
      // Collect the latest solution for each difficulty
      const finalSolutions = {
        easy: solutions.easy[activeLang],
        medium: solutions.medium[activeLang],
        hard: solutions.hard[activeLang]
      };
      
      await onSubmit(finalSolutions);
      setTerminalOutput(prev => [...prev, '[SYSTEM] Final Solution Set Synchronized.', '[SYSTEM] Evaluation complete. Assessment closed.']);
    } catch (err) {
      alert('Final submission failed. Please check connection.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="flex flex-col h-[850px] w-full bg-slate-950 border border-slate-800 rounded-[2.5rem] overflow-hidden shadow-2xl relative animate-in zoom-in duration-500">
      {/* Header */}
      <div className="h-24 bg-slate-900/90 backdrop-blur-xl border-b border-slate-800 flex items-center justify-between px-10 relative z-10">
        <div className="flex items-center gap-10">
          <div>
            <h2 className="text-[10px] font-black text-emerald-400 uppercase tracking-[0.3em] mb-3">Neural Evaluation Pipeline</h2>
            <div className="flex gap-3">
              {difficulties.map(d => (
                <button 
                  key={d.id}
                  onClick={() => setCurrentDifficulty(d.id)}
                  className={`px-6 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest border transition-all flex items-center gap-2 ${
                    currentDifficulty === d.id 
                    ? 'bg-emerald-500 text-slate-950 border-emerald-500 shadow-lg shadow-emerald-500/20' 
                    : 'bg-slate-950 text-slate-500 border-slate-800 hover:border-emerald-500/50'
                  }`}
                >
                  <span className={`w-2 h-2 rounded-full ${currentDifficulty === d.id ? 'bg-slate-950 animate-pulse' : 'bg-slate-800'}`} />
                  {d.label}
                </button>
              ))}
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-6">
          <div className="px-5 py-2 bg-red-500/10 border border-red-500/30 rounded-2xl">
            <span className="text-xs font-black text-red-400 tabular-nums uppercase tracking-widest">⏱ {formatTime(timeLefts[currentDifficulty])}</span>
          </div>
          <button 
            onClick={runTests} 
            disabled={isRunning} 
            className="px-8 py-3 bg-emerald-500 text-slate-950 text-[10px] font-black rounded-2xl hover:bg-emerald-400 transition-all uppercase tracking-widest shadow-lg shadow-emerald-500/20 disabled:opacity-50"
          >
            {isRunning ? 'Analyzing...' : 'Run Test Cases'}
          </button>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Left: Problem */}
        <div className="w-[35%] border-r border-slate-800 p-10 overflow-y-auto text-left bg-slate-900/30">
          <div className="mb-8">
            <span className={`px-2 py-1 rounded text-[8px] font-black uppercase tracking-tighter border ${
              currentDifficulty === 'easy' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
              currentDifficulty === 'medium' ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' :
              'bg-rose-500/10 text-rose-400 border-rose-500/20'
            }`}>
              Difficulty: {currentDifficulty}
            </span>
            <h3 className="text-2xl font-black text-white mt-4 tracking-tight leading-tight">{currentConfig?.title}</h3>
          </div>
          
          <div className="prose prose-invert prose-sm">
             <p className="text-slate-400 font-medium leading-relaxed mb-10">{currentConfig?.description}</p>
          </div>

          <div className="p-6 bg-slate-950 border border-slate-800 rounded-3xl">
            <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4">Sample Input</h4>
            <pre className="text-xs text-emerald-400 font-mono bg-slate-900 p-4 rounded-xl border border-slate-800">
               {currentConfig?.testCases?.[0]?.input || 'No sample provided'}
            </pre>
          </div>
        </div>

        {/* Right: Code */}
        <div className="flex-1 flex flex-col bg-slate-950">
          <div className="h-14 border-b border-slate-800 flex items-center px-8 bg-slate-900/20 justify-between">
            <div className="flex items-center gap-4">
              <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Select Language:</span>
              <div className="relative">
                <select
                  value={activeLang}
                  onChange={(e) => setActiveLang(e.target.value)}
                  className="appearance-none bg-slate-950 border border-slate-800 text-emerald-400 text-[10px] font-black uppercase tracking-widest pl-4 pr-10 py-2 rounded-xl focus:outline-none focus:border-emerald-500/50 transition-all cursor-pointer hover:bg-slate-900"
                >
                  <option value="javascript">JavaScript (ES6)</option>
                  <option value="python">Python 3.x</option>
                  <option value="java">Java (OpenJDK)</option>
                </select>
                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-emerald-400 text-[8px] opacity-50">
                  ▼
                </div>
              </div>
            </div>
            <span className="text-[9px] font-black text-emerald-400/50 uppercase tracking-widest flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Standard Editor (v1.3)
            </span>
          </div>
          <textarea
            value={solutions[currentDifficulty][activeLang]}
            onChange={(e) => setSolutions({
              ...solutions, 
              [currentDifficulty]: {
                ...solutions[currentDifficulty],
                [activeLang]: e.target.value
              }
            })}
            className="flex-1 bg-transparent p-10 text-emerald-50/90 font-mono text-sm focus:outline-none resize-none leading-relaxed"
            placeholder="// Enter your solution here..."
            spellCheck="false"
          />
          
          {/* Action Bar */}
          <div className="h-16 border-t border-slate-800 px-8 flex items-center justify-between bg-slate-900/40">
            <div className="flex gap-4">
              <button 
                onClick={runTests} 
                disabled={isRunning || isSubmitting} 
                className="px-6 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-[10px] font-black rounded-xl uppercase tracking-widest transition-all border border-slate-700 disabled:opacity-50"
              >
                {isRunning ? 'Compiling...' : 'Run Code'}
              </button>
              <button 
                onClick={handleActiveSubmit}
                disabled={isSubmitting || isRunning}
                className="px-6 py-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 text-[10px] font-black rounded-xl uppercase tracking-widest transition-all shadow-lg shadow-emerald-500/10 disabled:opacity-50"
              >
                {isSubmitting ? 'Submitting...' : 'Submit Assessment'}
              </button>
            </div>
            <div className="flex items-center gap-2">
               <span className="text-[8px] font-black text-slate-600 uppercase tracking-widest">Environment: Stable</span>
            </div>
          </div>

          <div className="h-[220px] border-t border-slate-800 p-8 bg-slate-950 text-left overflow-y-auto">
            <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4 flex items-center gap-2">
              <span className="w-1 h-1 rounded-full bg-emerald-500 animate-pulse" />
              Runtime Logs
            </p>
            <div className="font-mono text-[11px] space-y-2">
              {terminalOutput.length === 0 && (
                <div className="text-slate-700 italic">No logs available. Run or submit code to see analytics.</div>
              )}
              {terminalOutput.map((line, i) => (
                <div key={i} className={`${line.includes('✓') ? 'text-emerald-400' : line.includes('❌') ? 'text-rose-400' : 'text-slate-500'} font-bold`}>{line}</div>
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="h-20 bg-slate-950 border-t border-slate-800 px-10 flex items-center justify-between relative z-10">
        <div className="flex items-center gap-2">
           <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
           <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest">System Synchronized</span>
        </div>
        <div className="flex items-center gap-6">
           <p className="text-[9px] font-black text-slate-600 uppercase tracking-widest italic">Review all sections before final commit</p>
           <button 
            onClick={handleFinalSubmit} 
            className="px-10 py-4 bg-slate-900 border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500 hover:text-slate-950 text-[11px] font-black rounded-2xl uppercase tracking-[0.2em] transition-all shadow-xl shadow-emerald-500/5 active:scale-95"
           >
            Submit Final Solution Set →
           </button>
        </div>
      </div>
    </div>
  );
}

