import React from 'react';
import { Shield, Layout, GitBranch, Terminal } from 'lucide-react';

const AboutTab: React.FC = () => {
    const features = [
        {
            icon: <Terminal className="text-accent-color" size={24} />,
            title: "Automated Assessment",
            description: "Analyzes requirements using advanced LLMs to determine automation feasibility, identifying gaps and opportunities for agentic integration."
        },
        {
            icon: <Layout className="text-success-color" size={24} />,
            title: "Architecture Generation",
            description: "Automatically generates C4-compliant architectural diagrams (Context, Container, and Sequence) using Mermaid.js integration."
        },
        {
            icon: <GitBranch className="text-warning-color" size={24} />,
            title: "Pattern Matching",
            description: "Leverages a vector-based pattern library to recommend proven architectural patterns that fit specific domain requirements."
        },
        {
            icon: <Shield className="text-error-color" size={24} />,
            title: "Enterprise Security",
            description: "Built-in guardrails including prompt injection defense, PII redaction, and strict schema validation for secure enterprise deployment."
        }
    ];

    return (
        <div className="max-w-5xl mx-auto flex flex-col gap-10 py-4">
            <div className="text-center space-y-4">
                <div className="inline-flex items-center justify-center p-4 bg-bg-card rounded-3xl shadow-xl border border-border-color mb-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-accent-color to-purple-600 rounded-xl flex items-center justify-center text-white font-black text-2xl">
                        A
                    </div>
                </div>
                <h1 className="text-5xl font-black bg-gradient-to-r from-text-primary via-accent-color to-text-primary bg-clip-text text-transparent bg-300% animate-gradient">
                    Automated AI Assessment
                </h1>
                <p className="text-xl text-text-secondary max-w-2xl mx-auto">
                    A comprehensive platform for designing, assessing, and visualizing autonomous multi-agent systems efficiently and securely.
                </p>
                <div className="flex justify-center gap-4 pt-2">
                    <span className="px-3 py-1 bg-accent-color-10 text-accent-color rounded-full text-xs font-bold uppercase tracking-wider border border-accent-color-20">v3.0.0</span>
                    <span className="px-3 py-1 bg-bg-card text-text-secondary rounded-full text-xs font-bold uppercase tracking-wider border border-border-color">React + FastAPI</span>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {features.map((feature, i) => (
                    <div key={i} className="group p-8 bg-bg-card hover:bg-bg-card-hover border border-border-color rounded-3xl shadow-sm hover:shadow-xl transition-all duration-300">
                        <div className="w-12 h-12 rounded-2xl bg-bg-color flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300 border border-border-color">
                            {feature.icon}
                        </div>
                        <h3 className="text-xl font-bold mb-3 text-text-primary group-hover:text-accent-color transition-colors">
                            {feature.title}
                        </h3>
                        <p className="text-text-secondary leading-relaxed">
                            {feature.description}
                        </p>
                    </div>
                ))}
            </div>

            <div className="mt-10 pt-10 border-t border-border-color/50 text-center">
                <p className="text-sm text-text-secondary font-medium">
                    Designed & Engineered by <span className="text-text-primary">AAA Project Team</span>
                </p>
                <p className="text-xs text-text-secondary mt-2 opacity-50">
                    Licensed under Apache 2.0 • 2026
                </p>
            </div>
        </div>
    );
};

export default AboutTab;
