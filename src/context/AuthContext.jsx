import React, { createContext, useState, useEffect, useContext } from 'react';
import api from '../api/axios';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const checkUserInitialState = () => {
            const storedUser = localStorage.getItem('blog_user');
            if (storedUser) {
                try {
                    setUser(JSON.parse(storedUser));
                } catch {
                    localStorage.removeItem('blog_user');
                }
            }
            setIsLoading(false);
        };
        checkUserInitialState();
    }, []);

    const login = (userData) => {
        setUser(userData);
        localStorage.setItem('blog_user', JSON.stringify(userData));
    };

    const logout = async () => {
        try {
            await api.post('/auth/logout');
        } catch {
            // Ignore network/401 errors on logout and clear local state anyway
        } finally {
            setUser(null);
            localStorage.removeItem('blog_user');
            localStorage.removeItem('userToken');
            localStorage.removeItem('token');
        }
    };

    return (
        <AuthContext.Provider value={{ user, login, logout, isLoading }}>
            {children}
        </AuthContext.Provider>
    );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
