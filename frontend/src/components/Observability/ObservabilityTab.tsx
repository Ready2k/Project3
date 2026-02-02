import React, { useState, useEffect } from 'react';
import apiClient from '../../api/client';
import { Activity, Server, Clock, Database, Shield } from 'lucide-react';

const ObservabilityTab: React.FC = () => {
    const [health, setHealth] = useState<any>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchHealth = async () => {
            try {
                const response = await apiClient.get('/health');
                setHealth(response.data);
            } catch (error) {
                console.error('Failed to fetch health metrics', error);
            } finally {
                setLoading(false);
            }
        };
        fetchHealth();
        const interval = setInterval(fetchHealth, 30000); // Poll every 30s
        return () => clearInterval(interval);
    }, []);

    if (loading) return (
        <div className="flex flex-col items-center justify-center py-20">
            <div className="w-10 h-10 border-4 border-accent-color/20 border-t-accent-color rounded-full animate-spin mb-4" />
            <p className="text-text-secondary">Loading system metrics...</p>
        </div>
    );

    return (
        <div className="flex flex-col gap-8">
            <header>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-text-primary to-accent-color bg-clip-text text-transparent">
                    System Observability
                </h1>
                <p className="text-text-secondary mt-2">Real-time health and performance metrics.</p>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Summary Cards */}
                <div className="glass-card p-4 flex items-center gap-4">
                    <div className="p-3 bg-success-color-10 rounded-full text-success-color"><Activity size={24} /></div>
                    <div>
                        <div className="text-sm text-text-secondary">System Status</div>
                        <div className={`text-xl font-bold capitalize ${health?.status === 'healthy' ? 'text-success-color' : 'text-warning-color'}`}>
                            {health?.status || 'Unknown'}
                        </div>
                    </div>
                </div>

                <div className="glass-card p-4 flex items-center gap-4">
                    <div className="p-3 bg-accent-color-10 rounded-full text-accent-color"><Clock size={24} /></div>
                    <div>
                        <div className="text-sm text-text-secondary">Uptime</div>
                        <div className="text-xl font-bold text-text-primary">
                            {health?.uptime_seconds ? `${(health.uptime_seconds / 3600).toFixed(1)}h` : 'N/A'}
                        </div>
                    </div>
                </div>

                <div className="glass-card p-4 flex items-center gap-4">
                    <div className="p-3 bg-warning-color/10 rounded-full text-warning-color"><Database size={24} /></div>
                    <div>
                        <div className="text-sm text-text-secondary">Components</div>
                        <div className="text-xl font-bold text-text-primary">
                            {health?.summary?.healthy_components}/{health?.summary?.total_components} Healthy
                        </div>
                    </div>
                </div>

                <div className="glass-card p-4 flex items-center gap-4">
                    <div className="p-3 bg-error-color/10 rounded-full text-error-color"><Shield size={24} /></div>
                    <div>
                        <div className="text-sm text-text-secondary">Version</div>
                        <div className="text-xl font-bold text-text-primary">v3.0.0</div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="bg-bg-card border border-border-color rounded-2xl p-6 shadow-lg">
                    <h3 className="text-lg font-bold mb-6 flex items-center gap-2 text-text-primary">
                        <Server size={18} className="text-text-secondary" /> Component Status
                    </h3>
                    <div className="space-y-4">
                        {health?.components && Object.entries(health.components).map(([key, value]: [string, any]) => (
                            <div key={key} className="flex justify-between items-center p-4 bg-bg-color rounded-xl border border-border-color/50">
                                <span className="capitalize font-medium text-text-primary">{key.replace(/_/g, ' ')}</span>
                                <span className={`px-2.5 py-1 rounded-md text-xs font-bold uppercase tracking-wide border ${value.status === 'healthy'
                                        ? 'text-success-color bg-success-color-5 border-success-color-20'
                                        : 'text-error-color bg-error-color/5 border-error-color/20'
                                    }`}>
                                    {value.status}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="bg-bg-card border border-border-color rounded-2xl p-6 shadow-lg">
                    <h3 className="text-lg font-bold mb-6 flex items-center gap-2 text-text-primary">
                        <Database size={18} className="text-text-secondary" /> System Resources
                    </h3>
                    {health?.system && (
                        <div className="space-y-6">
                            <div>
                                <div className="flex justify-between text-sm mb-2 text-text-secondary font-medium">
                                    <span>CPU Usage</span>
                                    <span className="text-text-primary">{health.system.cpu_percent}%</span>
                                </div>
                                <div className="h-2.5 bg-bg-color rounded-full overflow-hidden border border-border-color/30">
                                    <div
                                        className="h-full bg-accent-color transition-all duration-500 rounded-full"
                                        style={{ width: `${Math.min(100, health.system.cpu_percent)}%` }}
                                    />
                                </div>
                            </div>
                            <div>
                                <div className="flex justify-between text-sm mb-2 text-text-secondary font-medium">
                                    <span>Memory Usage</span>
                                    <span className="text-text-primary">{health.system.memory_percent}%</span>
                                </div>
                                <div className="h-2.5 bg-bg-color rounded-full overflow-hidden border border-border-color/30">
                                    <div
                                        className="h-full bg-warning-color transition-all duration-500 rounded-full"
                                        style={{ width: `${Math.min(100, health.system.memory_percent)}%` }}
                                    />
                                </div>
                            </div>
                            <div>
                                <div className="flex justify-between text-sm mb-2 text-text-secondary font-medium">
                                    <span>Disk Usage</span>
                                    <span className="text-text-primary">{health.system.disk_percent}%</span>
                                </div>
                                <div className="h-2.5 bg-bg-color rounded-full overflow-hidden border border-border-color/30">
                                    <div
                                        className="h-full bg-success-color transition-all duration-500 rounded-full"
                                        style={{ width: `${Math.min(100, health.system.disk_percent)}%` }}
                                    />
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default ObservabilityTab;
