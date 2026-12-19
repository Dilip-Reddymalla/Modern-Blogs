import React from 'react';
import { motion } from 'framer-motion';

const SIZE_STYLES = {
    sm: { padding: '0.45rem 0.9rem', fontSize: '0.875rem' },
    md: {},
    lg: { padding: '0.9rem 2rem', fontSize: '1.0625rem' },
};

const Button = ({
    children,
    variant = 'primary', // primary, outline, or ghost
    size = 'md',
    isLoading = false,
    icon = null,
    className = '',
    style = {},
    ...props
}) => {
    const baseClass = variant === 'primary' ? 'btn-premium' : 'btn-ghost';
    const outlineStyle = variant === 'outline'
        ? { border: '1px solid rgba(255,255,255,0.2)', borderRadius: '0.75rem' }
        : {};

    return (
        <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.95 }}
            className={`${baseClass} ${className}`}
            disabled={isLoading || props.disabled}
            style={{
                opacity: isLoading ? 0.7 : 1,
                position: 'relative',
                ...SIZE_STYLES[size],
                ...outlineStyle,
                ...style,
            }}
            {...props}
        >
            {isLoading ? (
                <span className="btn-spinner" style={{
                    position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
                    width: '1.25em', height: '1.25em', border: '2px solid rgba(255,255,255,0.3)',
                    borderRadius: '50%', borderTopColor: 'currentColor', animation: 'spin 0.8s linear infinite'
                }}></span>
            ) : icon ? (
                <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>{icon} {children}</span>
            ) : (
                <span style={{ opacity: isLoading ? 0 : 1 }}>{children}</span>
            )}

            <style>{`
                @keyframes spin { to { transform: translate(-50%, -50%) rotate(360deg); } }
            `}</style>
        </motion.button>
    );
};

export default Button;
