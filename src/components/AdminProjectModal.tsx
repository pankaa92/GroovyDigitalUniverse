import { ImagePlus, Loader2, Plus, Upload, X } from 'lucide-react';
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent } from 'react';
import { uploadProjectThumbnail } from '../lib/firebase';
import {
  CURATED_THUMBNAILS,
  PROJECT_CATEGORIES,
  PROJECT_CONSTRAINTS,
  type ProjectCategory,
  type ProjectFormInput,
  type ProjectItem,
} from '../types/project';
import { ProjectThumbnail } from './ProjectThumbnail';

interface AdminProjectModalProps {
  open: boolean;
  editingProject: ProjectItem | null;
  nextSortOrder: number;
  onClose: () => void;
  onSave: (data: ProjectFormInput, existing: ProjectItem | null) => Promise<void>;
}

export function AdminProjectModal({
  open,
  editingProject,
  nextSortOrder,
  onClose,
  onSave,
}: AdminProjectModalProps) {
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [category, setCategory] = useState<ProjectCategory>('Web Applications');
  const [description, setDescription] = useState('');
  const [thumbnailUrl, setThumbnailUrl] = useState('');
  const [tags, setTags] = useState<string[]>([]);
  const [tagDraft, setTagDraft] = useState('');
  const [featured, setFeatured] = useState(false);
  const [published, setPublished] = useState(true);
  const [sortOrder, setSortOrder] = useState(1);

  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    if (editingProject) {
      setTitle(editingProject.title);
      setUrl(editingProject.url);
      setCategory(editingProject.category);
      setDescription(editingProject.description);
      setThumbnailUrl(editingProject.thumbnailUrl);
      setTags(editingProject.tags);
      setFeatured(editingProject.featured);
      setPublished(editingProject.published);
      setSortOrder(editingProject.sortOrder);
    } else {
      setTitle('');
      setUrl('https://');
      setCategory('Web Applications');
      setDescription('');
      setThumbnailUrl('');
      setTags([]);
      setFeatured(false);
      setPublished(true);
      setSortOrder(nextSortOrder);
    }
    setTagDraft('');
    setError(null);
  }, [open, editingProject, nextSortOrder]);

  useEffect(() => {
    if (!open) return;
    const handleEsc = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape' && !saving) onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [open, saving, onClose]);

  if (!open) return null;

  const addTag = (raw: string) => {
    const clean = raw.trim().slice(0, PROJECT_CONSTRAINTS.TAG_MAX);
    if (!clean) return;
    if (tags.length >= PROJECT_CONSTRAINTS.TAGS_MAX_COUNT) {
      setError(`Maximum of ${PROJECT_CONSTRAINTS.TAGS_MAX_COUNT} technology tags allowed.`);
      return;
    }
    if (!tags.some((t) => t.toLowerCase() === clean.toLowerCase())) {
      setTags((prev) => [...prev, clean]);
    }
    setTagDraft('');
  };

  const handleTagKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addTag(tagDraft);
    }
  };

  const handleFileChange = async (file: File | undefined) => {
    if (!file) return;
    setError(null);
    setUploading(true);
    try {
      const uploadedUrl = await uploadProjectThumbnail(file);
      setThumbnailUrl(uploadedUrl);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to upload thumbnail image.');
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);

    const pendingTag = tagDraft.trim();
    const finalTags =
      pendingTag && tags.length < PROJECT_CONSTRAINTS.TAGS_MAX_COUNT
        ? [...tags, pendingTag.slice(0, PROJECT_CONSTRAINTS.TAG_MAX)]
        : tags;

    const payload: ProjectFormInput = {
      title: title.trim(),
      description: description.trim(),
      url: url.trim(),
      category,
      tags: finalTags,
      thumbnailUrl: thumbnailUrl.trim(),
      featured,
      published,
      sortOrder,
    };

    if (!payload.title) {
      setError('Please enter a project title.');
      return;
    }
    if (!PROJECT_CONSTRAINTS.URL_PATTERN.test(payload.url) || payload.url.length < 8) {
      setError('Website URL must start with https:// or http://.');
      return;
    }
    if (!payload.description) {
      setError('Please enter a short project description.');
      return;
    }

    setSaving(true);
    try {
      await onSave(payload, editingProject);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save project.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="admin-project-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#001B2B]/85 backdrop-blur-sm overflow-y-auto"
      onClick={() => {
        if (!saving) onClose();
      }}
    >
      <div
        className="max-w-3xl w-full rounded-2xl border border-[#07506A] bg-[#002033] shadow-[0_24px_70px_-15px_rgba(0,12,24,0.95)] my-8 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-5 border-b border-[#07506A]/70 flex items-center justify-between gap-4">
          <h2 id="admin-project-modal-title" className="font-display text-xl font-semibold text-[#F0F8FF]">
            {editingProject ? 'Edit Website' : 'Add New Website'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            aria-label="Close modal"
            className="w-9 h-9 rounded-lg border border-[#07506A] bg-[#002638] text-[#A8BAC8] hover:text-[#F0F8FF] hover:border-[#00D9F5] flex items-center justify-center cursor-pointer transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="p-6 space-y-6 max-h-[82vh] overflow-y-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-2">
              <label htmlFor="proj-title" className="block text-xs font-medium text-[#A8BAC8]">
                Project Name *
              </label>
              <input
                id="proj-title"
                type="text"
                maxLength={PROJECT_CONSTRAINTS.TITLE_MAX}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Aether AI Studio"
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#001B2B] border border-[#07506A] focus:border-[#00D9F5] focus:outline-none text-sm text-[#F0F8FF] placeholder:text-[#A8BAC8]/50"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="proj-category" className="block text-xs font-medium text-[#A8BAC8]">
                Category *
              </label>
              <select
                id="proj-category"
                value={category}
                onChange={(e) => setCategory(e.target.value as ProjectCategory)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#001B2B] border border-[#07506A] focus:border-[#00D9F5] focus:outline-none text-sm text-[#F0F8FF]"
              >
                {PROJECT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
            <div className="md:col-span-9 space-y-2">
              <label htmlFor="proj-url" className="block text-xs font-medium text-[#A8BAC8]">
                Website URL *
              </label>
              <input
                id="proj-url"
                type="url"
                maxLength={PROJECT_CONSTRAINTS.URL_MAX}
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="https://your-project.com"
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#001B2B] border border-[#07506A] focus:border-[#00D9F5] focus:outline-none text-sm text-[#F0F8FF] placeholder:text-[#A8BAC8]/50 font-mono"
              />
            </div>

            <div className="md:col-span-3 space-y-2">
              <label htmlFor="proj-order" className="block text-xs font-medium text-[#A8BAC8]">
                Display Order
              </label>
              <input
                id="proj-order"
                type="number"
                min={0}
                max={PROJECT_CONSTRAINTS.SORT_MAX}
                value={sortOrder}
                onChange={(e) => setSortOrder(Number(e.target.value) || 0)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#001B2B] border border-[#07506A] focus:border-[#00D9F5] focus:outline-none text-sm text-[#F0F8FF] font-mono tabular-nums"
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label htmlFor="proj-desc" className="block text-xs font-medium text-[#A8BAC8]">
                Short Description *
              </label>
              <span className="text-xs font-mono text-[#A8BAC8]/70 tabular-nums">
                {description.length}/{PROJECT_CONSTRAINTS.DESCRIPTION_MAX}
              </span>
            </div>
            <textarea
              id="proj-desc"
              rows={3}
              maxLength={PROJECT_CONSTRAINTS.DESCRIPTION_MAX}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Summarize what this website or application does..."
              className="w-full px-3.5 py-2.5 rounded-lg bg-[#001B2B] border border-[#07506A] focus:border-[#00D9F5] focus:outline-none text-sm text-[#F0F8FF] placeholder:text-[#A8BAC8]/50 resize-y"
            />
          </div>

          {/* Technology Tags */}
          <div className="space-y-2.5">
            <label htmlFor="proj-tags" className="block text-xs font-medium text-[#A8BAC8]">
              Technology Tags ({tags.length}/{PROJECT_CONSTRAINTS.TAGS_MAX_COUNT})
            </label>
            <div className="flex items-center gap-2">
              <input
                id="proj-tags"
                type="text"
                maxLength={PROJECT_CONSTRAINTS.TAG_MAX}
                value={tagDraft}
                onChange={(e) => setTagDraft(e.target.value)}
                onKeyDown={handleTagKeyDown}
                placeholder="Type a tag (e.g. React, Next.js) and press Enter"
                className="flex-1 px-3.5 py-2 rounded-lg bg-[#001B2B] border border-[#07506A] focus:border-[#00D9F5] focus:outline-none text-sm text-[#F0F8FF] placeholder:text-[#A8BAC8]/50"
              />
              <button
                type="button"
                onClick={() => addTag(tagDraft)}
                className="px-3.5 py-2 rounded-lg border border-[#07506A] bg-[#002638] hover:border-[#00D9F5] text-xs font-medium text-[#F0F8FF] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors"
              >
                <Plus className="w-3.5 h-3.5 text-[#00D9F5]" />
                <span>Add</span>
              </button>
            </div>
            {tags.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 pt-1">
                {tags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#003B52] border border-[#07506A]/60 text-xs font-mono text-[#F0F8FF]"
                  >
                    <span>{tag}</span>
                    <button
                      type="button"
                      aria-label={`Remove ${tag}`}
                      onClick={() => setTags((prev) => prev.filter((t) => t !== tag))}
                      className="text-[#A8BAC8] hover:text-[#00D9F5] cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Thumbnail Upload + URL + Presets */}
          <div className="space-y-3 pt-2 border-t border-[#07506A]/60">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="proj-thumb" className="block text-xs font-medium text-[#A8BAC8]">
                Project Thumbnail Image
              </label>

              <div className="flex items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="hidden"
                  onChange={(e) => {
                    void handleFileChange(e.target.files?.[0]);
                    e.target.value = '';
                  }}
                />
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#002638] hover:bg-[#003B52] border border-[#07506A] hover:border-[#00D9F5] text-xs font-medium text-[#F0F8FF] transition-colors cursor-pointer disabled:opacity-60"
                >
                  {uploading ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-[#00D9F5]" />
                  ) : (
                    <Upload className="w-3.5 h-3.5 text-[#00D9F5]" />
                  )}
                  <span>{uploading ? 'Uploading...' : 'Upload Image File'}</span>
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
              <div className="md:col-span-7 space-y-3">
                <div className="flex items-center gap-2">
                  <input
                    id="proj-thumb"
                    type="text"
                    maxLength={PROJECT_CONSTRAINTS.THUMBNAIL_MAX}
                    value={thumbnailUrl}
                    onChange={(e) => setThumbnailUrl(e.target.value)}
                    placeholder="https://... or leave blank to auto-match category image"
                    className="flex-1 px-3.5 py-2 rounded-lg bg-[#001B2B] border border-[#07506A] focus:border-[#00D9F5] focus:outline-none text-xs text-[#F0F8FF] placeholder:text-[#A8BAC8]/50 font-mono"
                  />
                  {thumbnailUrl && (
                    <button
                      type="button"
                      onClick={() => setThumbnailUrl('')}
                      className="px-2.5 py-2 rounded-lg border border-[#07506A] bg-[#002638] hover:border-[#00D9F5] text-[11px] font-medium text-[#A8BAC8] hover:text-[#00D9F5] whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                    >
                      Auto
                    </button>
                  )}
                </div>

                <div className="space-y-2">
                  <div className="text-[11px] text-[#A8BAC8] flex items-center gap-1.5">
                    <ImagePlus className="w-3.5 h-3.5 text-[#00D9F5]" />
                    <span>Choose a category-specific thumbnail or backdrop preset:</span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-60 overflow-y-auto pr-1">
                    {[
                      ...CURATED_THUMBNAILS.filter((p) => p.category === category),
                      ...CURATED_THUMBNAILS.filter((p) => Boolean(p.category) && p.category !== category),
                    ].map((preset) => {
                      const isSelected = thumbnailUrl === preset.url;
                      const isCategoryMatch = preset.category === category;
                      return (
                        <button
                          key={preset.url}
                          type="button"
                          onClick={() => setThumbnailUrl(preset.url)}
                          className={`group/preset relative rounded-lg overflow-hidden border text-left transition-colors cursor-pointer ${
                            isSelected
                              ? 'border-[#00D9F5] ring-1 ring-[#00D9F5]'
                              : isCategoryMatch
                                ? 'border-[#00A9D6]/85 hover:border-[#00D9F5]'
                                : 'border-[#07506A] hover:border-[#00D9F5]/80'
                          }`}
                        >
                          <img
                            src={preset.url}
                            alt={preset.label}
                            referrerPolicy="no-referrer"
                            className="w-full aspect-[4/3] object-cover"
                          />
                          <div className="px-2 py-1 bg-[#001B2B]/95 border-t border-[#07506A]/60 flex items-center justify-between gap-1">
                            <span className="text-[10px] font-medium text-[#F0F8FF] truncate">
                              {preset.label}
                            </span>
                            {isCategoryMatch && (
                              <span className="text-[9px] font-mono text-[#00D9F5] shrink-0">
                                Match
                              </span>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  <div className="grid grid-cols-4 gap-2 pt-1">
                    {CURATED_THUMBNAILS.filter((preset) => !preset.category).map((preset) => (
                      <button
                        key={preset.url}
                        type="button"
                        title={preset.label}
                        onClick={() => setThumbnailUrl(preset.url)}
                        className={`rounded-lg overflow-hidden border text-left transition-colors cursor-pointer ${
                          thumbnailUrl === preset.url
                            ? 'border-[#00D9F5] ring-1 ring-[#00D9F5]'
                            : 'border-[#07506A] hover:border-[#00D9F5]/80'
                        }`}
                      >
                        <img
                          src={preset.url}
                          alt={preset.label}
                          referrerPolicy="no-referrer"
                          className="w-full aspect-[4/3] object-cover"
                        />
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="md:col-span-5 space-y-1.5">
                <div className="rounded-xl overflow-hidden border border-[#07506A]">
                  <ProjectThumbnail
                    src={thumbnailUrl}
                    title={title || 'Project Preview'}
                    category={category}
                    showCategoryBadge
                    className="aspect-[4/3]"
                  />
                </div>
                <p className="text-[11px] text-[#A8BAC8]/80 text-center">
                  {thumbnailUrl ? 'Using selected thumbnail' : `Auto-matched to ${category}`}
                </p>
              </div>
            </div>
          </div>

          {/* Toggles: Featured & Published */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[#07506A]/60">
            <label className="flex items-center justify-between gap-4 p-3.5 rounded-xl border border-[#07506A] bg-[#001B2B] cursor-pointer">
              <div>
                <div className="text-sm font-medium text-[#F0F8FF]">Featured Project</div>
                <div className="text-xs text-[#A8BAC8]">Highlight in the Featured section</div>
              </div>
              <input
                type="checkbox"
                checked={featured}
                onChange={(e) => setFeatured(e.target.checked)}
                className="w-4 h-4 accent-[#00D9F5] cursor-pointer"
              />
            </label>

            <label className="flex items-center justify-between gap-4 p-3.5 rounded-xl border border-[#07506A] bg-[#001B2B] cursor-pointer">
              <div>
                <div className="text-sm font-medium text-[#F0F8FF]">Published</div>
                <div className="text-xs text-[#A8BAC8]">Visible to public visitors</div>
              </div>
              <input
                type="checkbox"
                checked={published}
                onChange={(e) => setPublished(e.target.checked)}
                className="w-4 h-4 accent-[#00D9F5] cursor-pointer"
              />
            </label>
          </div>

          {error && (
            <p role="alert" className="text-xs text-rose-300 bg-rose-950/40 border border-rose-500/40 rounded-lg px-3.5 py-2.5">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-3 pt-2 border-t border-[#07506A]/60">
            <button
              type="button"
              disabled={saving}
              onClick={onClose}
              className="px-4 py-2 rounded-lg border border-[#07506A] bg-[#002638] hover:border-[#00D9F5] text-sm font-medium text-[#F0F8FF] transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || uploading}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-lg bg-[#00D9F5] hover:bg-[#3CE6FF] disabled:opacity-60 text-sm font-semibold text-[#001B2B] shadow-[0_0_16px_rgba(0,217,245,0.28)] transition-colors cursor-pointer"
            >
              {saving && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{editingProject ? 'Save Changes' : 'Add Website'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
