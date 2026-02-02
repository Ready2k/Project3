import React, { useEffect, useRef } from 'react';
import mermaid from 'mermaid';

interface MermaidProps {
    chart: string;
    theme?: 'dark' | 'light';
}

const Mermaid: React.FC<MermaidProps> = ({ chart, theme = 'dark' }) => {
    const ref = useRef<HTMLDivElement>(null);

    useEffect(() => {
        mermaid.initialize({
            startOnLoad: true,
            theme: theme === 'dark' ? 'dark' : 'default',
            securityLevel: 'loose',
            fontFamily: 'Inter',
            themeVariables: {
                primaryColor: '#2f81f7',
                primaryTextColor: '#e6edf3',
                primaryBorderColor: '#30363d',
                lineColor: '#8b949e',
                secondaryColor: '#161b22',
                tertiaryColor: '#0d1117',
            }
        });
    }, [theme]);

    useEffect(() => {
        if (ref.current && chart) {
            ref.current.removeAttribute('data-processed');
            try {
                mermaid.contentLoaded();
            } catch (e) {
                console.error('Mermaid render error', e);
            }
        }
    }, [chart, theme]);

    return (
        <div className="mermaid flex justify-center w-full" ref={ref}>
            {chart}
        </div>
    );
};

export default Mermaid;
