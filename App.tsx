
import React, { useState, useCallback, useRef } from 'react';
import { GeminiVideoAgent } from './services/geminiService';
import { SearchState, GroundingChunk } from './types';
import { Search, Youtube, Play, ExternalLink, Info, Loader2, Cpu } from 'lucide-react';

const App: React.FC = () => {
  const [state, setState] = useState<SearchState>({
    isSearching: false,
    query: '',
    results: [],
    error: null,
    agentResponse: '',
    sources: [],
  });

  const agentRef = useRef(new GeminiVideoAgent());

  const handleSearch = useCallback(async (e: React.FormEvent) => {
    e.preventDefault();
    if (!state.query.trim()) return;

    setState(prev => ({ 
      ...prev, 
      isSearching: true, 
      error: null, 
      agentResponse: '',
      sources: [] 
    }));

    try {
      const { text, sources } = await agentRef.current.searchVideo(state.query);
      setState(prev => ({
        ...prev,
        isSearching: false,
        agentResponse: text,
        sources: sources,
      }));
    } catch (err: any) {
      setState(prev => ({
        ...prev,
        isSearching: false,
        error: err.message || "An unexpected error occurred",
      }));
    }
  }, [state.query]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 selection:bg-indigo-500 selection:text-white">
      {/* Navigation Header */}
      <nav className="sticky top-0 z-50 bg-slate-900/80 backdrop-blur-md border-b border-slate-800 px-6 py-4">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2 group cursor-pointer">
            <div className="p-2 bg-indigo-600 rounded-lg group-hover:scale-110 transition-transform">
              <Youtube className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-xl font-bold tracking-tight bg-gradient-to-r from-white to-indigo-400 bg-clip-text text-transparent">
              Video finder
            </h1>
          </div>
          <div className="hidden md:flex items-center gap-6 text-sm text-slate-400">
            <span className="flex items-center gap-1.5"><Cpu className="w-4 h-4" /> Powered by Gemini 3</span>
          </div>
        </div>
      </nav>

      <main className="max-w-4xl mx-auto px-6 py-12">
        {/* Search Section */}
        <section className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-extrabold mb-6 leading-tight">
            Find any video <br />
            <span className="text-indigo-500 font-black">just from fragments.</span>
          </h2>
          <p className="text-slate-400 text-lg mb-8 max-w-2xl mx-auto leading-relaxed">
            Enter characters, partial IDs, or vague descriptions. Our agent uses deep search grounding to track down the exact YouTube video you're looking for.
          </p>

          <form onSubmit={handleSearch} className="relative group max-w-2xl mx-auto">
            <input
              type="text"
              value={state.query}
              onChange={(e) => setState(prev => ({ ...prev, query: e.target.value }))}
              placeholder="e.g. 'dQw4w9WgXcQ' or 'guy playing piano in airport'"
              className="w-full bg-slate-900 border-2 border-slate-800 rounded-2xl py-5 px-6 pl-14 text-lg focus:outline-none focus:border-indigo-500 transition-all shadow-2xl group-focus-within:shadow-indigo-500/10 placeholder:text-slate-600"
            />
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-6 h-6 text-slate-500 group-focus-within:text-indigo-400 transition-colors" />
            <button
              type="submit"
              disabled={state.isSearching || !state.query.trim()}
              className="absolute right-3 top-1/2 -translate-y-1/2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white px-6 py-2.5 rounded-xl font-semibold transition-all flex items-center gap-2"
            >
              {state.isSearching ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Sleuthing...
                </>
              ) : (
                'Find Video'
              )}
            </button>
          </form>
        </section>

        {/* Results Area */}
        <div className="space-y-8">
          {state.error && (
            <div className="bg-red-500/10 border border-red-500/50 rounded-xl p-4 text-red-400 flex items-start gap-3">
              <Info className="w-5 h-5 mt-0.5 flex-shrink-0" />
              <p>{state.error}</p>
            </div>
          )}

          {state.agentResponse && (
            <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-xl animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="flex items-center gap-2 mb-6 text-indigo-400 font-bold uppercase tracking-wider text-xs">
                <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse"></span>
                Agent Findings
              </div>
              
              <div className="prose prose-invert max-w-none mb-8">
                <p className="text-xl leading-relaxed text-slate-200">
                  {state.agentResponse}
                </p>
              </div>

              {state.sources.length > 0 && (
                <div className="pt-8 border-t border-slate-800">
                  <h3 className="text-sm font-semibold text-slate-500 mb-4 flex items-center gap-2">
                    <ExternalLink className="w-4 h-4" /> Verified Sources Found:
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {state.sources.map((source, idx) => source.web && (
                      <a
                        key={idx}
                        href={source.web.uri}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="group flex items-center gap-4 bg-slate-950 p-4 rounded-2xl border border-slate-800 hover:border-indigo-500 hover:bg-slate-900 transition-all overflow-hidden"
                      >
                        <div className="p-3 bg-slate-900 rounded-lg group-hover:bg-indigo-600/20 transition-colors">
                          <Play className="w-5 h-5 text-indigo-400" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-slate-200 truncate group-hover:text-white">
                            {source.web.title}
                          </p>
                          <p className="text-xs text-slate-500 truncate mt-1">
                            {new URL(source.web.uri).hostname}
                          </p>
                        </div>
                        <ExternalLink className="w-4 h-4 text-slate-600 group-hover:text-indigo-400 transition-colors" />
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {!state.isSearching && !state.agentResponse && !state.error && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-8">
              <FeatureCard 
                icon={<Search className="w-6 h-6 text-indigo-400" />}
                title="Fuzzy Search"
                description="Our agent understands fragments like 'puck luck' or 'rickroll' just as well as full titles."
              />
              <FeatureCard 
                icon={<Youtube className="w-6 h-6 text-red-400" />}
                title="ID Recovery"
                description="Paste an 11-character video ID to verify exactly which video it belongs to."
              />
              <FeatureCard 
                icon={<Info className="w-6 h-6 text-emerald-400" />}
                title="Grounding"
                description="Every response is backed by real-time Google Search data to ensure accuracy."
              />
            </div>
          )}
        </div>
      </main>

      <footer className="mt-20 border-t border-slate-900 py-10 text-center text-slate-600 text-sm">
        <p>&copy; 2024 Video finder. Empowered by Gemini Thinking.</p>
        <p className="mt-2 text-slate-500 opacity-60 text-xs tracking-widest font-medium uppercase">
          Copyrighted by SLAY_GOD1
        </p>
      </footer>
    </div>
  );
};

const FeatureCard: React.FC<{ icon: React.ReactNode, title: string, description: string }> = ({ icon, title, description }) => (
  <div className="bg-slate-900/50 border border-slate-800 p-6 rounded-2xl hover:bg-slate-900 transition-colors">
    <div className="mb-4">{icon}</div>
    <h3 className="text-lg font-semibold text-slate-100 mb-2">{title}</h3>
    <p className="text-sm text-slate-400 leading-relaxed">{description}</p>
  </div>
);

export default App;
