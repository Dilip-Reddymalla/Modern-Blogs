import React from 'react';
import { Link } from 'react-router-dom';
import { Feather } from 'lucide-react';

const Footer = () => {
    return (
        <footer style={{ 
            marginTop: 'auto', 
            borderTop: '1px solid rgba(255,255,255,0.05)',
            padding: '3rem 0 1rem 0'
        }}>
            <div className="container" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '2rem', marginBottom: '3rem' }}>
                <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontWeight: 700, fontSize: '1.25rem', marginBottom: '1rem' }}>
                        <Feather size={24} color="var(--color-primary)" />
                        <span className="text-gradient">ModernBlog</span>
                    </div>
                    <p style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem', lineHeight: 1.6 }}>
                        A modern platform for elegant writing and thoughtful ideas.
                    </p>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    <h4 style={{ fontWeight: 600, marginBottom: '0.5rem' }}>Explore</h4>
                    <Link to="/" style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem', transition: 'color 0.2s' }}>All Posts</Link>
                    <Link to="/search" style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem', transition: 'color 0.2s' }}>Search Articles</Link>
                    <Link to="/search?type=tag&q=Tech" style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem', transition: 'color 0.2s' }}>Browse Tags</Link>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                    <h4 style={{ fontWeight: 600, marginBottom: '0.5rem' }}>Account</h4>
                    <Link to="/create-post" style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem', transition: 'color 0.2s' }}>Write an Article</Link>
                    <Link to="/dashboard" style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem', transition: 'color 0.2s' }}>Dashboard</Link>
                    <Link to="/login" style={{ color: 'var(--color-text-muted)', fontSize: '0.875rem', transition: 'color 0.2s' }}>Sign In</Link>
                </div>
            </div>
            
            <div style={{ borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '1.5rem', textAlign: 'center' }}>
                <p style={{ color: 'var(--color-text-muted)', fontSize: '0.75rem' }}>
                    &copy; {new Date().getFullYear()} ModernBlog. All rights reserved.
                </p>
            </div>
        </footer>
    );
};

export default Footer;
