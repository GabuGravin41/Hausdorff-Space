
import React, { useState, useEffect } from 'react';
import { separateIdeas } from '../services/geminiService';
import { IdeaSeparation, AnalysisStatus } from '../types';

const THINKING_STEPS = [
  'Sending text to analysis endpoint...',
  'Extracting claims and logical structure...',
  'Formatting response...',
];

const AIColloquium: React.FC = () => {
  const [input, setInput] = useState('');
  const [status, setStatus] = useState<AnalysisStatus>(AnalysisStatus.IDLE);
  const [result, setResult] = useState<IdeaSeparation | null>(null);
  const [stepIndex, setStepIndex] = useState(0);

  useEffect(() => {
    // Fix: Use ReturnType<typeof setInterval> instead of NodeJS.Timeout for browser/Node compatibility
    let interval: ReturnType<typeof setInterval> | undefined;
    if (status === AnalysisStatus.THINKING) {
      interval = setInterval(() => {
        setStepIndex(prev => (prev + 1) % THINKING_STEPS.length);
      }, 800);
    } else {
      setStepIndex(0);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [status]);

  const handleAnalyze = async () => {
    if (!input.trim()) return;
    
    setStatus(AnalysisStatus.THINKING);
    setResult(null); // Clear previous result
    
    try {
      const data = await separateIdeas(input);
      setResult(data);
      setStatus(AnalysisStatus.COMPLETE);
    } catch (error) {
      console.error('Analysis error:', error);
      setStatus(AnalysisStatus.ERROR);
      // Show error message to user
      setResult({
        coreArgument: error instanceof Error ? error.message : 'An unexpected error occurred',
        distinctPoints: [],
        noiseReduction: [],
        rigorScore: 0,
        constructiveCritique: 'The analysis service is temporarily unavailable. Try again later.',
      });
    }
  };

  return (
    <section className="py-20 px-6 border-t border-haus-gray bg-neutral-900/30 scroll-mt-20" id="colloquium">
      <div className="max-w-4xl mx-auto">
        <div className="mb-8 text-center">
            <h2 className="text-3xl font-serif text-white mb-2">The Virtual Colloquium</h2>
            <p className="text-gray-400 font-mono text-sm">
                OPTIONAL ARGUMENT-ANALYSIS TOOL
            </p>
            <p className="text-gray-400 mt-4 max-w-lg mx-auto">
                Submit a short passage or claim to outline its main premise, separate distinct points, and inspect structural gaps.
            </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Input Area */}
            <div className="flex flex-col gap-4">
                <textarea
                    aria-label="Argument text for analysis"
                    maxLength={10000}
                    className="w-full h-64 bg-haus-black border border-haus-gray p-4 text-haus-text font-serif focus:outline-none focus:border-haus-accent transition-colors resize-none placeholder-gray-500"
                    placeholder="Enter a claim, argument, or short passage for structural analysis..."
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                />
                <button
                    onClick={handleAnalyze}
                    disabled={status === AnalysisStatus.THINKING || !input.trim()}
                    className={`
                        py-3 px-6 font-mono text-sm uppercase tracking-widest border transition-all
                        ${status === AnalysisStatus.THINKING 
                            ? 'bg-haus-gray border-haus-gray text-gray-400 cursor-not-allowed' 
                            : 'bg-transparent border-haus-accent text-haus-accent hover:bg-haus-accent hover:text-white'}
                    `}
                >
                    {status === AnalysisStatus.THINKING ? 'Analyzing...' : 'Separate Ideas'}
                </button>
            </div>

            {/* Output Area */}
            <div className="border border-haus-gray bg-haus-black p-6 min-h-[16rem] relative overflow-hidden flex flex-col">
                {status === AnalysisStatus.IDLE && (
                    <div className="flex items-center justify-center h-full text-gray-400 font-mono text-xs">
                        AWAITING INPUT
                    </div>
                )}
                
                {status === AnalysisStatus.THINKING && (
                    <div className="flex flex-col items-center justify-center h-full space-y-4 relative z-10">
                        <div className="w-12 h-12 border-t-2 border-l-2 border-haus-accent rounded-full animate-spin"></div>
                        <p className="text-haus-accent font-mono text-xs">{THINKING_STEPS[stepIndex]}</p>
                    </div>
                )}

                {status === AnalysisStatus.ERROR && (
                    <div className="flex flex-col items-center justify-center h-full space-y-4 p-6">
                        <div className="text-red-400 font-mono text-xs text-center space-y-2">
                            <p className="font-bold">ERROR: ANALYSIS FAILED</p>
                            {result && result.constructiveCritique && (
                                <p className="text-gray-300 text-xs max-w-sm">{result.constructiveCritique}</p>
                            )}
                            {result && result.coreArgument && (
                                <p className="text-gray-400 text-[11px] max-w-sm">{result.coreArgument}</p>
                            )}
                            <button 
                                onClick={() => setStatus(AnalysisStatus.IDLE)}
                                className="mt-4 px-4 py-2 border border-red-400 text-red-400 hover:bg-red-400 hover:text-white transition-colors text-xs"
                            >
                                TRY AGAIN
                            </button>
                        </div>
                    </div>
                )}

                {status === AnalysisStatus.COMPLETE && result && (
                    <div className="space-y-6 animate-fade-in flex-grow">
                        <div>
                            <span className="text-haus-accent font-mono text-xs uppercase block mb-1">Core Axiom</span>
                            <p className="text-white font-serif italic border-l-2 border-haus-accent pl-3">
                                "{result.coreArgument}"
                            </p>
                        </div>

                        <div>
                            <span className="text-haus-accent font-mono text-xs uppercase block mb-1">Distinct Points (U ∩ V = ∅)</span>
                            <ul className="list-disc list-inside text-gray-300 text-sm space-y-1">
                                {result.distinctPoints.map((pt, i) => (
                                    <li key={i}>{pt}</li>
                                ))}
                            </ul>
                        </div>

                        {result.groundingSources && result.groundingSources.length > 0 && (
                            <div className="pt-2 border-t border-gray-900">
                                <span className="text-haus-accent font-mono text-xs uppercase block mb-2">Validated Sources</span>
                                <div className="flex flex-wrap gap-2">
                                    {result.groundingSources.map((source, i) => (
                                        <a 
                                            key={i} 
                                            href={source.uri} 
                                            target="_blank" 
                                            rel="noopener noreferrer"
                                            className="text-[10px] font-mono text-gray-400 hover:text-white transition-colors border border-gray-800 px-2 py-1 bg-neutral-900/50"
                                        >
                                            {source.title.length > 25 ? source.title.substring(0, 25) + '...' : source.title}
                                        </a>
                                    ))}
                                </div>
                            </div>
                        )}

                        {result.constructiveCritique && (
                            <div className="border border-haus-gray bg-neutral-900/50 p-3">
                                <span className="text-gray-400 font-mono text-xs uppercase block mb-2">Constructive Critique</span>
                                <p className="text-gray-300 text-xs leading-relaxed italic">{result.constructiveCritique}</p>
                            </div>
                        )}

                         <div className="flex justify-between items-end border-t border-gray-800 pt-4 mt-auto">
                             <div>
                                <span className="text-gray-400 font-mono text-xs uppercase block mb-1">Redundancies Flagged</span>
                                <p className="text-gray-400 text-xs italic">
                                    {result.noiseReduction.length > 0 ? result.noiseReduction.join(", ") : "None flagged."}
                                </p>
                             </div>
                             <div className="text-right">
                                <span className="block text-4xl font-mono font-bold text-white">
                                    {result.rigorScore}
                                </span>
                                <span className="text-haus-accent text-xs font-mono">RIGOR SCORE</span>
                             </div>
                         </div>
                    </div>
                )}
            </div>
        </div>
      </div>
    </section>
  );
};

export default AIColloquium;
