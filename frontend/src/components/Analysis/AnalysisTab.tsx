import React, { useState, useEffect, useCallback } from 'react';
import { Card, Button } from '../UI/Base';
import {
    FileSearch,
    MessageSquare,
    CheckCircle2,
    Loader2,
    Play,
    RefreshCw,
    Library,
    Box,
    Send,
    Shield,
    Download,
    FileText
} from 'lucide-react';
import apiClient, { ingestRequirements, getSessionStatus, getRecommendations, exportSession } from '../../api/client';
import type { ProviderConfig, RecommendResponse } from '../../api/client';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';

import IngetSourceSelector from './IngetSourceSelector';
import type { IngetSource } from './IngetSourceSelector';
import FileUploader from './FileUploader';
import JiraIngestor from './JiraIngestor';

interface AnalysisTabProps {
    config: ProviderConfig;
    sessionId: string | null;
    setSessionId: (id: string | null) => void;
}

type AnalysisPhase = 'input' | 'processing' | 'qa' | 'results';

interface Question {
    id: string;
    text: string;
    type: 'choice' | 'text';
    choices?: { label: string; value: string }[];
}

const AnalysisTab: React.FC<AnalysisTabProps> = ({ config, sessionId, setSessionId }) => {
    const [phase, setPhase] = useState<AnalysisPhase>('input');
    const [requirements, setRequirements] = useState('');
    const [loading, setLoading] = useState(false);
    const [progress, setProgress] = useState(0);
    const [recommendations, setRecommendations] = useState<RecommendResponse | null>(null);

    // Ingestion Source State
    const [source, setSource] = useState<IngetSource>('text');
    const [filename, setFilename] = useState<string | null>(null);
    const [ticketKey, setTicketKey] = useState<string | null>(null);

    // Q&A State
    const [questions, setQuestions] = useState<Question[]>([]);
    const [answers, setAnswers] = useState<Record<string, string>>({});
    const [submittingQA, setSubmittingQA] = useState(false);

    const fetchResults = useCallback(async () => {
        if (!sessionId) return;
        try {
            const data = await getRecommendations(sessionId);
            setRecommendations(data);
            setPhase('results');
        } catch {
            toast.error('Failed to fetch recommendations');
        }
    }, [sessionId]);

    const fetchQuestions = useCallback(async () => {
        if (!sessionId) return;
        try {
            const response = await apiClient.get(`/qa/${sessionId}/questions`);
            if (response.data.questions && response.data.questions.length > 0) {
                setQuestions(response.data.questions);
            } else if (response.data.requires_user_decision) {
                toast.error(response.data.automation_assessment.warning_message);
            }
        } catch (error) {
            console.error('Fetch questions error:', error);
        }
    }, [sessionId]);

    const pollStatus = useCallback(async () => {
        if (!sessionId) return;
        try {
            const data = await getSessionStatus(sessionId);
            setProgress(data.progress);

            if (data.phase === 'QNA' || data.phase === 'qa') {
                setPhase('qa');
                fetchQuestions();
            } else if (data.progress === 100 || data.phase === 'DONE') {
                fetchResults();
            } else {
                setPhase('processing');
                // Continue polling if still processing
                setTimeout(pollStatus, 3000);
            }
        } catch (error) {
            console.error('Status poll error:', error);
        }
    }, [sessionId, fetchQuestions, fetchResults]);

    useEffect(() => {
        if (sessionId) {
            pollStatus();
        }
    }, [sessionId, pollStatus]);

    const submitAnswers = async () => {
        if (!sessionId) return;
        setSubmittingQA(true);
        try {
            const response = await apiClient.post(`/qa/${sessionId}`, { answers });
            if (response.data.complete) {
                toast.success('Q&A Complete! Processing recommendations...');
                setPhase('processing');
                pollStatus();
            } else {
                setQuestions(response.data.next_questions);
                setAnswers({}); // Clear for next round
                toast.success('Answers processed. More questions follow.');
            }
        } catch {
            toast.error('Failed to submit answers');
        } finally {
            setSubmittingQA(false);
        }
    };

    const handleExport = async (format: string) => {
        if (!sessionId) return;
        try {
            const result = await exportSession(sessionId, format);
            if (result && result.download_url) {
                window.open(`http://localhost:8000${result.download_url}`, '_blank');
                toast.success(`Exporting ${format.toUpperCase()} report...`);
            } else {
                toast.error(`Export failed`);
            }
        } catch (error) {
            toast.error('Failed to export report');
        }
    };

    const handleStartAnalysis = async () => {
        if (source === 'text' && !requirements.trim()) {
            toast.error('Please enter requirements');
            return;
        }
        if (source === 'file' && !requirements) {
            toast.error('Please upload a file');
            return;
        }
        if (source === 'jira' && !requirements) {
            toast.error('Please fetch a Jira ticket');
            return;
        }

        setLoading(true);
        try {
            // Clean provider config
            const cleanConfig = JSON.parse(JSON.stringify(config));
            Object.keys(cleanConfig).forEach(key => {
                if (cleanConfig[key] === '') {
                    cleanConfig[key] = null;
                }
            });

            if (cleanConfig.provider === 'fake') {
                cleanConfig.api_key = null;
            }

            const payload: any = {};
            if (source === 'text') {
                payload.text = requirements;
            } else if (source === 'file') {
                payload.content = requirements;
                payload.filename = filename;
            } else if (source === 'jira') {
                payload.content = requirements;
                payload.ticket_key = ticketKey;
            }

            const { session_id } = await ingestRequirements({
                source: source,
                payload: payload,
                provider_config: cleanConfig,
            });
            setSessionId(session_id);
            setPhase('processing');
            toast.success('Analysis session created!');
        } catch (err: any) {
            console.error("Analysis failed:", err);
            const errorMessage = err.response?.data?.detail
                || err.message
                || 'Failed to start analysis';
            toast.error(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    const handleReset = () => {
        setSessionId(null);
        setPhase('input');
        setRequirements('');
        setRecommendations(null);
        setProgress(0);
        setQuestions([]);
        setAnswers({});
    };

    return (
        <div className="flex flex-col gap-8">
            <header className="flex justify-between items-start">
                <motion.div initial={{ x: -20, opacity: 0 }} animate={{ x: 0, opacity: 1 }}>
                    <h1 className="text-4xl font-black bg-gradient-to-r from-text-primary to-accent-color bg-clip-text text-transparent">
                        Agentic Analysis
                    </h1>
                    <p className="text-text-secondary mt-2">Level 5 Autonomy Assessment Engine</p>
                </motion.div>
                {sessionId && (
                    <Button variant="secondary" onClick={handleReset} className="h-10 group">
                        <RefreshCw size={16} className="group-hover:rotate-180 transition-transform duration-500" />
                        New Session
                    </Button>
                )}
            </header>

            {/* Modern Stepper */}
            <div className="flex items-center gap-2 bg-bg-card p-2 rounded-2xl border border-border-color shadow-xl">
                {[
                    { label: 'Ingest', p: 'input', icon: <FileSearch size={14} /> },
                    { label: 'Clarify', p: 'qa', icon: <MessageSquare size={14} /> },
                    { label: 'Reason', p: 'processing', icon: <Loader2 size={14} /> },
                    { label: 'Deploy', p: 'results', icon: <CheckCircle2 size={14} /> },
                ].map((step, i) => {
                    const isActive = phase === step.p;
                    const phases = ['input', 'qa', 'processing', 'results'];
                    const isDone = phases.indexOf(phase) > phases.indexOf(step.p as AnalysisPhase);

                    return (
                        <React.Fragment key={i}>
                            <div className={`flex items-center gap-3 px-6 py-3 rounded-xl transition-all duration-300 ${isActive ? 'bg-accent-color text-white shadow-lg shadow-accent-glow scale-105' : isDone ? 'text-success-color bg-success-color-5' : 'text-text-secondary'
                                }`}>
                                <div className={`w-6 h-6 rounded-full flex items-center justify-center border ${isActive ? 'border-white' : isDone ? 'border-success-color' : 'border-border-color'}`}>
                                    {isDone ? <CheckCircle2 size={12} /> : i + 1}
                                </div>
                                <span className="text-sm font-bold uppercase tracking-widest">{step.label}</span>
                            </div>
                            {i < 3 && <div className="h-px flex-1 bg-border-color mx-2 opacity-50" />}
                        </React.Fragment>
                    );
                })}
            </div>

            <AnimatePresence mode="wait">
                <motion.div
                    key={phase}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.4 }}
                >
                    {phase === 'input' && (
                        <Card className="p-8 border-none ring-1 shadow-2xl">
                            <div className="flex items-center justify-between mb-8">
                                <div className="flex items-center gap-3">
                                    <div className="p-3 rounded-xl bg-accent-color-10 text-accent-color">
                                        <FileSearch size={24} />
                                    </div>
                                    <div>
                                        <h2 className="text-xl font-bold">Requirement Ingestion</h2>
                                        <p className="text-sm text-text-secondary">Provide the context of your automation goal.</p>
                                    </div>
                                </div>
                                <IngetSourceSelector
                                    activeSource={source}
                                    onSourceChange={(newSource) => {
                                        setSource(newSource);
                                        setRequirements('');
                                        setFilename(null);
                                        setTicketKey(null);
                                    }}
                                />
                            </div>

                            {source === 'text' && (
                                <textarea
                                    className="w-full h-80 bg-input-bg border-2 border-border-color rounded-2xl p-8 text-text-primary focus:border-accent-color outline-none transition-all placeholder:text-text-secondary/30 text-xl font-light leading-relaxed resize-none shadow-inner"
                                    placeholder="e.g., I want to build a multi-agent system that autonomously monitors our AWS spend across 5 accounts..."
                                    value={requirements}
                                    onChange={(e) => setRequirements(e.target.value)}
                                ></textarea>
                            )}

                            {source === 'file' && (
                                <FileUploader
                                    onFileLoaded={(content, name) => {
                                        setRequirements(content);
                                        setFilename(name);
                                    }}
                                    currentFilename={filename}
                                />
                            )}

                            {source === 'jira' && (
                                <JiraIngestor
                                    onTicketFetched={(content, key) => {
                                        setRequirements(content);
                                        setTicketKey(key);
                                    }}
                                    currentTicketKey={ticketKey}
                                />
                            )}

                            <div className="flex justify-between items-center mt-8">
                                <div className="hidden sm:flex gap-6">
                                    <div className="flex items-center gap-2 text-text-secondary">
                                        <Shield size={16} className="text-success-color" />
                                        <span className="text-xs font-mono">SOC2 Compliant</span>
                                    </div>
                                    <div className="flex items-center gap-2 text-text-secondary">
                                        <Library size={16} className="text-accent-color" />
                                        <span className="text-xs font-mono">APAT-Enabled</span>
                                    </div>
                                </div>
                                <Button onClick={handleStartAnalysis} loading={loading} className="px-12 py-5 rounded-2xl text-lg hover:scale-105 shadow-2xl">
                                    Analyze Autonomy Potential
                                    <Play size={20} className="fill-current" />
                                </Button>
                            </div>
                        </Card>
                    )}

                    {phase === 'processing' && (
                        <div className="flex flex-col items-center justify-center py-32 text-center gap-8">
                            <div className="relative">
                                <motion.div
                                    animate={{ rotate: 360 }}
                                    transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
                                    className="w-48 h-48 border-[6px] border-border-color border-t-accent-color rounded-full shadow-2xl"
                                />
                                <div className="absolute inset-0 flex items-center justify-center">
                                    <span className="text-4xl font-black">{progress}%</span>
                                </div>
                            </div>
                            <div className="space-y-2">
                                <h2 className="text-3xl font-bold">Reasoning Engine Active</h2>
                                <p className="text-text-secondary text-lg max-w-lg mx-auto">
                                    Matching requirements against <strong>Agentic Patterns</strong>...
                                </p>
                            </div>
                        </div>
                    )}

                    {phase === 'qa' && (
                        <Card className="p-8 border-none ring-1">
                            <div className="flex items-center gap-3 mb-8">
                                <div className="p-3 rounded-xl bg-accent-color-10 text-accent-color">
                                    <MessageSquare size={24} />
                                </div>
                                <h2 className="text-xl font-bold">Clarifying Capabilities</h2>
                            </div>

                            <div className="space-y-8">
                                {questions.map((q, i) => (
                                    <motion.div
                                        initial={{ x: -10, opacity: 0 }}
                                        animate={{ x: 0, opacity: 1 }}
                                        transition={{ delay: i * 0.1 }}
                                        key={q.id || i}
                                        className="p-6 rounded-2xl bg-bg-color border border-border-color"
                                    >
                                        <label className="block text-lg font-bold mb-4">{q.text}</label>
                                        {q.type === 'choice' && q.choices ? (
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                                {q.choices.map((choice) => (
                                                    <button
                                                        key={choice.value}
                                                        onClick={() => setAnswers({ ...answers, [q.id]: choice.value })}
                                                        className={`p-4 rounded-xl border-2 text-left transition-all font-medium ${answers[q.id] === choice.value
                                                            ? 'border-accent-color bg-accent-color-5'
                                                            : 'border-border-color hover:border-text-secondary/40'
                                                            }`}
                                                    >
                                                        {choice.label}
                                                    </button>
                                                ))}
                                            </div>
                                        ) : (
                                            <textarea
                                                className="w-full bg-input-bg border-2 border-border-color rounded-xl p-4 focus:border-accent-color outline-none"
                                                rows={3}
                                                placeholder="Provide detail..."
                                                onChange={(e) => setAnswers({ ...answers, [q.id]: e.target.value })}
                                            />
                                        )}
                                    </motion.div>
                                ))}
                            </div>

                            <div className="mt-10 flex justify-end">
                                <Button
                                    onClick={submitAnswers}
                                    loading={submittingQA}
                                    className="px-10 py-4"
                                    disabled={Object.keys(answers).length < questions.length / 2}
                                >
                                    <Send size={18} />
                                    Submit Clarifications
                                </Button>
                            </div>
                        </Card>
                    )}

                    {phase === 'results' && recommendations && (
                        <div className="flex flex-col gap-8">
                            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                                <Card className="lg:col-span-2 border-l-4 border-success-color shadow-xl">
                                    <div className="flex items-center gap-2 mb-4 text-success-color font-bold uppercase tracking-widest text-sm">
                                        <CheckCircle2 size={16} />
                                        Final Assessment Result
                                    </div>
                                    <div className="flex justify-between items-start mb-6">
                                        <h2 className="text-4xl font-black">{recommendations.feasibility}</h2>
                                        <div className="flex gap-2">
                                            <button
                                                onClick={() => handleExport('report')}
                                                className="p-3 bg-accent-color-10 text-accent-color rounded-xl hover:bg-accent-color hover:text-white transition-all shadow-sm"
                                                title="Download PDF Report"
                                            >
                                                <Download size={18} />
                                            </button>
                                            <button
                                                onClick={() => handleExport('markdown')}
                                                className="p-3 bg-bg-hover text-text-secondary rounded-xl hover:text-text-primary transition-all border border-border-color"
                                                title="Download Markdown"
                                            >
                                                <FileText size={18} />
                                            </button>
                                        </div>
                                    </div>
                                    <p className="text-xl text-text-secondary leading-relaxed font-light italic">
                                        "{recommendations.reasoning}"
                                    </p>
                                </Card>

                                <div className="flex flex-col gap-6">
                                    <div className="glass-card flex flex-col items-center justify-center text-center py-10 shadow-xl border-none">
                                        <span className="text-xs font-bold text-text-secondary uppercase mb-2">Confidence Score</span>
                                        <span className="text-5xl font-black text-accent-color">
                                            {Math.round((recommendations.confidence || 0.85) * 100)}%
                                        </span>
                                    </div>
                                    <div className="glass-card flex flex-col items-center justify-center text-center py-10 shadow-xl border-none">
                                        <span className="text-xs font-bold text-text-secondary uppercase mb-2">System Autonomy</span>
                                        <span className="text-5xl font-black text-success-color">
                                            {Math.round((recommendations.autonomy_score || 0.92) * 100)}%
                                        </span>
                                    </div>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                                <Card className="shadow-xl">
                                    <div className="flex items-center gap-2 mb-6 text-accent-color">
                                        <Library size={20} />
                                        <h3 className="text-xl font-bold">Pattern Matches</h3>
                                    </div>
                                    <div className="space-y-4">
                                        {recommendations.recommendations.map((rec, i) => (
                                            <div key={i} className="p-6 rounded-2xl bg-bg-color border border-border-color">
                                                <div className="flex justify-between items-start mb-2">
                                                    <h3 className="font-bold text-lg text-accent-color">{rec.pattern_id}</h3>
                                                </div>
                                                <p className="text-sm text-text-secondary line-clamp-2">{rec.reasoning}</p>
                                            </div>
                                        ))}
                                    </div>
                                </Card>

                                <Card className="shadow-xl">
                                    <div className="flex items-center gap-2 mb-6 text-warning-color">
                                        <Box size={20} />
                                        <h3 className="text-xl font-bold">Tech Stack</h3>
                                    </div>
                                    <div className="flex flex-wrap gap-3">
                                        {recommendations.tech_stack.map((tech, i) => (
                                            <span key={i} className="px-5 py-2 bg-text-primary/5 border border-border-color rounded-xl text-sm font-medium">
                                                {tech}
                                            </span>
                                        ))}
                                    </div>
                                </Card>
                            </div>
                        </div>
                    )}
                </motion.div>
            </AnimatePresence>
        </div>
    );
};

export default AnalysisTab;
