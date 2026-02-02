import React, { useState, useEffect } from 'react';
import { Card } from '../UI/Base';
import { Search, Filter, Zap, Cpu, RefreshCw, X, Check, ArrowRight, BarChart3, Database, AlertTriangle } from 'lucide-react';
import apiClient from '../../api/client';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';

interface Pattern {
    pattern_id: string;
    name: string;
    description: string;
    feasibility: string;
    confidence_score: number;
    complexity: string;
    autonomy_level: number;
    domain?: string;
    tech_stack?: Record<string, string[]> | string[];
    _capabilities?: {
        has_agentic_features?: boolean;
        has_detailed_tech_stack?: boolean;
        has_implementation_guidance?: boolean;
    };
    use_cases?: string[];
    decision_scope?: {
        autonomous_decisions?: string[];
        escalation_triggers?: string[];
    };
    llm_insights?: string[];
    llm_challenges?: string[];
}

const PatternLibraryTab: React.FC = () => {
    const [patterns, setPatterns] = useState<Pattern[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [selectedPattern, setSelectedPattern] = useState<Pattern | null>(null);

    const fetchPatterns = async () => {
        setLoading(true);
        try {
            const response = await apiClient.get('/patterns');
            setPatterns(response.data.patterns || []);
        } catch {
            toast.error('Failed to load patterns');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchPatterns();
    }, []);

    const filteredPatterns = patterns.filter(p =>
        p.name?.toLowerCase().includes(search.toLowerCase()) ||
        p.pattern_id?.toLowerCase().includes(search.toLowerCase()) ||
        p.description?.toLowerCase().includes(search.toLowerCase())
    );

    const getFeasibilityColor = (f: string) => {
        const text = f?.toLowerCase() || '';
        if (text.includes('fully')) return 'text-success-color border-success-color/30 bg-success-color/10';
        if (text.includes('partially')) return 'text-warning-color border-warning-color/30 bg-warning-color/10';
        if (text.includes('autonomous')) return 'text-accent-color border-accent-color/30 bg-accent-color/10';
        return 'text-text-secondary border-border-color bg-bg-color';
    };

    const getComplexityColor = (c: string) => {
        const text = c?.toLowerCase() || '';
        if (text === 'high' || text.includes('hard')) return 'text-error-color';
        if (text === 'medium' || text.includes('med')) return 'text-warning-color';
        return 'text-success-color';
    };

    return (
        <div className="flex flex-col gap-8 h-full relative">
            <header className="flex justify-between items-start">
                <div>
                    <h1 className="text-4xl font-black bg-gradient-to-r from-text-primary to-accent-color bg-clip-text text-transparent">
                        Pattern Library
                    </h1>
                    <p className="text-text-secondary mt-2 text-lg">Enterprise-grade architecture patterns with agentic capabilities.</p>
                </div>
                <button onClick={fetchPatterns} className="p-3 rounded-2xl bg-bg-card border border-border-color text-text-secondary hover:text-accent-color transition-all">
                    <RefreshCw size={20} className={loading ? 'animate-spin' : ''} />
                </button>
            </header>

            <div className="flex gap-4 max-w-3xl">
                <div className="relative flex-1">
                    <Search size={20} className="absolute left-5 top-4 text-text-secondary pointer-events-none" />
                    <input
                        type="text"
                        className="w-full bg-bg-card border border-border-color rounded-2xl py-4 pl-14 pr-6 text-text-primary focus:border-accent-color shadow-lg transition-all text-lg"
                        placeholder="Search by ID, name, or capability..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>
                <button className="p-4 bg-bg-card border border-border-color rounded-2xl text-text-secondary hover:text-text-primary transition-all flex items-center gap-2">
                    <Filter size={20} />
                    <span className="font-bold text-sm hidden md:inline">Filters</span>
                </button>
            </div>

            {loading ? (
                <div className="flex flex-col items-center justify-center py-32 gap-6">
                    <div className="w-16 h-16 border-4 border-accent-color/20 border-t-accent-color rounded-full animate-spin" />
                    <p className="text-text-secondary text-xl font-medium">Extracting patterns from vector store...</p>
                </div>
            ) : filteredPatterns.length === 0 ? (
                <div className="text-center py-20 bg-bg-card border border-border-color rounded-3xl">
                    <p className="text-text-secondary text-lg">No patterns found matching your search.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6 pb-20">
                    {filteredPatterns.map((pattern, i) => (
                        <motion.div
                            key={i}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: i * 0.05 }}
                        >
                            <Card
                                className="flex flex-col gap-6 p-6 border-none ring-1 ring-border-color hover:shadow-2xl hover:scale-[1.02] transition-all cursor-pointer group h-full bg-gradient-to-b from-bg-card to-bg-card/50"
                                onClick={() => setSelectedPattern(pattern)}
                            >
                                <div className="flex justify-between items-start">
                                    <div className="flex flex-col gap-2">
                                        <span className="font-mono text-[10px] text-accent-color font-bold tracking-widest px-2 py-1 bg-accent-color-10 rounded-lg border border-accent-color/20 w-fit">
                                            {pattern.pattern_id}
                                        </span>
                                        <h3 className="text-xl font-bold group-hover:text-accent-color transition-colors leading-tight">{pattern.name}</h3>
                                    </div>
                                </div>

                                <p className="text-text-secondary text-sm leading-relaxed line-clamp-3">
                                    {pattern.description}
                                </p>

                                <div className="flex flex-wrap gap-2 mt-auto">
                                    {pattern._capabilities?.has_agentic_features && (
                                        <span className="px-2 py-1 rounded bg-purple-500/10 text-purple-400 border border-purple-500/20 text-[10px] font-bold uppercase flex items-center gap-1">
                                            <Cpu size={10} /> Agentic
                                        </span>
                                    )}
                                    {pattern._capabilities?.has_detailed_tech_stack && (
                                        <span className="px-2 py-1 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20 text-[10px] font-bold uppercase flex items-center gap-1">
                                            <Database size={10} /> Tech Stack
                                        </span>
                                    )}
                                </div>

                                <div className="flex items-center justify-between pt-6 border-t border-border-color">
                                    <span className={`px-2 py-1 rounded text-[10px] font-bold border ${getFeasibilityColor(pattern.feasibility)}`}>
                                        {pattern.feasibility?.toUpperCase()}
                                    </span>
                                    <div className="flex items-center gap-2 text-xs font-bold text-text-secondary">
                                        <span className={getComplexityColor(pattern.complexity)}>{pattern.complexity} Complexity</span>
                                    </div>
                                </div>
                            </Card>
                        </motion.div>
                    ))}
                </div>
            )}

            {/* Detail Modal */}
            <AnimatePresence>
                {selectedPattern && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                            onClick={() => setSelectedPattern(null)}
                        />
                        <motion.div
                            initial={{ scale: 0.95, opacity: 0, y: 20 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.95, opacity: 0, y: 20 }}
                            className="relative bg-bg-card border border-border-color rounded-3xl w-full max-w-4xl max-h-[90vh] overflow-y-auto shadow-2xl flex flex-col"
                        >
                            {/* Modal Header */}
                            <div className="sticky top-0 bg-bg-card/90 backdrop-blur-md border-b border-border-color p-6 z-10 flex justify-between items-start">
                                <div>
                                    <div className="flex items-center gap-3 mb-2">
                                        <span className="font-mono text-xs text-accent-color font-bold tracking-widest px-2 py-1 bg-accent-color-10 rounded-lg border border-accent-color/20">
                                            {selectedPattern.pattern_id}
                                        </span>
                                        <span className={`px-2 py-1 rounded text-[10px] font-bold border ${getFeasibilityColor(selectedPattern.feasibility)}`}>
                                            {selectedPattern.feasibility?.toUpperCase()}
                                        </span>
                                    </div>
                                    <h2 className="text-3xl font-black text-text-primary">{selectedPattern.name}</h2>
                                </div>
                                <button
                                    onClick={() => setSelectedPattern(null)}
                                    className="p-2 rounded-xl hover:bg-bg-color text-text-secondary hover:text-text-primary transition-all"
                                >
                                    <X size={24} />
                                </button>
                            </div>

                            {/* Modal Content */}
                            <div className="p-8 space-y-8">
                                <div>
                                    <h3 className="text-sm font-bold text-text-secondary uppercase tracking-widest mb-3 flex items-center gap-2">
                                        <InfoIcon /> Description
                                    </h3>
                                    <p className="text-lg text-text-primary leading-relaxed border-l-4 border-accent-color pl-4">
                                        {selectedPattern.description}
                                    </p>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                    <div className="space-y-6">
                                        <div>
                                            <h3 className="text-sm font-bold text-text-secondary uppercase tracking-widest mb-3 flex items-center gap-2">
                                                <BarChart3 size={16} /> Metrics
                                            </h3>
                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="p-4 bg-bg-color rounded-xl border border-border-color">
                                                    <label className="text-xs text-text-secondary font-bold">Autonomy Level</label>
                                                    <div className="flex items-end gap-2 mt-1">
                                                        <span className="text-2xl font-black text-accent-color">
                                                            {(selectedPattern.autonomy_level * 100).toFixed(0)}%
                                                        </span>
                                                    </div>
                                                    <div className="h-1.5 w-full bg-bg-card rounded-full mt-2 overflow-hidden">
                                                        <div className="h-full bg-accent-color" style={{ width: `${selectedPattern.autonomy_level * 100}%` }} />
                                                    </div>
                                                </div>
                                                <div className="p-4 bg-bg-color rounded-xl border border-border-color">
                                                    <label className="text-xs text-text-secondary font-bold">Confidence Score</label>
                                                    <div className="flex items-end gap-2 mt-1">
                                                        <span className="text-2xl font-black text-success-color">
                                                            {(selectedPattern.confidence_score * 100).toFixed(0)}%
                                                        </span>
                                                    </div>
                                                    <div className="h-1.5 w-full bg-bg-card rounded-full mt-2 overflow-hidden">
                                                        <div className="h-full bg-success-color" style={{ width: `${selectedPattern.confidence_score * 100}%` }} />
                                                    </div>
                                                </div>
                                            </div>
                                        </div>

                                        {(selectedPattern.decision_scope?.autonomous_decisions || selectedPattern.use_cases) && (
                                            <div>
                                                <h3 className="text-sm font-bold text-text-secondary uppercase tracking-widest mb-3 flex items-center gap-2">
                                                    <Zap size={16} /> Autonomous Scope
                                                </h3>
                                                <ul className="space-y-2">
                                                    {selectedPattern.decision_scope?.autonomous_decisions?.map((decision, i) => (
                                                        <li key={i} className="flex items-start gap-2 text-sm text-text-primary">
                                                            <Check size={14} className="mt-1 text-accent-color shrink-0" />
                                                            <span className="capitalize">{decision.replace(/_/g, ' ')}</span>
                                                        </li>
                                                    )) || selectedPattern.use_cases?.map((uc, i) => (
                                                        <li key={i} className="flex items-start gap-2 text-sm text-text-primary">
                                                            <ArrowRight size={14} className="mt-1 text-accent-color shrink-0" />
                                                            {uc}
                                                        </li>
                                                    ))}
                                                </ul>
                                            </div>
                                        )}

                                        {selectedPattern.llm_insights && (
                                            <div>
                                                <h3 className="text-sm font-bold text-text-secondary uppercase tracking-widest mb-3 flex items-center gap-2">
                                                    <Cpu size={16} /> AI Insights
                                                </h3>
                                                <div className="bg-accent-color/5 rounded-xl p-4 border border-accent-color/10 space-y-2">
                                                    {selectedPattern.llm_insights.map((insight, i) => (
                                                        <p key={i} className="text-sm text-text-primary italic flex gap-2">
                                                            <span className="text-accent-color opacity-50">"</span>
                                                            {insight}
                                                        </p>
                                                    ))}
                                                </div>
                                            </div>
                                        )}

                                        {selectedPattern.llm_challenges && (
                                            <div>
                                                <h3 className="text-sm font-bold text-text-secondary uppercase tracking-widest mb-3 flex items-center gap-2">
                                                    <AlertTriangle size={16} /> AI Challenges
                                                </h3>
                                                <div className="bg-error-color/5 rounded-xl p-4 border border-error-color/10 space-y-2">
                                                    {selectedPattern.llm_challenges.map((challenge, i) => (
                                                        <p key={i} className="text-sm text-text-primary italic flex gap-2">
                                                            <span className="text-error-color opacity-50">"</span>
                                                            {challenge}
                                                        </p>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    <div>
                                        <h3 className="text-sm font-bold text-text-secondary uppercase tracking-widest mb-3 flex items-center gap-2">
                                            <Database size={16} /> Technology Stack
                                        </h3>
                                        <div className="bg-bg-color rounded-2xl border border-border-color p-1">
                                            {selectedPattern.tech_stack ? (
                                                Array.isArray(selectedPattern.tech_stack) ? (
                                                    <ul className="p-4 space-y-2">
                                                        {selectedPattern.tech_stack.map((t, i) => (
                                                            <li key={i} className="text-sm text-text-primary border-b border-border-color/50 pb-2 last:border-0">{t}</li>
                                                        ))}
                                                    </ul>
                                                ) : (
                                                    <div className="space-y-1">
                                                        {Object.entries(selectedPattern.tech_stack).map(([cat, techs], i) => (
                                                            <div key={i} className="p-3 hover:bg-bg-card rounded-xl transition-colors">
                                                                <h4 className="text-xs font-bold text-accent-color uppercase mb-2">{cat.replace(/_/g, ' ')}</h4>
                                                                <div className="flex flex-wrap gap-2">
                                                                    {techs.map((t, j) => (
                                                                        <span key={j} className="text-xs px-2 py-1 bg-bg-card rounded border border-border-color text-text-primary">
                                                                            {t}
                                                                        </span>
                                                                    ))}
                                                                </div>
                                                            </div>
                                                        ))}
                                                    </div>
                                                )
                                            ) : (
                                                <div className="p-8 text-center text-text-secondary text-sm">No technology detailed specified.</div>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="sticky bottom-0 bg-bg-card/90 backdrop-blur border-t border-border-color p-4 flex justify-end gap-3 z-10">
                                <button className="px-6 py-3 rounded-xl font-bold bg-bg-color border border-border-color text-text-secondary hover:text-text-primary hover:bg-bg-card transition-all">
                                    Export
                                </button>
                                <button className="px-6 py-3 rounded-xl font-bold bg-accent-color text-white hover:bg-accent-color-hover transition-all shadow-lg hover:shadow-accent-glow">
                                    Use This Pattern
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

const InfoIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10" /><path d="M12 16v-4" /><path d="M12 8h.01" /></svg>
);

export default PatternLibraryTab;
