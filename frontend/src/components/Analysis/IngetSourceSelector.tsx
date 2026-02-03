import React from 'react';
import { Type, FileUp, Globe } from 'lucide-react';

export type IngetSource = 'text' | 'file' | 'jira';

interface IngetSourceSelectorProps {
    activeSource: IngetSource;
    onSourceChange: (source: IngetSource) => void;
}

const IngetSourceSelector: React.FC<IngetSourceSelectorProps> = ({ activeSource, onSourceChange }) => {
    const sources = [
        { id: 'text', label: 'Manual Text', icon: <Type size={16} /> },
        { id: 'file', label: 'File Upload', icon: <FileUp size={16} /> },
        { id: 'jira', label: 'Jira Ticket', icon: <Globe size={16} /> },
    ];

    return (
        <div className="flex gap-2 p-1 bg-bg-card border border-border-color rounded-2xl w-fit mb-6">
            {sources.map((source) => (
                <button
                    key={source.id}
                    onClick={() => onSourceChange(source.id as IngetSource)}
                    className={`flex items-center gap-2 px-5 py-2.5 rounded-xl transition-all font-bold text-xs uppercase tracking-widest ${activeSource === source.id
                            ? 'bg-accent-color text-white shadow-accent-glow'
                            : 'text-text-secondary hover:text-text-primary hover:bg-bg-hover'
                        }`}
                >
                    {source.icon}
                    {source.label}
                </button>
            ))}
        </div>
    );
};

export default IngetSourceSelector;
