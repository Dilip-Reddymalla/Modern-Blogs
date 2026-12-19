import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { UserPlus, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import api from '../api/axios';
import FormInput from '../components/ui/FormInput';
import ProgressMorphButton from '../components/motion/ProgressMorphButton';
import HyperspaceCanvas from '../components/motion/HyperspaceCanvas';
import ClipReveal from '../components/motion/ClipReveal';

const Register = () => {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    bio: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.id]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.username || !formData.email || !formData.password) {
      toast.error('Username, email, and password are required.');
      return;
    }

    if (formData.password.length < 6) {
      toast.error('Password must be at least 6 characters.');
      return;
    }

    setIsLoading(true);
    try {
      await api.post('/auth/register', formData);
      setIsSuccess(true);
      toast.success('Account created! Redirecting to sign in…');
      setTimeout(() => navigate('/login'), 900);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-5rem)] max-w-6xl items-center px-4 py-12 sm:px-6">
      <div className="surface-card grid w-full grid-cols-1 overflow-hidden rounded-[2rem] lg:grid-cols-12">
        {/* Left Visual */}
        <div className="relative hidden flex-col justify-between overflow-hidden border-r border-[var(--border-hairline)] bg-[var(--bg-elevated)] p-10 lg:col-span-5 lg:flex">
          <HyperspaceCanvas boost={isLoading} className="opacity-75" />
          <div className="relative z-10">
            <span className="inline-flex items-center gap-2 rounded-full border border-[var(--border-strong)] bg-[var(--bg-surface)]/80 px-3.5 py-1 font-mono-tech text-[11px] uppercase tracking-widest text-[var(--accent-secondary)] backdrop-blur-md">
              Join the Publication
            </span>
          </div>
          <div className="relative z-10">
            <ClipReveal direction="up" immediate>
              <h2 className="font-display text-4xl font-bold leading-tight">
                Your voice belongs on the front page.
              </h2>
            </ClipReveal>
            <p className="mt-3 text-sm leading-relaxed text-[var(--text-muted)]">
              Create your writer profile in seconds and share long-form articles with the community.
            </p>
          </div>
        </div>

        {/* Right Form */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-8 sm:p-12 lg:col-span-7"
        >
          <div className="mb-8">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--accent-soft)] text-[var(--accent-primary)]">
              <UserPlus size={22} />
            </div>
            <h1 className="font-display text-3xl font-bold">Create your account</h1>
            <p className="mt-1.5 text-sm text-[var(--text-muted)]">
              Join ModernBlog and start publishing.
            </p>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 gap-x-4 sm:grid-cols-2">
              <FormInput
                id="username"
                label="Username"
                type="text"
                placeholder="johndoe"
                value={formData.username}
                onChange={handleChange}
              />

              <FormInput
                id="email"
                label="Email Address"
                type="email"
                placeholder="john@example.com"
                value={formData.email}
                onChange={handleChange}
              />
            </div>

            <FormInput
              id="password"
              label="Password"
              type="password"
              placeholder="At least 6 characters"
              value={formData.password}
              onChange={handleChange}
            />

            <FormInput
              id="bio"
              label="Short Bio (Optional)"
              type="text"
              placeholder="I write about software, design, and systems…"
              value={formData.bio}
              onChange={handleChange}
            />

            <ProgressMorphButton
              isLoading={isLoading}
              isSuccess={isSuccess}
              loadingText="Creating account…"
              className="mt-2 w-full"
            >
              Create Account <ArrowRight size={15} />
            </ProgressMorphButton>
          </form>

          <p className="mt-6 text-center text-sm text-[var(--text-muted)]">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-[var(--accent-primary)] hover:underline">
              Sign in
            </Link>
          </p>
        </motion.div>
      </div>
    </div>
  );
};

export default Register;
