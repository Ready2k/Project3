import { Server, Terminal, Info, Globe, Shield, RefreshCw, History, Clock } from 'lucide-react';
import { testProvider, getAvailableModels, listSessions } from '../../api/client';
import type { ProviderConfig, ModelInfo, SessionSummary } from '../../api/client';
import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';

interface SidebarProps {
    onConfigChange: (config: ProviderConfig) => void;
    config: ProviderConfig;
    currentSessionId?: string | null;
    onSessionChange?: (sessionId: string | null) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ onConfigChange, config, currentSessionId, onSessionChange }) => {
    const [loading, setLoading] = useState(false);
    const [fetchingModels, setFetchingModels] = useState(false);
    const [availableModels, setAvailableModels] = useState<ModelInfo[]>([]);
    const [sessions, setSessions] = useState<SessionSummary[]>([]);
    const [loadingSessions, setLoadingSessions] = useState(false);

    useEffect(() => {
        fetchSessions();
    }, [currentSessionId]);

    const fetchSessions = async () => {
        setLoadingSessions(true);
        try {
            const data = await listSessions(5);
            setSessions(data);
        } catch (error) {
            console.error('Failed to fetch sessions', error);
        } finally {
            setLoadingSessions(false);
        }
    };

    const handleFetchModels = async () => {
        setFetchingModels(true);
        try {
            const result = await getAvailableModels(config);
            if (result.ok && result.models.length > 0) {
                setAvailableModels(result.models);
                toast.success(`Found ${result.models.length} models`);
                // If current model is empty, select the first one
                if (!config.model) {
                    onConfigChange({ ...config, model: result.models[0].id });
                }
            } else {
                toast.error(result.message || 'No models found');
            }
        } catch (error) {
            console.error(error);
            toast.error('Failed to fetch models');
        } finally {
            setFetchingModels(false);
        }
    };

    const handleTestConnection = async () => {
        setLoading(true);
        try {
            const result = await testProvider(config);
            if (result.ok) {
                toast.success('Connection successful!');
            } else {
                toast.error(result.message || 'Connection failed');
            }
        } catch {
            toast.error('Connection Error');
        } finally {
            setLoading(false);
        }
    };

    const renderProviderFields = () => {
        switch (config.provider) {
            case 'openai':
                return (
                    <>
                        <div className="flex flex-col gap-2">
                            <label className="text-xs font-bold text-text-secondary tracking-widest">API KEY</label>
                            <input
                                type="password"
                                className="styled-input"
                                value={config.api_key || ''}
                                onChange={(e) => onConfigChange({ ...config, api_key: e.target.value })}
                                placeholder="sk-..."
                            />
                        </div>
                    </>
                );
            case 'claude':
                return (
                    <>
                        <div className="flex flex-col gap-2">
                            <label className="text-xs font-bold text-text-secondary tracking-widest">ANTHROPIC API KEY</label>
                            <input
                                type="password"
                                className="styled-input"
                                value={config.api_key || ''}
                                onChange={(e) => onConfigChange({ ...config, api_key: e.target.value })}
                                placeholder="sk-ant-..."
                            />
                        </div>
                    </>
                );
            case 'bedrock':
                return (
                    <>
                        <div className="flex flex-col gap-2">
                            <label className="text-xs font-bold text-text-secondary tracking-widest">AWS REGION</label>
                            <select
                                className="styled-select"
                                value={config.region || 'us-east-1'}
                                onChange={(e) => onConfigChange({ ...config, region: e.target.value })}
                            >
                                <option value="us-east-1">US East (N. Virginia)</option>
                                <option value="us-west-2">US West (Oregon)</option>
                                <option value="eu-west-1">EU (Ireland)</option>
                                <option value="eu-west-2">EU (London)</option>
                            </select>
                        </div>
                        <div className="flex flex-col gap-2">
                            <label className="text-xs font-bold text-text-secondary tracking-widest">ACCESS KEY ID</label>
                            <input
                                type="password"
                                className="styled-input"
                                value={config.aws_access_key_id || ''}
                                onChange={(e) => onConfigChange({ ...config, aws_access_key_id: e.target.value })}
                                placeholder="AKIA..."
                            />
                        </div>
                        <div className="flex flex-col gap-2">
                            <label className="text-xs font-bold text-text-secondary tracking-widest">SECRET ACCESS KEY</label>
                            <input
                                type="password"
                                className="styled-input"
                                value={config.aws_secret_access_key || ''}
                                onChange={(e) => onConfigChange({ ...config, aws_secret_access_key: e.target.value })}
                                placeholder="Secret Key"
                            />
                        </div>
                        <div className="flex flex-col gap-2">
                            <label className="text-xs font-bold text-text-secondary tracking-widest">SESSION TOKEN (OPTIONAL)</label>
                            <input
                                type="password"
                                className="styled-input"
                                value={config.aws_session_token || ''}
                                onChange={(e) => onConfigChange({ ...config, aws_session_token: e.target.value })}
                                placeholder="Token..."
                            />
                        </div>
                    </>
                );
            case 'internal':
                return (
                    <div className="flex flex-col gap-2">
                        <label className="text-xs font-bold text-text-secondary tracking-widest">ENDPOINT URL</label>
                        <input
                            type="text"
                            className="styled-input"
                            value={config.endpoint_url || ''}
                            onChange={(e) => onConfigChange({ ...config, endpoint_url: e.target.value })}
                            placeholder="http://..."
                        />
                    </div>
                );
            case 'fake':
                return (
                    <div className="p-3 bg-accent-color-10 border border-accent-color-20 rounded-lg">
                        <p className="text-xs text-accent-color font-medium flex items-center gap-2">
                            <Info size={14} />
                            Offline Mode Active. No API keys required.
                        </p>
                    </div>
                );
            default:
                return null;
        }
    };

    return (
        <aside className="w-80 bg-bg-card border-r border-border-color p-6 flex flex-col gap-8 h-screen sticky top-0 overflow-y-auto shrink-0 z-20 shadow-xl">
            <div className="flex items-center gap-3 mb-2 px-1">
                <div className="p-2 bg-gradient-to-br from-accent-color to-purple-600 rounded-lg shadow-lg">
                    <Server className="text-white" size={20} />
                </div>
                <div>
                    <h2 className="text-lg font-black tracking-tight text-text-primary">Configuration</h2>
                    <p className="text-[10px] uppercase font-bold text-text-secondary tracking-wider">System Settings</p>
                </div>
            </div>

            <div className="flex flex-col gap-6">
                <div className="flex flex-col gap-2">
                    <label className="text-xs font-bold text-text-secondary tracking-widest flex items-center gap-2">
                        <Globe size={12} /> LLM PROVIDER
                    </label>
                    <select
                        className="styled-select"
                        value={config.provider}
                        onChange={(e) => onConfigChange({ ...config, provider: e.target.value, model: e.target.value === 'fake' ? 'fake-model' : '' })}
                    >
                        <option value="fake">Fake (Offline Mode)</option>
                        <option value="openai">OpenAI</option>
                        <option value="claude">Anthropic Claude</option>
                        <option value="bedrock">AWS Bedrock</option>
                        <option value="internal">Internal Endpoint</option>
                    </select>
                </div>

                <div className="flex flex-col gap-2">
                    <div className="flex items-center justify-between">
                        <label className="text-xs font-bold text-text-secondary tracking-widest flex items-center gap-2">
                            <Terminal size={12} /> MODEL
                        </label>
                        {config.provider !== 'fake' && (
                            <button
                                onClick={handleFetchModels}
                                disabled={fetchingModels}
                                className={`
                                    p-1 rounded hover:bg-white/10 text-accent-color transition-colors
                                    ${fetchingModels ? 'animate-spin' : ''}
                                `}
                                title="Fetch available models"
                            >
                                <RefreshCw size={14} />
                            </button>
                        )}
                    </div>
                    {availableModels.length > 0 ? (
                        <div className="flex flex-col gap-2">
                            <select
                                className="styled-select"
                                value={config.model}
                                onChange={(e) => {
                                    if (e.target.value === '__custom__') {
                                        setAvailableModels([]); // Reset to input mode
                                        onConfigChange({ ...config, model: '' });
                                    } else {
                                        onConfigChange({ ...config, model: e.target.value });
                                    }
                                }}
                            >
                                <option value="" disabled>Select a model...</option>
                                {availableModels.map(model => (
                                    <option key={model.id} value={model.id}>
                                        {model.name || model.id} {model.description ? `(${model.id})` : ''}
                                    </option>
                                ))}
                                <option value="__custom__" className="font-bold border-t border-gray-600">
                                    + Enter custom model ID...
                                </option>
                            </select>
                        </div>
                    ) : (
                        <input
                            type="text"
                            className="styled-input"
                            value={config.model}
                            onChange={(e) => onConfigChange({ ...config, model: e.target.value })}
                            placeholder={config.provider === 'fake' ? 'fake-model' : 'e.g. gpt-4o'}
                        />
                    )}
                </div>

                {renderProviderFields()}

                <Button
                    onClick={handleTestConnection}
                    loading={loading}
                    className="w-full py-3 mt-2 shadow-lg hover:shadow-accent-glow"
                >
                    {!loading && <Shield size={16} />}
                    Test Connection
                </Button>
            </div>

            <div className="mt-8 mb-6 overflow-hidden">
                <div className="flex items-center gap-2 text-text-primary text-xs font-bold mb-4 uppercase tracking-widest px-1">
                    <History size={14} className="text-accent-color" />
                    Recent Sessions
                </div>
                <div className="flex flex-col gap-2">
                    {loadingSessions ? (
                        <div className="flex justify-center py-4">
                            <RefreshCw size={16} className="animate-spin text-text-secondary opacity-20" />
                        </div>
                    ) : sessions.length === 0 ? (
                        <div className="text-[10px] text-text-secondary text-center py-4 bg-bg-color rounded-xl border border-dashed border-border-color">
                            No recent sessions found
                        </div>
                    ) : (
                        sessions.map((s) => (
                            <button
                                key={s.session_id}
                                onClick={() => onSessionChange?.(s.session_id)}
                                className={`
                                    flex items-center gap-3 p-3 rounded-xl transition-all text-left group
                                    ${currentSessionId === s.session_id
                                        ? 'bg-accent-color-10 border border-accent-color-30'
                                        : 'bg-bg-card border border-border-color hover:border-accent-color-50 hover:bg-bg-hover'}
                                `}
                            >
                                <div className={`
                                    p-2 rounded-lg transition-colors
                                    ${currentSessionId === s.session_id ? 'bg-accent-color text-white' : 'bg-bg-color text-text-secondary group-hover:text-accent-color'}
                                `}>
                                    <Clock size={12} />
                                </div>
                                <div className="flex flex-col min-w-0">
                                    <span className="text-[10px] font-mono font-bold truncate">
                                        {s.session_id.split('-')[0]}
                                    </span>
                                    <span className="text-[9px] text-text-secondary group-hover:text-text-primary truncate">
                                        {new Date(s.created_at).toLocaleDateString()}
                                    </span>
                                </div>
                            </button>
                        ))
                    )}
                </div>
            </div>

            <div className="mt-auto border-t border-border-color pt-6 flex flex-col gap-4">
                <div className="p-4 bg-bg-color rounded-xl border border-border-color shadow-inner">
                    <div className="flex items-center gap-2 text-text-primary text-xs font-bold mb-1">
                        <Info size={14} className="text-accent-color" />
                        AAA v3.2.0 (React)
                    </div>
                    <p className="text-[10px] text-text-secondary leading-relaxed">
                        Autonomous agentic AI assessment engine.
                    </p>
                </div>
            </div>
        </aside>
    );
};

// Internal Button component
const Button: React.FC<{
    children: React.ReactNode,
    onClick?: () => void,
    loading?: boolean,
    className?: string
}> = ({ children, onClick, loading, className = '' }) => {
    return (
        <button
            onClick={onClick}
            disabled={loading}
            className={`
                relative overflow-hidden
                bg-accent-color hover:bg-accent-color-hover 
                text-white font-bold 
                rounded-xl transition-all active:scale-95 
                flex items-center justify-center gap-2 
                disabled:opacity-50 disabled:cursor-not-allowed
                text-sm tracking-wide
                ${className}
            `}
        >
            {loading && <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
            {children}
        </button>
    );
};

export default Sidebar;
