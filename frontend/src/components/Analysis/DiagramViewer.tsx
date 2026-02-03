import React, { useState, useEffect } from 'react';
import Mermaid from '../UI/Mermaid';
import { generateDiagram } from '../../api/client';
import type { ProviderConfig } from '../../api/client';
import { Loader2, RefreshCw, Download, Maximize2, Share2 } from 'lucide-react';
import toast from 'react-hot-toast';

interface DiagramViewerProps {
    sessionId: string;
    providerConfig?: ProviderConfig;
}

const DiagramViewer: React.FC<DiagramViewerProps> = ({ sessionId, providerConfig }) => {
    const [diagramType, setDiagramType] = useState('context');
    const [mermaidCode, setMermaidCode] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    const diagramTypes = [
        { id: 'context', label: 'Architecture Context' },
        { id: 'container', label: 'System Container' },
        { id: 'sequence', label: 'Workflow Sequence' },
        { id: 'tech_stack', label: 'Technology Wiring' },
    ];

    const fetchDiagram = async (type: string) => {
        if (!sessionId) return;
        setLoading(true);
        try {
            const data = await generateDiagram(sessionId, type, providerConfig);
            setMermaidCode(data.mermaid_code);
        } catch (error) {
            console.error('Failed to generate diagram', error);
            toast.error('Failed to generate diagram');
        } finally {
            setLoading(false);
        }
    };

    const handleDownloadDiagram = () => {
        const svg = document.querySelector('.mermaid svg');
        if (!svg) {
            toast.error('Diagram not found');
            return;
        }

        const svgData = new XMLSerializer().serializeToString(svg);
        const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
        const svgUrl = URL.createObjectURL(svgBlob);
        const downloadLink = document.createElement('a');
        downloadLink.href = svgUrl;
        downloadLink.download = `aaa-diagram-${diagramType}-${sessionId.substring(0, 8)}.svg`;
        document.body.appendChild(downloadLink);
        downloadLink.click();
        document.body.removeChild(downloadLink);
        toast.success('Diagram exported as SVG');
    };

    useEffect(() => {
        if (sessionId) {
            fetchDiagram(diagramType);
        }
    }, [sessionId, diagramType]);

    return (
        <div className="flex flex-col gap-6 h-full">
            <div className="flex justify-between items-center bg-bg-card p-4 rounded-2xl border border-border-color shadow-sm">
                <div className="flex gap-2">
                    {diagramTypes.map((type) => (
                        <button
                            key={type.id}
                            onClick={() => setDiagramType(type.id)}
                            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${diagramType === type.id
                                ? 'bg-accent-color text-white shadow-md'
                                : 'text-text-secondary hover:bg-bg-hover hover:text-text-primary'
                                }`}
                        >
                            {type.label}
                        </button>
                    ))}
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={() => fetchDiagram(diagramType)}
                        className="p-2 text-text-secondary hover:text-accent-color hover:bg-bg-hover rounded-lg transition-colors"
                        title="Regenerate"
                    >
                        <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
                    </button>
                    <button
                        onClick={handleDownloadDiagram}
                        className="p-2 text-text-secondary hover:text-accent-color hover:bg-bg-hover rounded-lg transition-colors border border-transparent hover:border-accent-color-30"
                        title="Download SVG"
                        disabled={!mermaidCode || loading}
                    >
                        <Download size={18} />
                    </button>
                    <button className="p-2 text-text-secondary hover:text-accent-color hover:bg-bg-hover rounded-lg transition-colors" title="Expand">
                        <Maximize2 size={18} />
                    </button>
                </div>
            </div>

            <div className="flex-1 bg-bg-card rounded-2xl border border-border-color shadow-inner overflow-auto min-h-[400px] relative flex items-center justify-center p-8">
                {loading ? (
                    <div className="flex flex-col items-center gap-4 text-text-secondary">
                        <Loader2 size={48} className="animate-spin text-accent-color" />
                        <p className="animate-pulse">Generating enterprise architecture visual...</p>
                    </div>
                ) : mermaidCode ? (
                    <div className="w-full h-full flex items-center justify-center transform scale-110">
                        <Mermaid chart={mermaidCode} />
                    </div>
                ) : (
                    <div className="text-text-secondary flex flex-col items-center gap-2">
                        <Share2 size={48} className="opacity-20" />
                        <p>Select a diagram type to visualize the architecture</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default DiagramViewer;
