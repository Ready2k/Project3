import React, { useState, useEffect } from 'react';
import apiClient from '../../api/client';
import { Save, AlertCircle, FileCode, Copy, Check, Cpu } from 'lucide-react';
import toast from 'react-hot-toast';

const SystemConfigTab: React.FC = () => {
    const [config, setConfig] = useState<string>('');
    const [loading, setLoading] = useState(true);
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        const fetchConfig = async () => {
            try {
                const response = await apiClient.get('/config/system');
                setConfig(JSON.stringify(response.data, null, 2));
            } catch (error) {
                console.error('Failed to fetch system config', error);
                setConfig('{\n  "error": "Failed to load configuration"\n}');
            } finally {
                setLoading(false);
            }
        };
        fetchConfig();
    }, []);

    const handleCopy = () => {
        navigator.clipboard.writeText(config);
        setCopied(true);
        toast.success('Configuration copied to clipboard');
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="flex flex-col gap-6 h-[calc(100vh-14rem)]">
            <header className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-text-primary to-accent-color bg-clip-text text-transparent">
                        System Configuration
                    </h1>
                    <p className="text-text-secondary mt-1">Global system behavior and autonomy parameters.</p>
                </div>
                <button className="flex items-center gap-2 px-4 py-2 bg-bg-card border border-border-color text-text-secondary rounded-xl hover:text-accent-color hover:border-accent-color transition-all opacity-50 cursor-not-allowed group">
                    <Save size={18} className="group-hover:scale-110 transition-transform" />
                    <span className="font-bold text-sm">Save Changes</span>
                </button>
            </header>

            <div className="flex-1 bg-[#1e1e1e] border border-border-color rounded-2xl overflow-hidden shadow-2xl relative flex flex-col group">
                <div className="flex items-center justify-between px-4 py-3 bg-[#252526] border-b border-[#3e3e3e]">
                    <div className="flex items-center gap-4">
                        <div className="flex gap-1.5">
                            <div className="w-3 h-3 rounded-full bg-[#ff5f56]" />
                            <div className="w-3 h-3 rounded-full bg-[#ffbd2e]" />
                            <div className="w-3 h-3 rounded-full bg-[#27c93f]" />
                        </div>
                        <span className="flex items-center gap-2 text-xs text-[#cccccc] font-mono bg-[#3c3c3c] px-3 py-1 rounded-md border border-[#454545]">
                            <FileCode size={12} className="text-[#3498db]" />
                            config.yaml
                        </span>
                        <span className="text-[10px] text-[#777] uppercase font-bold tracking-wider px-2 border border-[#444] rounded">Read Only</span>
                    </div>
                    <button
                        onClick={handleCopy}
                        className="p-1.5 rounded-md hover:bg-[#3c3c3c] text-[#cccccc] transition-colors"
                        title="Copy to clipboard"
                    >
                        {copied ? <Check size={14} /> : <Copy size={14} />}
                    </button>
                </div>

                {loading ? (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#1e1e1e]/80 backdrop-blur-sm z-10">
                        <div className="w-8 h-8 border-2 border-accent-color/30 border-t-accent-color rounded-full animate-spin mb-3" />
                        <span className="text-text-secondary text-sm">Loading configuration...</span>
                    </div>
                ) : (
                    <div className="relative flex-1 overflow-auto custom-scrollbar flex bg-[#1e1e1e]">
                        <div className="w-12 bg-[#1e1e1e] border-r border-[#333] text-[#555] font-mono text-xs pt-6 text-right pr-3 select-none flex-shrink-0 min-h-full">
                            {config.split('\n').map((_, i) => (
                                <div key={i} className="leading-relaxed">{i + 1}</div>
                            ))}
                        </div>
                        <pre className="flex-1 text-[#d4d4d4] px-4 py-6 font-mono text-xs leading-relaxed outline-none">
                            {config}
                        </pre>
                    </div>
                )}
            </div>

            <div className="flex items-center gap-3 px-4 py-3 bg-accent-color/5 border border-accent-color/10 rounded-xl">
                <Cpu size={16} className="text-accent-color shrink-0" />
                <span className="text-xs text-text-secondary">
                    <strong className="text-text-primary">Core Engine Status:</strong> Level 5 Autonomy parameters are currently active and enforced by the backend kernel.
                </span>
            </div>
        </div>
    );
};

export default SystemConfigTab;
