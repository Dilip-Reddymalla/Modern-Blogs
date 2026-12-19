import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogIn, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import FormInput from '../components/ui/FormInput';
import ProgressMorphButton from '../components/motion/ProgressMorphButton';
import HyperspaceCanvas from '../components/motion/HyperspaceCanvas';
import ClipReveal from '../components/motion/ClipReveal';

const Login = () => {
  const [formData, setFormData] = useState({ username: '', password: '' });
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.id]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.username || !formData.password) {
      toast.error('Please fill in all fields');
      return;
    }

    setIsLoading(true);
    try {
      const response = await api.post('/auth/login', formData);
      if (response.data && response.data.user) {
        login(response.data.user);
        const token = response.data.accessToken || response.data.token;
        if (token) {
          localStorage.setItem('userToken', token);
        }
        setIsSuccess(true);
        toast.success('Welcome back!');
        setTimeout(() => navigate('/dashboard'), 450);
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed. Please check your credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-5rem)] max-w-6xl items-center px-4 py-12 sm:px-6">
      <div className="surface-card grid w-full grid-cols-1 overflow-hidden rounded-[2rem] lg:grid-cols-12">
        {/* Left Editorial Visual */}
        <div className="relative hidden flex-col justify-between overflow-hidden border-r border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-10 lg:col-span-6 lg:flex">
          <HyperspaceCanvas boost={isLoading} className="opacity-75" />
          <div className="relative z-10">
            <span className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)]/80 px-3.5 py-1 font-mono-tech text-[11px] uppercase tracking-widest text-[var(--accent-secondary)] backdrop-blur-md">
              Member Access
            </span>
          </div>
          <div className="relative z-10">
            <ClipReveal direction="up" immediate>
              <h2 className="font-display text-4xl font-bold leading-tight">
                Pick up right where your last draft left off.
              </h2>
            </ClipReveal>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-[var(--text-muted)]">
              Publish stories, respond to readers, and manage your archive in a distraction-free studio.
            </p>
          </div>
        </div>

        {/* Right Form */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-8 sm:p-12 lg:col-span-6"
        >
          <div className="mb-8">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--accent-soft)] text-[var(--accent-primary)]">
              <LogIn size={22} />
            </div>
            <h1 className="font-display text-3xl font-bold">Welcome back</h1>
            <p className="mt-1.5 text-sm text-[var(--text-muted)]">
              Sign in with your username or email address.
            </p>
          </div>

          <form onSubmit={handleSubmit}>
            <FormInput
              id="username"
              label="Username or Email"
              type="text"
              placeholder="johndoe"
              value={formData.username}
              onChange={handleChange}
              autoComplete="username"
            />

            <FormInput
              id="password"
              label="Password"
              type="password"
              placeholder="••••••••"
              value={formData.password}
              onChange={handleChange}
              autoComplete="current-password"
            />

            <ProgressMorphButton
              isLoading={isLoading}
              isSuccess={isSuccess}
              loadingText="Signing in…"
              className="mt-2 w-full"
            >
              Sign In <ArrowRight size={15} />
            </ProgressMorphButton>
          </form>

          <p className="mt-6 text-center text-sm text-[var(--text-muted)]">
            Don&apos;t have an account?{' '}
            <Link to="/register" className="font-semibold text-[var(--accent-primary)] hover:underline">
              Create one
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
};

export default Login;
