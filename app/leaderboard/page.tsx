"use client";
import { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';

// Initialize Supabase client using environment variables with validation
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';

// Guard against invalid/placeholder URL
const isConfigured = supabaseUrl.startsWith('http') && supabaseAnonKey.length > 20;
const supabase = isConfigured ? createClient(supabaseUrl, supabaseAnonKey) : null;

const questions = [
  { id: "light_mode", title: "The Dark Side", desc: "Uses 'Light Mode' in their IDE (and isn't ashamed)." },
  { id: "stickers", title: "The Sticker Collector", desc: "Has more than 5 stickers on their laptop." },
  { id: "prod_fail", title: "The 'FAFO'", desc: "Deleted something on production by mistake." },
  { id: "mechanical", title: "The Mechanical Menace", desc: "Owns a mechanical keyboard that is 'annoyingly loud'." },
  { id: "tabs", title: "The Multi-Tasker", desc: "Currently has 50+ tabs open in their browser." },
  { id: "lazy_name", title: "The Lazy Namer", desc: "Has named a variable 'final_final_v2' or just 'x'." },
  { id: "git_panic", title: "The Git Panic", desc: "Accidentally committed an API key to GitHub." },
  { id: "machine_meme", title: "The 'It Works on My Machine'", desc: "Has uttered the forbidden phrase during a bug report." },
  { id: "linux", title: "The Linux Evangelist", desc: "Tried to convince someone to switch to Linux this month." },
  { id: "pajamas", title: "The Remote Worker", desc: "Attended a Zoom/Teams meeting in pajama bottoms." }
];

export default function ScavengerHunt() {
  const [step, setStep] = useState('start'); // 'start' | 'playing' | 'finished'
  const [hunterName, setHunterName] = useState('');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Keyboard navigation
  useEffect(() => {
    if (step !== 'playing') return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        if (currentIndex < questions.length - 1) setCurrentIndex(prev => prev + 1);
      } else if (e.key === 'ArrowLeft') {
        if (currentIndex > 0) setCurrentIndex(prev => prev - 1);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [step, currentIndex]);

  const startHunt = () => {
    if (hunterName.trim()) setStep('playing');
  };

  const handleAnswerChange = (val: string) => {
    setAnswers(prev => ({ ...prev, [questions[currentIndex].id]: val }));
  };

  const handleSubmit = async () => {
    if (!isConfigured || !supabase) {
      alert("Supabase is not configured! Check your .env.local file.");
      return;
    }

    setIsSubmitting(true);
    try {
      const { error } = await supabase.from('submissions').insert([
        { hunter_name: hunterName, responses: answers }
      ]);
      if (error) throw error;
      setStep('finished');
    } catch (err: any) {
      alert(`Error submitting: ${err.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  const completedCount = Object.values(answers).filter(v => v.trim()).length;

  if (step === 'start') {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-6 bg-slate-900 text-white font-mono">
        <h1 className="text-3xl font-bold mb-8 text-green-400">/dev/icebreaker</h1>
        {!isConfigured && (
          <div className="bg-amber-900/30 border border-amber-500/50 text-amber-200 p-4 rounded-lg mb-8 text-sm max-w-sm">
            ⚠️ Supabase URL/Key not configured in .env.local. Submission will not work.
          </div>
        )}
        <p className="mb-4 text-slate-400">Enter your alias to begin the hunt:</p>
        <input 
          className="bg-slate-800 border-2 border-slate-700 p-3 rounded-lg w-full max-w-sm mb-4 outline-none focus:border-green-500 text-center"
          value={hunterName} 
          onChange={(e) => setHunterName(e.target.value)}
          placeholder="e.g. Bimsara"
          onKeyDown={(e) => e.key === 'Enter' && startHunt()}
        />
        <button onClick={startHunt} className="bg-green-600 hover:bg-green-500 px-8 py-3 rounded-full font-bold transition-all">
          START SCANNING
        </button>
      </div>
    );
  }

  if (step === 'playing') {
    const q = questions[currentIndex];
    const currentVal = answers[q.id] || '';

    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-6 bg-slate-900 text-white font-mono">
        {/* Progress Counter */}
        <div className="w-full max-w-md mb-6">
          <div className="flex justify-between items-end mb-2">
            <span className="text-xs text-slate-500 font-bold tracking-widest uppercase">Progress</span>
            <span className="text-green-500 text-sm font-bold">{completedCount} / {questions.length} COMPLETED</span>
          </div>
          <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden border border-slate-700">
            <div 
              className="bg-green-500 h-full transition-all duration-300" 
              style={{ width: `${(completedCount / questions.length) * 100}%` }}
            />
          </div>
        </div>

        <div className="w-full max-w-md bg-slate-800 p-8 rounded-2xl shadow-2xl border border-slate-700 relative">
          {/* Navigation Arrows */}
          <button 
            onClick={() => currentIndex > 0 && setCurrentIndex(currentIndex - 1)}
            disabled={currentIndex === 0}
            className={`absolute left-[-20px] top-1/2 -translate-y-1/2 w-10 h-10 rounded-full flex items-center justify-center bg-slate-800 border border-slate-700 shadow-xl transition-all ${currentIndex === 0 ? 'opacity-0' : 'hover:scale-110 hover:border-green-500 text-green-500'}`}
          >
            ←
          </button>
          
          <button 
            onClick={() => currentIndex < questions.length - 1 && setCurrentIndex(currentIndex + 1)}
            disabled={currentIndex === questions.length - 1}
            className={`absolute right-[-20px] top-1/2 -translate-y-1/2 w-10 h-10 rounded-full flex items-center justify-center bg-slate-800 border border-slate-700 shadow-xl transition-all ${currentIndex === questions.length - 1 ? 'opacity-0' : 'hover:scale-110 hover:border-green-500 text-green-500'}`}
          >
            →
          </button>

          <div className="text-green-500 text-sm mb-2">TARGET {currentIndex + 1}/{questions.length}</div>
          <h2 className="text-2xl font-bold mb-4">{q.title}</h2>
          <p className="text-slate-300 mb-8 italic text-lg leading-relaxed">"{q.desc}"</p>
          
          <p className="text-xs text-slate-500 mb-2 font-bold">NAME OF THE CULPRIT:</p>
          <input 
            className="bg-slate-900 border border-slate-700 p-3 rounded-lg w-full mb-6 outline-none focus:border-green-500"
            value={currentVal}
            onChange={(e) => handleAnswerChange(e.target.value)}
            placeholder="Who did you find?"
            autoFocus
          />
          
          <div className="flex gap-3">
             {currentIndex > 0 && (
               <button 
                 onClick={() => setCurrentIndex(currentIndex - 1)}
                 className="flex-1 py-4 rounded-xl font-bold text-lg bg-slate-700 hover:bg-slate-600 transition-all text-slate-300"
               >
                 BACK
               </button>
             )}
             
             {currentIndex === questions.length - 1 ? (
               <button 
                 disabled={completedCount < questions.length || isSubmitting}
                 onClick={handleSubmit}
                 className={`flex-2 py-4 px-8 rounded-xl font-bold text-lg transition-all ${completedCount === questions.length ? 'bg-green-600 hover:bg-green-500 shadow-lg shadow-green-500/20' : 'bg-slate-700 text-slate-500 cursor-not-allowed'}`}
               >
                 {isSubmitting ? 'UPLOADING...' : 'SUBMIT MISSION'}
               </button>
             ) : (
               <button 
                 onClick={() => setCurrentIndex(currentIndex + 1)}
                 className="flex-2 py-4 px-8 rounded-xl font-bold text-lg bg-green-600 hover:bg-green-500 transition-all"
               >
                 NEXT TARGET →
               </button>
             )}
          </div>
          
          {currentIndex === questions.length - 1 && completedCount < questions.length && (
            <p className="text-[10px] text-amber-500 mt-4 text-center uppercase tracking-tighter">
              All targets must be identified before mission upload
            </p>
          )}
        </div>
        
        <p className="mt-8 text-xs text-slate-600">Use arrow keys (← →) for fast navigation</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center min-h-screen p-6 bg-slate-900 text-white font-mono text-center">
      <div className="text-6xl mb-6 animate-bounce">🚀</div>
      <h1 className="text-3xl font-bold text-green-400 mb-2 uppercase tracking-widest">Mission Complete</h1>
      <p className="text-slate-400">Your intelligence has been synced to the mainframe.</p>
      <p className="mt-8 text-sm text-slate-600">Check the projector to see the leaderboard!</p>
      
      <button 
        onClick={() => window.location.reload()}
        className="mt-12 text-xs text-green-500 hover:underline cursor-pointer"
      >
        RESTART SYSTEM
      </button>
    </div>
  );
}