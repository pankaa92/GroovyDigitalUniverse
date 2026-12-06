import { Search, X } from 'lucide-react';
import { useState } from 'react';
import {
  FILTER_CATEGORIES,
  type CategoryFilter,
  type ProjectItem,
} from '../types/project';
import { ProjectCard } from './ProjectCard';

type SortOption = 'curated' | 'newest' | 'alpha';

interface ProjectsSectionProps {
  projects: ProjectItem[];
  loading: boolean;
  error: string | null;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  selectedCategory: CategoryFilter;
  onCategoryChange: (category: CategoryFilter) => void;
  isAdmin: boolean;
  onInspectProject: (project: ProjectItem) => void;
  onOpenAdmin: () => void;
}

export function ProjectsSection({
  projects,
  loading,
  error,
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  isAdmin,
  onInspectProject,
  onOpenAdmin,
}: ProjectsSectionProps) {
  const [sortBy, setSortBy] = useState<SortOption>('curated');

  const featuredProjects = projects.filter((p) => p.featured);

  const normalizedQuery = searchQuery.trim().toLowerCase();
  const filteredProjects = projects
    .filter((project) => {
      const matchesCategory =
        selectedCategory === 'All Projects' || project.category === selectedCategory;
      if (!matchesCategory) return false;
      if (!normalizedQuery) return true;
      return (
        project.title.toLowerCase().includes(normalizedQuery) ||
        project.description.toLowerCase().includes(normalizedQuery) ||
        project.category.toLowerCase().includes(normalizedQuery) ||
        project.tags.some((t) => t.toLowerCase().includes(normalizedQuery))
      );
    })
    .sort((a, b) => {
      if (sortBy === 'newest') return b.createdAtMs - a.createdAtMs;
      if (sortBy === 'alpha') return a.title.localeCompare(b.title);
      return a.sortOrder - b.sortOrder || b.createdAtMs - a.createdAtMs;
    });

  return (
    <div className="space-y-14 py-8">
      {/* Featured Projects Section */}
      {featuredProjects.length > 0 && (
        <section id="featured" className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 scroll-mt-24">
          <div className="flex flex-col items-center text-center mb-8">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#F0F8FF]">
              Featured{' '}
              <span className="text-[#00D9F5] drop-shadow-[0_0_14px_rgba(0,217,245,0.45)]">
                Projects
              </span>
            </h2>
            <div
              aria-hidden="true"
              className="mt-2.5 h-[3px] w-16 rounded-full bg-[#00D9F5] shadow-[0_0_12px_#00D9F5]"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {featuredProjects.map((project) => (
              <ProjectCard
                key={`featured-${project.id}`}
                project={project}
                onInspect={onInspectProject}
              />
            ))}
          </div>
        </section>
      )}

      {/* Full Directory & Discovery Grid */}
      <section id="projects" className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 scroll-mt-24">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-6">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#F0F8FF]">
              {selectedCategory === 'All Projects' ? (
                <>
                  Project{' '}
                  <span className="text-[#00D9F5] drop-shadow-[0_0_14px_rgba(0,217,245,0.4)]">
                    Directory
                  </span>
                </>
              ) : (
                <span className="text-[#00D9F5] drop-shadow-[0_0_14px_rgba(0,217,245,0.4)]">
                  {selectedCategory}
                </span>
              )}
            </h2>
            <div
              aria-hidden="true"
              className="mt-2 h-[3px] w-14 rounded-full bg-[#00D9F5] shadow-[0_0_10px_#00D9F5]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className="text-xs font-mono text-[#A8BAC8] tabular-nums whitespace-nowrap mr-1">
              {filteredProjects.length} of {projects.length} website
              {projects.length === 1 ? '' : 's'}
            </span>

            <div className="relative flex-1 sm:flex-initial sm:w-64">
              <Search className="w-4 h-4 text-[#00A9D6] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => onSearchChange(e.target.value)}
                placeholder="Search projects or stack..."
                aria-label="Search projects by name or technology"
                className="w-full pl-10 pr-9 py-2 rounded-lg bg-[#002638] border border-[#07506A] focus:border-[#00D9F5] focus:outline-none text-sm text-[#F0F8FF] placeholder:text-[#A8BAC8]/60 transition-colors"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => onSearchChange('')}
                  aria-label="Clear search"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#A8BAC8] hover:text-[#00D9F5] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>

            <select
              aria-label="Sort projects"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="px-3 py-2 rounded-lg bg-[#002638] border border-[#07506A] focus:border-[#00D9F5] focus:outline-none text-xs sm:text-sm text-[#F0F8FF] cursor-pointer"
            >
              <option value="curated">Curated Order</option>
              <option value="newest">Newest First</option>
              <option value="alpha">A to Z</option>
            </select>
          </div>
        </div>

        {/* Chamfered Cyberpunk Category Filter Tabs */}
        <div
          role="tablist"
          aria-label="Project categories"
          className="flex flex-wrap items-center gap-2.5 pb-7 border-b border-[#07506A]/60"
        >
          {FILTER_CATEGORIES.map((category) => {
            const active = selectedCategory === category;
            return (
              <div
                key={category}
                className={`chamfer-tab p-[1px] transition-colors ${
                  active
                    ? 'bg-[#00D9F5] shadow-[0_0_16px_rgba(0,217,245,0.3)]'
                    : 'bg-[#07506A] hover:bg-[#00D9F5]'
                }`}
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onCategoryChange(category)}
                  className={`chamfer-tab px-4 py-1.5 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none ${
                    active
                      ? 'bg-[#00D9F5] text-[#001B2B] font-semibold'
                      : 'bg-[#001B2B] text-[#A8BAC8] hover:text-[#F0F8FF]'
                  }`}
                >
                  {category}
                </button>
              </div>
            );
          })}
        </div>

        {/* Loading, Error, Empty, or 3-Column Cyber Grid */}
        {loading ? (
          <div className="pt-6 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {[0, 1, 2].map((idx) => (
              <div
                key={idx}
                className="rounded-xl border border-[#07506A] bg-[#002033] overflow-hidden animate-pulse"
              >
                <div className="aspect-[16/10] bg-[#002638]" />
                <div className="p-5 space-y-2.5">
                  <div className="h-4 w-40 bg-[#003B52] rounded" />
                  <div className="h-10 w-full bg-[#002638] rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="mt-8 rounded-xl border border-rose-500/40 bg-rose-950/20 p-8 text-center space-y-3">
            <h3 className="font-display text-lg font-semibold text-[#F0F8FF]">
              Unable to load projects
            </h3>
            <p className="text-sm text-rose-200 max-w-lg mx-auto">{error}</p>
          </div>
        ) : projects.length === 0 ? (
          <div className="mt-8 rounded-xl border border-[#07506A] bg-[#002033] p-12 text-center space-y-4">
            <h3 className="font-display text-xl font-semibold text-[#F0F8FF]">
              No websites published yet
            </h3>
            <p className="text-sm text-[#A8BAC8] max-w-md mx-auto">
              {isAdmin
                ? 'Open the Admin Dashboard to add your first website or load starter showcase projects into your directory.'
                : 'New projects and web launches will appear here shortly.'}
            </p>
            {isAdmin && (
              <button
                type="button"
                onClick={onOpenAdmin}
                className="px-5 py-2.5 rounded-full bg-[#00D9F5] hover:bg-[#3CE6FF] text-sm font-semibold text-[#001B2B] transition-colors cursor-pointer"
              >
                Open Admin Dashboard
              </button>
            )}
          </div>
        ) : filteredProjects.length === 0 ? (
          <div className="mt-8 rounded-xl border border-[#07506A] bg-[#002033] p-10 text-center space-y-4">
            <h3 className="font-display text-lg font-semibold text-[#F0F8FF]">
              No matching websites found
            </h3>
            <p className="text-sm text-[#A8BAC8]">
              Try adjusting your search query or switching back to All Projects.
            </p>
            <button
              type="button"
              onClick={() => {
                onSearchChange('');
                onCategoryChange('All Projects');
              }}
              className="px-4 py-2 rounded-lg border border-[#07506A] hover:border-[#00D9F5] text-xs font-medium text-[#F0F8FF] transition-colors cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="pt-6 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {filteredProjects.map((project) => (
              <ProjectCard
                key={project.id}
                project={project}
                onInspect={onInspectProject}
              />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
