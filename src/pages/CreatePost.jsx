import React, { useState } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import { ImagePlus, Send, Eye, PenLine } from 'lucide-react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import FormInput from '../components/ui/FormInput';
import ToggleSquash from '../components/motion/ToggleSquash';
import ProgressMorphButton from '../components/motion/ProgressMorphButton';
import ClipReveal from '../components/motion/ClipReveal';

const escapeHtml = (text) =>
  text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');

const CreatePost = () => {
  const { user, isLoading: authLoading } = useAuth();
  const [formData, setFormData] = useState({ title: '', tags: '', content: '' });
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [previewMode, setPreviewMode] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const navigate = useNavigate();

  if (!authLoading && !user) {
    return <Navigate to="/login" replace />;
  }

  const handleInputChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.id]: e.target.value }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const parsedTags = formData.tags
    .split(',')
    .map((t) => t.trim())
    .filter(Boolean);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.content.trim()) {
      toast.error('Title and story content are required.');
      return;
    }

    setIsLoading(true);
    try {
      const data = new FormData();
      data.append('title', formData.title.trim());
      const safeParagraphs = escapeHtml(formData.content).replace(/\n/g, '</p><p>');
      data.append('content', `<p>${safeParagraphs}</p>`);

      parsedTags.forEach((tag, index) => {
        data.append(`tags[${index}]`, tag);
      });

      if (imageFile) {
        data.append('image', imageFile);
      }

      await api.post('/create/post', data);
      setIsSuccess(true);
      toast.success('Story submitted for editorial review!');
      setTimeout(() => navigate('/dashboard'), 650);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not submit article.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -18 }}
      className="mx-auto max-w-6xl px-4 py-12 sm:px-6"
    >
      <div className="mb-10 flex flex-wrap items-end justify-between gap-4 border-b border-[var(--border-hairline)] pb-6">
        <div>
          <p className="font-mono-tech text-xs uppercase tracking-widest text-[var(--accent-primary)]">
            Writer Studio
          </p>
          <ClipReveal direction="up" immediate>
            <h1 className="mt-1 font-display text-3xl font-bold sm:text-4xl">
              Craft a new story
            </h1>
          </ClipReveal>
        </div>

        <div className="flex items-center gap-3">
          <span className="font-mono-tech text-xs text-[var(--text-muted)]">
            {previewMode ? 'Live Preview' : 'Editor'}
          </span>
          <ToggleSquash
            checked={previewMode}
            onChange={setPreviewMode}
            label="Toggle write or live preview mode"
            leftIcon={<PenLine size={13} />}
            rightIcon={<Eye size={13} />}
          />
        </div>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left Pane: Editor or Live Preview */}
        <div className="lg:col-span-8">
          {previewMode ? (
            <div className="surface-card min-h-[520px] rounded-3xl p-6 sm:p-10">
              {imagePreview && (
                <img
                  src={imagePreview}
                  alt="Cover preview"
                  className="mb-6 max-h-72 w-full rounded-2xl object-cover"
                />
              )}
              <h2 className="font-display text-3xl font-bold sm:text-4xl">
                {formData.title || 'Untitled Story'}
              </h2>
              {parsedTags.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-2">
                  {parsedTags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full bg-[var(--accent-soft)] px-3 py-1 font-mono-tech text-xs text-[var(--accent-primary)]"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              )}
              <div className="editorial-prose mt-8 whitespace-pre-wrap">
                {formData.content || 'Start writing to preview your article typography here.'}
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-5">
              <input
                id="title"
                type="text"
                placeholder="Headline that captures the idea…"
                value={formData.title}
                onChange={handleInputChange}
                className="w-full rounded-3xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-6 py-5 font-display text-2xl font-bold text-[var(--text-primary)] placeholder:text-[var(--text-muted)]/60 focus:border-[var(--accent-primary)] focus:outline-none sm:text-3xl"
              />

              <textarea
                id="content"
                placeholder="Write your story here…"
                value={formData.content}
                onChange={handleInputChange}
                className="min-h-[440px] w-full resize-y rounded-3xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 text-base leading-relaxed text-[var(--text-primary)] placeholder:text-[var(--text-muted)]/60 focus:border-[var(--accent-primary)] focus:outline-none"
              />
            </div>
          )}
        </div>

        {/* Right Pane: Publish Settings */}
        <aside className="lg:col-span-4">
          <div className="surface-card sticky top-24 rounded-3xl p-6">
            <h3 className="mb-5 font-display text-xl font-bold">Publish Settings</h3>

            <label
              htmlFor="image-upload"
              className="group relative mb-6 block aspect-video w-full cursor-pointer overflow-hidden rounded-2xl border-2 border-dashed border-[var(--border-strong)] bg-[var(--bg-elevated)] transition-colors hover:border-[var(--accent-primary)]"
            >
              {imagePreview ? (
                <ClipReveal direction="diagonal" immediate className="h-full w-full">
                  <img
                    src={imagePreview}
                    alt="Cover Preview"
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 flex items-center justify-center bg-black/55 text-xs font-bold uppercase tracking-wider text-white opacity-0 transition-opacity group-hover:opacity-100">
                    Change Cover Image
                  </div>
                </ClipReveal>
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-[var(--text-muted)]">
                  <ImagePlus size={28} className="text-[var(--accent-primary)]" />
                  <span className="text-sm font-semibold text-[var(--text-primary)]">Upload Cover Image</span>
                  <span className="font-mono-tech text-[11px]">JPEG, PNG, WebP (Max 5 MB)</span>
                </div>
              )}
            </label>
            <input
              type="file"
              id="image-upload"
              accept="image/*"
              onChange={handleImageChange}
              className="hidden"
            />

            <FormInput
              id="tags"
              label="Topics / Tags"
              placeholder="Design, Engineering, Systems"
              value={formData.tags}
              onChange={handleInputChange}
              helperText="Separate multiple tags with commas"
            />

            {parsedTags.length > 0 && (
              <div className="mb-6 flex flex-wrap gap-1.5">
                {parsedTags.map((tag, i) => (
                  <span
                    key={`${tag}-${i}`}
                    className="rounded-full border border-[var(--border-hairline)] bg-[var(--bg-elevated)] px-2.5 py-0.5 font-mono-tech text-[11px] text-[var(--text-primary)]"
                  >
                    #{tag}
                  </span>
                ))}
              </div>
            )}

            <div className="border-t border-[var(--border-hairline)] pt-5">
              <ProgressMorphButton
                isLoading={isLoading}
                isSuccess={isSuccess}
                loadingText="Submitting…"
                className="w-full"
              >
                <Send size={15} /> Submit for Review
              </ProgressMorphButton>
              <p className="mt-3 text-center text-xs text-[var(--text-muted)]">
                New stories enter the moderation queue before appearing in the public archive.
              </p>
            </div>
          </div>
        </aside>
      </form>
    </motion.div>
  );
};

export default CreatePost;
