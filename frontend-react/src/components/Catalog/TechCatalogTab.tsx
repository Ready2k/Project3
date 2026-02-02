import React, { useState, useEffect } from 'react';
import { Card } from '../UI/Base';
import { Search, ExternalLink, ShieldCheck, Cpu, Database, Network, Box, RefreshCw } from 'lucide-react';
import apiClient from '../../api/client';
import toast from 'react-hot-toast';

interface Technology {
    name: string;
    category: string;
    description: string;
    url?: string;
    compliance?: string[];
}

const TechCatalogTab: React.FC = () => {
    const [technologies, setTechnologies] = useState<Technology[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');

    const fetchCatalog = async () => {
        setLoading(true);
        try {
            const response = await apiClient.get('/catalog');
            setTechnologies(response.data.technologies || []);
        } catch {
            toast.error('Failed to load technology catalog');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCatalog();
    }, []);

    const filteredTech = technologies.filter(t =>
        t.name?.toLowerCase().includes(search.toLowerCase()) ||
        t.category?.toLowerCase().includes(search.toLowerCase()) ||
        t.description?.toLowerCase().includes(search.toLowerCase())
    );

    const getCategoryIcon = (cat: string) => {
        const c = cat?.toLowerCase() || '';
        if (c.includes('framework')) return <Cpu size={14} />;
        if (c.includes('engine')) return <Box size={14} />;
        if (c.includes('graph') || c.includes('data')) return <Database size={14} />;
        if (c.includes('communication') || c.includes('api')) return <Network size={14} />;
        return <Box size={14} />;
    };

    return (
        <div className="flex flex-col gap-8">
            <header className="flex justify-between items-start">
                <div>
                    <h1 className="text-4xl font-black bg-gradient-to-r from-text-primary to-accent-color bg-clip-text text-transparent">
                        Technology Catalog
                    </h1>
                    <p className="text-text-secondary mt-2 text-lg">Enterprise-ready technologies for autonomous agents.</p>
                </div>
                <button onClick={fetchCatalog} className="p-3 rounded-2xl bg-bg-card border border-border-color text-text-secondary hover:text-accent-color transition-all">
                    <RefreshCw size={20} className={loading ? 'animate-spin' : ''} />
                </button>
            </header>

            <div className="relative max-w-2xl">
                <Search size={20} className="absolute left-5 top-4 text-text-secondary pointer-events-none" />
                <input
                    type="text"
                    className="w-full bg-bg-card border border-border-color rounded-2xl py-4 pl-14 pr-6 text-text-primary focus:border-accent-color shadow-lg transition-all text-lg"
                    placeholder="Search technologies..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />
            </div>

            {loading ? (
                <div className="flex flex-col items-center justify-center py-32 gap-6">
                    <div className="w-16 h-16 border-4 border-accent-color/20 border-t-accent-color rounded-full animate-spin" />
                    <p className="text-text-secondary text-xl font-medium">Syncing distributed knowledge base...</p>
                </div>
            ) : filteredTech.length === 0 ? (
                <div className="text-center py-20 bg-bg-card border border-border-color rounded-3xl">
                    <p className="text-text-secondary text-lg">No technologies found matching your search.</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredTech.map((tech, i) => (
                        <Card key={i} className="flex flex-col gap-6 p-6 border-none ring-1 ring-border-color hover:shadow-2xl hover:scale-[1.02] transition-all">
                            <div className="flex justify-between items-start">
                                <div className="flex items-center gap-2 px-3 py-1.5 bg-bg-color rounded-lg text-[10px] text-text-secondary font-bold uppercase tracking-widest border border-border-color">
                                    {getCategoryIcon(tech.category)}
                                    {tech.category.replace('_', ' ')}
                                </div>
                                {tech.name && (
                                    <ShieldCheck size={20} className="text-success-color opacity-80" />
                                )}
                            </div>

                            <div>
                                <h3 className="text-xl font-bold flex items-center gap-2 mb-2">
                                    {tech.name}
                                    {tech.url && (
                                        <a href={tech.url} target="_blank" rel="noreferrer" className="text-text-secondary hover:text-accent-color transition-colors">
                                            <ExternalLink size={16} />
                                        </a>
                                    )}
                                </h3>
                                <p className="text-text-secondary leading-relaxed">
                                    {tech.description}
                                </p>
                                {tech.compliance && (
                                    <div className="flex flex-wrap gap-2 mt-4">
                                        {tech.compliance.map((c, idx) => (
                                            <span key={idx} className="px-2 py-1 bg-bg-color border border-border-color rounded text-[10px] font-bold text-text-secondary uppercase tracking-wider">
                                                {c}
                                            </span>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </Card>
                    ))}
                </div>
            )
            }
        </div >
    );
};

export default TechCatalogTab;
