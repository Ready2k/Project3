import React, { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, FileText, X, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';

interface FileUploaderProps {
    onFileLoaded: (content: string, filename: string) => void;
    currentFilename?: string | null;
}

const FileUploader: React.FC<FileUploaderProps> = ({ onFileLoaded, currentFilename }) => {
    const [isReading, setIsReading] = useState(false);

    const onDrop = useCallback((acceptedFiles: File[]) => {
        if (acceptedFiles.length === 0) return;

        const file = acceptedFiles[0];
        setIsReading(true);

        const reader = new FileReader();
        reader.onload = (e) => {
            const content = e.target?.result as string;
            onFileLoaded(content, file.name);
            setIsReading(false);
            toast.success(`Successfully loaded ${file.name}`);
        };
        reader.onerror = () => {
            toast.error('Failed to read file');
            setIsReading(false);
        };
        reader.readAsText(file);
    }, [onFileLoaded]);

    const { getRootProps, getInputProps, isDragActive } = useDropzone({
        onDrop,
        accept: {
            'text/plain': ['.txt'],
            'text/markdown': ['.md'],
            'application/json': ['.json'],
        },
        multiple: false,
    });

    return (
        <div className="flex flex-col gap-4">
            <div
                {...getRootProps()}
                className={`w-full h-80 border-2 border-dashed rounded-2xl flex flex-col items-center justify-center transition-all cursor-pointer ${isDragActive
                        ? 'border-accent-color bg-accent-color-5 scale-[1.01]'
                        : currentFilename
                            ? 'border-success-color bg-success-color-5'
                            : 'border-border-color hover:border-accent-color bg-bg-card'
                    }`}
            >
                <input {...getInputProps()} />
                {isReading ? (
                    <div className="flex flex-col items-center gap-4 text-text-secondary">
                        <div className="w-12 h-12 border-4 border-accent-color/20 border-t-accent-color rounded-full animate-spin" />
                        <p className="font-bold">Reading file...</p>
                    </div>
                ) : currentFilename ? (
                    <div className="flex flex-col items-center gap-4 text-success-color">
                        <div className="p-4 rounded-full bg-success-color-10">
                            <CheckCircle2 size={48} />
                        </div>
                        <div className="text-center">
                            <p className="text-xl font-bold">{currentFilename}</p>
                            <p className="text-sm opacity-70">File loaded successfully. Ready for analysis.</p>
                        </div>
                        <button
                            onClick={(e) => {
                                e.stopPropagation();
                                onFileLoaded('', '');
                            }}
                            className="mt-2 text-xs font-bold uppercase tracking-widest text-text-secondary hover:text-error-color flex items-center gap-1"
                        >
                            <X size={14} /> Remove File
                        </button>
                    </div>
                ) : (
                    <div className="flex flex-col items-center gap-6 text-text-secondary group">
                        <div className={`p-6 rounded-3xl bg-bg-hover transition-all group-hover:bg-accent-color-10 group-hover:text-accent-color ${isDragActive ? 'bg-accent-color-10 text-accent-color' : ''}`}>
                            <Upload size={48} />
                        </div>
                        <div className="text-center">
                            <p className="text-xl font-bold text-text-primary">Drag & drop your requirements file</p>
                            <p className="mt-2 opacity-60">Supports .txt, .md, or .json</p>
                        </div>
                        <div className="px-6 py-2 rounded-xl border border-border-color font-bold text-xs uppercase tracking-widest group-hover:border-accent-color group-hover:text-accent-color transition-all">
                            Browse Files
                        </div>
                    </div>
                )}
            </div>

            {currentFilename && (
                <div className="flex items-center gap-3 p-4 bg-bg-card border border-border-color rounded-xl">
                    <FileText size={20} className="text-accent-color" />
                    <div>
                        <p className="text-sm font-bold">{currentFilename}</p>
                        <p className="text-[10px] text-text-secondary uppercase tracking-widest">Selected Payload Source</p>
                    </div>
                </div>
            )}
        </div>
    );
};

export default FileUploader;
