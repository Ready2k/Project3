import React from 'react';


interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
    children: React.ReactNode;
    title?: string;
    icon?: React.ReactNode;
    className?: string;
}

export const Card: React.FC<CardProps> = ({ children, title, icon, className = '', ...props }) => (
    <div className={`glass-card ${className}`} {...props}>
        {title && (
            <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
                {icon && <span className="text-accent-color">{icon}</span>}
                {title}
            </h2>
        )}
        {children}
    </div>
);


interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
    loading?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
    children,
    variant = 'primary',
    loading,
    className = '',
    disabled,
    ...props
}) => {
    const variants = {
        primary: 'bg-accent-color hover:bg-accent-color/80 text-white shadow-lg shadow-accent-glow',
        secondary: 'bg-[#21262d] hover:bg-[#30363d] border border-[#30363d] text-text-primary',
        danger: 'bg-error-color hover:bg-error-color/80 text-white shadow-lg shadow-error-color/20',
        ghost: 'hover:bg-[#21262d] text-text-secondary hover:text-text-primary',
    };

    return (
        <button
            className={`px-6 py-2.5 rounded-lg font-semibold transition-all active:scale-[0.98] disabled:opacity-50 disabled:active:scale-100 flex items-center justify-center gap-2 ${variants[variant]} ${className}`}
            disabled={disabled || loading}
            {...props}
        >
            {loading && <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />}
            {children}
        </button>
    );
};
