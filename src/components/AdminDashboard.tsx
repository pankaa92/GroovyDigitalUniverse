import type { User } from 'firebase/auth';
import { signInWithPopup, signOut } from 'firebase/auth';
import {
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  Loader2,
  LogIn,
  LogOut,
  Plus,
  Search,
  Sparkles,
  Star,
  Trash2,
} from 'lucide-react';
import { useState } from 'react';
import {
  auth,
  createProject,
  deleteProject,
  googleProvider,
  seedStarterProjects,
  updateProject,
} from '../lib/firebase';
import {
  FILTER_CATEGORIES,
  type CategoryFilter,
  type ProjectFormInput,
  type ProjectItem,
} from '../types/project';
import { AdminProjectModal } from './AdminProjectModal';
import { ProjectThumbnail } from './ProjectThumbnail';

interface AdminDashboardProps {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  projects: ProjectItem[];
  loading: boolean;
  error: string | null;
  onBackToPublic: () => void;
}

export function AdminDashboard({
  user,
  authReady,
  isAdmin,
  projects,
  loading,
  error,
  onBackToPublic,
}: AdminDashboardProps) {
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('All Projects');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<ProjectItem | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<ProjectItem | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [seeding, setSeeding] = useState(false);

  const handleSignIn = async () => {
    setAuthError(null);
    setAuthBusy(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Google sign-in failed.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleSignOut = async () => {
    setAuthError(null);
    await signOut(auth);
  };

  const handleSaveProject = async (data: ProjectFormInput, existing: ProjectItem | null) => {
    setActionError(null);
    if (existing) {
      await updateProject(existing.id, data, existing);
    } else {
      await createProject(data);
    }
  };

  const handleTogglePublished = async (project: ProjectItem) => {
    setActionError(null);
    try {
      await updateProject(project.id, { published: !project.published }, project);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to update publish status.');
    }
  };

  const handleToggleFeatured = async (project: ProjectItem) => {
    setActionError(null);
    try {
      await updateProject(project.id, { featured: !project.featured }, project);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to update featured status.');
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmDelete) return;
    setDeleting(true);
    setActionError(null);
    try {
      await deleteProject(confirmDelete.id);
      setConfirmDelete(null);
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to delete project.');
    } finally {
      setDeleting(false);
    }
  };

  const handleSeedStarter = async () => {
    setSeeding(true);
    setActionError(null);
    try {
      await seedStarterProjects();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to load starter projects.');
    } finally {
      setSeeding(false);
    }
  };

  if (!authReady) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center p-6">
        <div className="flex items-center gap-3 text-sm text-[#A8BAC8]">
          <Loader2 className="w-5 h-5 animate-spin text-[#00D9F5]" />
          <span>Verifying session...</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-[75vh] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-[#002033]/95 rounded-2xl border border-[#07506A] p-8 space-y-6 text-center shadow-[0_24px_60px_-20px_rgba(0,12,24,0.9)]">
          <div className="space-y-2">
            <p className="text-xs font-medium text-[#00D9F5]">Account Login</p>
            <h1 className="font-display text-2xl font-semibold text-[#F0F8FF]">
              Sign in with Google
            </h1>
            <p className="text-sm text-[#A8BAC8] leading-relaxed">
              Authorized administrators can sign in to manage Groovy Digital Universe. Visitors can
              explore the portfolio freely without logging in.
            </p>
          </div>

          {authError && (
            <p role="alert" className="text-xs text-rose-300 bg-rose-950/40 border border-rose-500/40 rounded-lg p-3">
              {authError}
            </p>
          )}

          <div className="space-y-3">
            <button
              type="button"
              disabled={authBusy}
              onClick={handleSignIn}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-lg bg-[#00D9F5] hover:bg-[#3CE6FF] disabled:opacity-60 text-sm font-semibold text-[#001B2B] shadow-[0_0_18px_rgba(0,217,245,0.28)] transition-colors cursor-pointer"
            >
              {authBusy ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <LogIn className="w-4 h-4" />
              )}
              <span>Login with Google</span>
            </button>

            <button
              type="button"
              onClick={onBackToPublic}
              className="w-full px-5 py-2.5 rounded-lg border border-[#07506A] bg-[#002638]/70 hover:border-[#00D9F5] hover:bg-[#002638] text-sm font-medium text-[#A8BAC8] hover:text-[#F0F8FF] transition-colors cursor-pointer"
            >
              Explore Public Portfolio
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-[75vh] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-[#002033]/95 rounded-2xl border border-[#07506A] p-8 space-y-5 text-center shadow-[0_24px_60px_-20px_rgba(0,12,24,0.9)]">
          <div className="space-y-2">
            <p className="text-xs font-medium text-[#00D9F5]">Explorer Account</p>
            <h1 className="font-display text-2xl font-semibold text-[#F0F8FF]">
              Admin Dashboard Restricted
            </h1>
          </div>
          <p className="text-sm text-[#A8BAC8] leading-relaxed">
            You are signed in as <span className="font-mono text-[#F0F8FF]">{user.email}</span>{' '}
            with standard explorer access. Only authorized administrators can open the Admin
            Dashboard.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
            <button
              type="button"
              onClick={onBackToPublic}
              className="px-5 py-2.5 rounded-lg bg-[#00D9F5] hover:bg-[#3CE6FF] text-sm font-semibold text-[#001B2B] cursor-pointer"
            >
              Explore Portfolio
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#002638] border border-[#07506A] hover:border-[#00D9F5] text-sm font-medium text-[#F0F8FF] cursor-pointer"
            >
              <LogOut className="w-4 h-4 text-[#00D9F5]" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const publishedCount = projects.filter((p) => p.published).length;
  const draftCount = projects.length - publishedCount;
  const featuredCount = projects.filter((p) => p.featured).length;

  const q = searchQuery.trim().toLowerCase();
  const filtered = projects.filter((p) => {
    const matchesCat = categoryFilter === 'All Projects' || p.category === categoryFilter;
    if (!matchesCat) return false;
    if (!q) return true;
    return (
      p.title.toLowerCase().includes(q) ||
      p.description.toLowerCase().includes(q) ||
      p.tags.some((t) => t.toLowerCase().includes(q))
    );
  });

  const nextSortOrder =
    projects.length > 0 ? Math.max(...projects.map((p) => p.sortOrder)) + 1 : 1;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#07506A]/70">
        <div>
          <p className="text-xs font-medium text-[#00D9F5]">Admin Console</p>
          <h1 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-[#F0F8FF]">
            Manage Digital Universe
          </h1>
          <p className="mt-1 text-xs font-mono text-[#A8BAC8]">
            Signed in as {user.email}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {projects.length === 0 && !loading && (
            <button
              type="button"
              disabled={seeding}
              onClick={handleSeedStarter}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#07506A] bg-[#002638] hover:border-[#00D9F5] hover:bg-[#003B52] text-sm font-medium text-[#00D9F5] transition-colors cursor-pointer disabled:opacity-60"
            >
              {seeding ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Sparkles className="w-4 h-4" />
              )}
              <span>Load 6 Starter Projects</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              setEditingProject(null);
              setModalOpen(true);
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#00D9F5] hover:bg-[#3CE6FF] text-sm font-semibold text-[#001B2B] shadow-[0_0_18px_rgba(0,217,245,0.25)] transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Website</span>
          </button>

          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#07506A] bg-[#002638]/70 hover:border-[#00D9F5] hover:bg-[#002638] text-sm font-medium text-[#A8BAC8] hover:text-[#F0F8FF] transition-colors cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#002033]/90 rounded-xl border border-[#07506A] p-5">
          <div className="text-xs text-[#A8BAC8]">Total Websites</div>
          <div className="mt-1.5 font-display text-2xl font-semibold text-[#F0F8FF] font-mono tabular-nums">
            {projects.length}
          </div>
        </div>
        <div className="bg-[#002033]/90 rounded-xl border border-[#07506A] p-5">
          <div className="text-xs text-[#A8BAC8]">Published Live</div>
          <div className="mt-1.5 font-display text-2xl font-semibold text-[#00D9F5] font-mono tabular-nums">
            {publishedCount}
          </div>
        </div>
        <div className="bg-[#002033]/90 rounded-xl border border-[#07506A] p-5">
          <div className="text-xs text-[#A8BAC8]">Unpublished Drafts</div>
          <div className="mt-1.5 font-display text-2xl font-semibold text-[#F0F8FF] font-mono tabular-nums">
            {draftCount}
          </div>
        </div>
        <div className="bg-[#002033]/90 rounded-xl border border-[#07506A] p-5">
          <div className="text-xs text-[#A8BAC8]">Featured</div>
          <div className="mt-1.5 font-display text-2xl font-semibold text-[#00A9D6] font-mono tabular-nums">
            {featuredCount}
          </div>
        </div>
      </div>

      {(error || actionError) && (
        <div role="alert" className="rounded-xl border border-rose-500/40 bg-rose-950/30 p-4 text-sm text-rose-200">
          {actionError || error}
        </div>
      )}

      {/* Search & Category Filter */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {FILTER_CATEGORIES.map((cat) => {
            const active = categoryFilter === cat;
            return (
              <button
                key={`admin-cat-${cat}`}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#00D9F5] text-[#001B2B] font-semibold shadow-[0_0_12px_rgba(0,217,245,0.28)]'
                    : 'bg-[#002638] text-[#A8BAC8] border border-[#07506A] hover:border-[#00D9F5] hover:text-[#F0F8FF]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="w-4 h-4 text-[#00A9D6] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter admin list..."
            className="w-full pl-10 pr-4 py-2 rounded-lg bg-[#002638] border border-[#07506A] focus:border-[#00D9F5] focus:outline-none text-sm text-[#F0F8FF] placeholder:text-[#A8BAC8]/60"
          />
        </div>
      </div>

      {/* Projects Management List */}
      {loading ? (
        <div className="py-12 flex items-center justify-center gap-3 text-sm text-[#A8BAC8]">
          <Loader2 className="w-5 h-5 animate-spin text-[#00D9F5]" />
          <span>Loading projects...</span>
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-[#002033]/90 rounded-2xl border border-[#07506A] p-12 text-center space-y-3">
          <h2 className="font-display text-lg font-semibold text-[#F0F8FF]">No websites found</h2>
          <p className="text-sm text-[#A8BAC8]">
            {projects.length === 0
              ? 'Click "Add Website" or "Load 6 Starter Projects" to get started.'
              : 'No projects match your current search or category filter.'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((project) => (
            <div
              key={project.id}
              className="bg-[#002033]/95 rounded-xl border border-[#07506A] hover:border-[#00D9F5]/80 p-4 flex flex-col md:flex-row md:items-center justify-between gap-4 transition-colors"
            >
              <div className="flex items-start sm:items-center gap-4 min-w-0">
                <div className="w-24 sm:w-28 shrink-0 rounded-lg overflow-hidden border border-[#07506A]">
                  <ProjectThumbnail
                    src={project.thumbnailUrl}
                    title={project.title}
                    category={project.category}
                    className="aspect-[4/3]"
                  />
                </div>

                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#A8BAC8]">
                    <span className="text-[#00D9F5] font-medium">{project.category}</span>
                    <span aria-hidden="true">·</span>
                    <span className={project.published ? 'text-emerald-300' : 'text-amber-300'}>
                      {project.published ? 'Published' : 'Draft'}
                    </span>
                    {project.featured && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#00D9F5]">Featured</span>
                      </>
                    )}
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">Order {project.sortOrder}</span>
                  </div>

                  <h3 className="font-display text-base sm:text-lg font-semibold text-[#F0F8FF] truncate">
                    {project.title}
                  </h3>

                  <p className="text-xs text-[#A8BAC8] line-clamp-1">{project.description}</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => handleToggleFeatured(project)}
                  title={project.featured ? 'Remove from Featured' : 'Mark as Featured'}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                    project.featured
                      ? 'border-[#00D9F5] bg-[#003B52] text-[#00D9F5]'
                      : 'border-[#07506A] bg-[#002638]/70 text-[#A8BAC8] hover:border-[#00D9F5] hover:text-[#F0F8FF]'
                  }`}
                >
                  <Star className="w-3.5 h-3.5" />
                  <span>{project.featured ? 'Featured' : 'Feature'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => handleTogglePublished(project)}
                  title={project.published ? 'Unpublish to Draft' : 'Publish Live'}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                    project.published
                      ? 'border-emerald-500/40 bg-emerald-950/50 text-emerald-200'
                      : 'border-amber-400/40 bg-amber-950/40 text-amber-200'
                  }`}
                >
                  {project.published ? (
                    <>
                      <Eye className="w-3.5 h-3.5" />
                      <span>Published</span>
                    </>
                  ) : (
                    <>
                      <EyeOff className="w-3.5 h-3.5" />
                      <span>Draft</span>
                    </>
                  )}
                </button>

                <a
                  href={project.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Open ${project.title}`}
                  className="p-2 rounded-lg border border-[#07506A] bg-[#002638]/70 text-[#A8BAC8] hover:text-[#00D9F5] hover:border-[#00D9F5] transition-colors"
                >
                  <ExternalLink className="w-4 h-4" />
                </a>

                <button
                  type="button"
                  onClick={() => {
                    setEditingProject(project);
                    setModalOpen(true);
                  }}
                  aria-label={`Edit ${project.title}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#07506A] bg-[#002638]/70 hover:border-[#00D9F5] text-xs font-medium text-[#F0F8FF] transition-colors cursor-pointer"
                >
                  <Edit3 className="w-3.5 h-3.5 text-[#00D9F5]" />
                  <span>Edit</span>
                </button>

                <button
                  type="button"
                  onClick={() => setConfirmDelete(project)}
                  aria-label={`Delete ${project.title}`}
                  className="p-2 rounded-lg border border-[#07506A] bg-[#002638]/70 hover:border-rose-500/60 text-[#A8BAC8] hover:text-rose-300 hover:bg-rose-500/10 transition-colors cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Modal */}
      <AdminProjectModal
        open={modalOpen}
        editingProject={editingProject}
        nextSortOrder={nextSortOrder}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveProject}
      />

      {/* Delete Confirmation Modal */}
      {confirmDelete && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#001B2B]/85 backdrop-blur-sm"
          onClick={() => {
            if (!deleting) setConfirmDelete(null);
          }}
        >
          <div
            className="max-w-md w-full rounded-2xl border border-[#07506A] bg-[#002033] p-6 space-y-5 shadow-[0_24px_60px_-20px_rgba(0,12,24,0.9)]"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-display text-lg font-semibold text-[#F0F8FF]">Delete Website?</h3>
            <p className="text-sm text-[#A8BAC8] leading-relaxed">
              This will permanently remove <span className="font-semibold text-[#F0F8FF]">{confirmDelete.title}</span>{' '}
              from Groovy Digital Universe.
            </p>
            <div className="flex items-center justify-end gap-3">
              <button
                type="button"
                disabled={deleting}
                onClick={() => setConfirmDelete(null)}
                className="px-4 py-2 rounded-lg border border-[#07506A] bg-[#002638] text-sm font-medium text-[#F0F8FF] hover:border-[#00D9F5] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={handleConfirmDelete}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-sm font-medium text-white cursor-pointer"
              >
                {deleting && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>Delete</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
