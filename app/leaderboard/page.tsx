"use client";
import { useState, useEffect } from 'react';
import { supabase, isConfigured } from '@/lib/supabase';
import { questions } from '@/constants/questions';
import Link from 'next/link';

type Nomination = {
  name: string;
  count: number;
};

type QuestionLeaderboard = {
  questionId: string;
  questionTitle: string;
  nominations: Nomination[];
};

export default function Leaderboard() {
  const [data, setData] = useState<QuestionLeaderboard[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [viewMode, setViewMode] = useState<'slideshow' | 'grid'>('slideshow');

  useEffect(() => {
    async function fetchLeaderboard() {
      if (!isConfigured || !supabase) {
        setError("Supabase is not configured.");
        setLoading(false);
        return;
      }

      try {
        const { data: submissions, error: fetchError } = await supabase
          .from('submissions')
          .select('responses');

        if (fetchError) throw fetchError;

        // Aggregate nominations
        const aggregated: QuestionLeaderboard[] = questions.map(q => {
          const nameCounts: Record<string, number> = {};
          
          submissions?.forEach((sub: { responses: Record<string, string> }) => {
            const name = sub.responses[q.id];
            if (name && name.trim()) {
              const formattedName = name.trim().toLowerCase();
              nameCounts[formattedName] = (nameCounts[formattedName] || 0) + 1;
            }
          });

          const nominations = Object.entries(nameCounts)
            .map(([name, count]) => ({ 
              name: name.charAt(0).toUpperCase() + name.slice(1), 
              count 
            }))
            .sort((a, b) => b.count - a.count);

          return {
            questionId: q.id,
            questionTitle: q.title,
            nominations
          };
        });

        setData(aggregated);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchLeaderboard();
  }, []);

  // Keyboard navigation
  useEffect(() => {
    if (viewMode !== 'slideshow' || loading) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') {
        if (currentIndex < data.length - 1) setCurrentIndex(prev => prev + 1);
      } else if (e.key === 'ArrowLeft') {
        if (currentIndex > 0) setCurrentIndex(prev => prev - 1);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [viewMode, currentIndex, data.length, loading]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 text-white font-mono flex flex-col items-center justify-center">
        <div className="w-10 h-10 border-4 border-green-500 border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="text-slate-500 animate-pulse">SYNCHRONIZING_MAIN_FRAME...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-900 text-white font-mono p-4 md:p-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-green-400">/dev/leaderboard</h1>
            <p className="text-[10px] text-slate-600 mt-1 uppercase tracking-widest">Global nomination data extraction</p>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="flex bg-slate-800 p-1 rounded-lg border border-slate-700">
              <button 
                onClick={() => setViewMode('slideshow')}
                className={`px-4 py-1.5 rounded-md text-xs font-bold transition-all ${viewMode === 'slideshow' ? 'bg-green-600 text-white' : 'text-slate-500 hover:text-slate-300'}`}
              >
                SLIDESHOW
              </button>
              <button 
                onClick={() => setViewMode('grid')}
                className={`px-4 py-1.5 rounded-md text-xs font-bold transition-all ${viewMode === 'grid' ? 'bg-green-600 text-white' : 'text-slate-500 hover:text-slate-300'}`}
              >
                GRID
              </button>
            </div>
            <Link href="/" className="text-slate-500 hover:text-green-400 transition-colors text-sm underline decoration-slate-700">
              EXIT_TO_MAIN
            </Link>
          </div>
        </div>

        {error ? (
          <div className="bg-red-900/20 border border-red-500/50 p-6 rounded-xl text-red-300 text-center">
            <p className="font-bold mb-2">CRITICAL_SYSTEM_ERROR</p>
            <p className="text-sm opacity-80">{error}</p>
          </div>
        ) : viewMode === 'slideshow' ? (
          <div className="flex flex-col items-center">
             {/* Progress Bar */}
             <div className="w-full max-w-2xl mb-8">
              <div className="flex justify-between items-end mb-2">
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-tighter">Scanning Records</span>
                <span className="text-green-500 text-xs font-bold">{currentIndex + 1} / {data.length} TARGETS</span>
              </div>
              <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden border border-slate-700">
                <div 
                  className="bg-green-500 h-full transition-all duration-500" 
                  style={{ width: `${((currentIndex + 1) / data.length) * 100}%` }}
                />
              </div>
            </div>

            {/* Slide UI */}
            <div className="w-full max-w-2xl bg-slate-800 p-8 rounded-3xl shadow-2xl border border-slate-700 relative">
               {/* Nav Arrows */}
               <button 
                onClick={() => currentIndex > 0 && setCurrentIndex(currentIndex - 1)}
                disabled={currentIndex === 0}
                className={`absolute left-[-20px] top-1/2 -translate-y-1/2 w-12 h-12 rounded-full flex items-center justify-center bg-slate-800 border border-slate-700 shadow-2xl transition-all ${currentIndex === 0 ? 'opacity-0' : 'hover:scale-110 hover:border-green-500 text-green-500'}`}
              >
                ←
              </button>
              
              <button 
                onClick={() => currentIndex < data.length - 1 && setCurrentIndex(currentIndex + 1)}
                disabled={currentIndex === data.length - 1}
                className={`absolute right-[-20px] top-1/2 -translate-y-1/2 w-12 h-12 rounded-full flex items-center justify-center bg-slate-800 border border-slate-700 shadow-2xl transition-all ${currentIndex === data.length - 1 ? 'opacity-0' : 'hover:scale-110 hover:border-green-500 text-green-500'}`}
              >
                →
              </button>

              <div className="text-green-500 text-sm font-bold mb-2 tracking-widest uppercase opacity-80">Intelligence Report</div>
              <h2 className="text-3xl font-bold mb-2">{data[currentIndex]?.questionTitle}</h2>
              <p className="text-slate-500 text-sm italic mb-8 border-l-2 border-slate-700 pl-4 py-1">
                "{questions.find(q => q.id === data[currentIndex]?.questionId)?.desc}"
              </p>

              {data[currentIndex]?.nominations.length > 0 ? (
                <div className="space-y-3">
                  {data[currentIndex]?.nominations.map((nom, idx) => (
                    <div 
                      key={nom.name} 
                      className={`flex justify-between items-center p-4 rounded-xl border border-slate-700/50 transition-all ${idx === 0 ? 'bg-green-500/10 border-green-500/30' : 'bg-slate-900/50'}`}
                    >
                      <div className="flex items-center gap-4">
                        <span className={`text-sm font-black ${idx === 0 ? 'text-green-400' : 'text-slate-600'}`}>
                          0{idx + 1}
                        </span>
                        <span className={`font-bold ${idx === 0 ? 'text-white' : 'text-slate-300'}`}>{nom.name}</span>
                      </div>
                      <div className="flex flex-col items-end">
                        <span className="text-green-500 font-black text-xl leading-none">{nom.count}</span>
                        <span className="text-[9px] text-slate-600 font-bold uppercase tracking-widest">Mentions</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="bg-slate-900/30 border border-slate-700 border-dashed py-12 rounded-xl text-center">
                  <p className="text-slate-600 text-sm uppercase tracking-widest">No Intelligence Data Found</p>
                </div>
              )}
            </div>
            
            <p className="mt-12 text-[10px] text-slate-600 font-bold tracking-[0.2em] animate-pulse">
              HOTKEY_ENABLED: USE ← → ARROW_KEYS_TO_SCAN
            </p>
          </div>
        ) : (
          /* Grid View UI */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-6">
            {data.map((q) => (
              <button 
                key={q.questionId} 
                onClick={() => { setCurrentIndex(data.findIndex(item => item.questionId === q.questionId)); setViewMode('slideshow'); }}
                className="bg-slate-800 border border-slate-700 p-6 rounded-2xl shadow-xl hover:border-green-500/50 transition-all group text-left"
              >
                <div className="flex items-start justify-between mb-4">
                  <h2 className="text-lg font-bold group-hover:text-green-400 transition-colors line-clamp-1">{q.questionTitle}</h2>
                  <span className="bg-slate-900 px-2 py-1 rounded text-[10px] text-slate-500 border border-slate-700">
                    TARGET_{q.questionId.toUpperCase().slice(0,4)}
                  </span>
                </div>

                {q.nominations.length > 0 ? (
                  <div className="space-y-1">
                    {q.nominations.slice(0, 3).map((nom, idx) => (
                      <div key={nom.name} className="flex justify-between items-center text-xs py-1">
                        <span className="text-slate-400">{idx + 1}. {nom.name}</span>
                        <span className="text-green-500 font-bold">{nom.count}</span>
                      </div>
                    ))}
                    {q.nominations.length > 3 && (
                      <p className="text-[9px] text-slate-600 text-center mt-2 font-bold">+ {q.nominations.length - 3} MORE ENTRIES</p>
                    )}
                  </div>
                ) : (
                  <p className="text-slate-600 text-[10px] italic">NO_DATA</p>
                )}
              </button>
            ))}
          </div>
        )}

        <div className="mt-20 pt-8 border-t border-slate-800 text-center">
            <p className="text-[9px] text-slate-700 font-bold tracking-widest">
              BINGO_ICEBREAKER_EXTRACTOR // ENCRYPTION_STRENGTH_MODERATE // SYNC_STATUS_ONLINE
            </p>
        </div>
      </div>
    </div>
  );
}
