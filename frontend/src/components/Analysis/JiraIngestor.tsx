import React, { useState } from 'react';
import { Globe, Settings, MapPin, Key, User, ShieldCheck, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { testJiraConnection, fetchJiraTicket } from '../../api/client';
import toast from 'react-hot-toast';

interface JiraConfig {
    base_url: string;
    auth_type: 'api_token' | 'pat';
    email?: string;
    api_token?: string;
    personal_access_token?: string;
}

interface JiraIngestorProps {
    onTicketFetched: (content: string, ticketKey: string) => void;
    currentTicketKey?: string | null;
}

const JiraIngestor: React.FC<JiraIngestorProps> = ({ onTicketFetched, currentTicketKey }) => {
    const [ticketKey, setTicketKey] = useState(currentTicketKey || '');
    const [showConfig, setShowConfig] = useState(false);
    const [fetching, setFetching] = useState(false);
    const [testing, setTesting] = useState(false);

    const [config, setConfig] = useState<JiraConfig>(() => {
        const saved = localStorage.getItem('aaa-jira-config');
        return saved ? JSON.parse(saved) : {
            base_url: '',
            auth_type: 'api_token',
        };
    });

    const saveConfig = (newConfig: JiraConfig) => {
        setConfig(newConfig);
        localStorage.setItem('aaa-jira-config', JSON.stringify(newConfig));
    };

    const handleTestConnection = async () => {
        if (!config.base_url) {
            toast.error('Base URL is required');
            return;
        }
        setTesting(true);
        try {
            const result = await testJiraConnection(config);
            if (result.ok) {
                toast.success('Jira connection successful!');
            } else {
                toast.error(`Connection failed: ${result.message}`);
            }
        } catch (error) {
            toast.error('Failed to test Jira connection');
        } finally {
            setTesting(false);
        }
    };

    const handleFetchTicket = async () => {
        if (!ticketKey) {
            toast.error('Ticket key is required');
            return;
        }
        if (!config.base_url) {
            setShowConfig(true);
            toast.error('Please configure Jira settings first');
            return;
        }

        setFetching(true);
        try {
            const result = await fetchJiraTicket({ ...config, ticket_key: ticketKey });
            if (result.ok && result.ticket_data) {
                const content = `Title: ${result.ticket_data.summary}\n\nDescription: ${result.ticket_data.description}\n\nType: ${result.ticket_data.issuetype}\nStatus: ${result.ticket_data.status}`;
                onTicketFetched(content, ticketKey);
                toast.success(`Fetched ticket ${ticketKey}`);
            } else {
                toast.error(`Failed to fetch ticket: ${result.message}`);
            }
        } catch (error) {
            toast.error('Error fetching Jira ticket');
        } finally {
            setFetching(false);
        }
    };

    return (
        <div className="flex flex-col gap-6">
            <div className="flex flex-col gap-4">
                <div className="flex items-center gap-4">
                    <div className="relative flex-1">
                        <Globe className="absolute left-4 top-1/2 -translate-y-1/2 text-text-secondary" size={20} />
                        <input
                            type="text"
                            placeholder="Jira Ticket Key (e.g., ENG-123)"
                            value={ticketKey}
                            onChange={(e) => setTicketKey(e.target.value.toUpperCase())}
                            className="w-full bg-input-bg border-2 border-border-color rounded-2xl py-4 pl-12 pr-4 text-text-primary focus:border-accent-color outline-none transition-all font-bold text-lg"
                        />
                    </div>
                    <button
                        onClick={handleFetchTicket}
                        disabled={fetching || !ticketKey}
                        className="px-8 py-4 bg-accent-color text-white rounded-2xl font-bold hover:scale-105 transition-all shadow-lg shadow-accent-glow disabled:opacity-50 disabled:scale-100 flex items-center gap-2"
                    >
                        {fetching ? <Loader2 size={20} className="animate-spin" /> : <Globe size={20} />}
                        Fetch Ticket
                    </button>
                    <button
                        onClick={() => setShowConfig(!showConfig)}
                        className={`p-4 rounded-2xl border-2 transition-all ${showConfig ? 'border-accent-color text-accent-color bg-accent-color-5' : 'border-border-color text-text-secondary hover:text-text-primary'}`}
                    >
                        <Settings size={22} />
                    </button>
                </div>

                {showConfig && (
                    <div className="p-6 bg-bg-card border-2 border-accent-color/30 rounded-3xl animate-in fade-in slide-in-from-top-4 duration-300">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="font-black uppercase tracking-widest text-sm flex items-center gap-2">
                                <ShieldCheck size={18} className="text-accent-color" />
                                Jira Configuration
                            </h3>
                            <div className="flex gap-2">
                                <button
                                    onClick={() => saveConfig({ ...config, auth_type: 'api_token' })}
                                    className={`px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all ${config.auth_type === 'api_token' ? 'bg-accent-color text-white' : 'bg-bg-hover text-text-secondary'}`}
                                >
                                    Cloud (API Token)
                                </button>
                                <button
                                    onClick={() => saveConfig({ ...config, auth_type: 'pat' })}
                                    className={`px-3 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all ${config.auth_type === 'pat' ? 'bg-accent-color text-white' : 'bg-bg-hover text-text-secondary'}`}
                                >
                                    Data Center (PAT)
                                </button>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="space-y-1">
                                <label className="text-[10px] font-bold uppercase tracking-widest text-text-secondary px-1">Base URL</label>
                                <div className="relative">
                                    <MapPin size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary" />
                                    <input
                                        type="text"
                                        placeholder="https://company.atlassian.net"
                                        value={config.base_url}
                                        onChange={(e) => saveConfig({ ...config, base_url: e.target.value })}
                                        className="w-full bg-input-bg border border-border-color rounded-xl py-2.5 pl-9 pr-3 text-sm outline-none focus:border-accent-color transition-all"
                                    />
                                </div>
                            </div>

                            {config.auth_type === 'api_token' ? (
                                <>
                                    <div className="space-y-1">
                                        <label className="text-[10px] font-bold uppercase tracking-widest text-text-secondary px-1">Email</label>
                                        <div className="relative">
                                            <User size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary" />
                                            <input
                                                type="email"
                                                placeholder="user@company.com"
                                                value={config.email}
                                                onChange={(e) => saveConfig({ ...config, email: e.target.value })}
                                                className="w-full bg-input-bg border border-border-color rounded-xl py-2.5 pl-9 pr-3 text-sm outline-none focus:border-accent-color transition-all"
                                            />
                                        </div>
                                    </div>
                                    <div className="space-y-1">
                                        <label className="text-[10px] font-bold uppercase tracking-widest text-text-secondary px-1">API Token</label>
                                        <div className="relative">
                                            <Key size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary" />
                                            <input
                                                type="password"
                                                placeholder="ATATT..."
                                                value={config.api_token}
                                                onChange={(e) => saveConfig({ ...config, api_token: e.target.value })}
                                                className="w-full bg-input-bg border border-border-color rounded-xl py-2.5 pl-9 pr-3 text-sm outline-none focus:border-accent-color transition-all"
                                            />
                                        </div>
                                    </div>
                                </>
                            ) : (
                                <div className="space-y-1 md:col-span-2">
                                    <label className="text-[10px] font-bold uppercase tracking-widest text-text-secondary px-1">Personal Access Token</label>
                                    <div className="relative">
                                        <Key size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary" />
                                        <input
                                            type="password"
                                            placeholder="Nzk3..."
                                            value={config.personal_access_token}
                                            onChange={(e) => saveConfig({ ...config, personal_access_token: e.target.value })}
                                            className="w-full bg-input-bg border border-border-color rounded-xl py-2.5 pl-9 pr-3 text-sm outline-none focus:border-accent-color transition-all"
                                        />
                                    </div>
                                </div>
                            )}
                        </div>

                        <div className="mt-6 flex justify-end gap-3">
                            <button
                                onClick={handleTestConnection}
                                disabled={testing}
                                className="px-4 py-2 border border-border-color rounded-xl text-xs font-bold uppercase tracking-widest hover:bg-bg-hover transition-all flex items-center gap-2 disabled:opacity-50"
                            >
                                {testing ? <Loader2 size={12} className="animate-spin" /> : <ShieldCheck size={12} />}
                                Test Connection
                            </button>
                            <button
                                onClick={() => setShowConfig(false)}
                                className="px-4 py-2 bg-accent-color text-white rounded-xl text-xs font-bold uppercase tracking-widest shadow-lg shadow-accent-glow hover:scale-105 transition-all"
                            >
                                Apply Settings
                            </button>
                        </div>
                    </div>
                )}
            </div>

            {currentTicketKey && (
                <div className="flex flex-col gap-3 p-6 bg-success-color-5 border border-success-color/30 rounded-3xl animate-in zoom-in-95 duration-300">
                    <div className="flex justify-between items-center">
                        <div className="flex items-center gap-3">
                            <div className="p-2 rounded-lg bg-success-color text-white">
                                <CheckCircle2 size={18} />
                            </div>
                            <div>
                                <h4 className="font-bold text-success-color leading-tight">{currentTicketKey}</h4>
                                <p className="text-[10px] font-bold uppercase tracking-widest opacity-60">Ticket Loaded</p>
                            </div>
                        </div>
                        <AlertCircle size={20} className="text-success-color opacity-40" />
                    </div>
                </div>
            )}
        </div>
    );
};

export default JiraIngestor;
