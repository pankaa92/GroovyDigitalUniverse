import { ExternalLink, Link2 } from 'lucide-react';
import type { ProjectItem } from '../types/project';
import { ProjectThumbnail } from './ProjectThumbnail';

interface ProjectCardProps {
  project: ProjectItem;
  highlight?: boolean;
  onInspect?: (project: ProjectItem) => void;
}

export function ProjectCard({ project, highlight = false, onInspect }: ProjectCardProps) {
  return (
    <article
      className={`relative cursor-pointer group rounded-xl bg-[#002033] border border-[#07506A] hover:border-[#00D9F5] hover:-translate-y-1 hover:shadow-[0_14px_34px_-12px_rgba(0,217,245,0.28)] transition-[transform,border-color,box-shadow] duration-200 ease-out overflow-hidden flex flex-col ${
        highlight ? 'lg:flex-row' : ''
      }`}
    >
      {/* Stretched card link: makes thumbnail, title, and entire card clickable with one native link */}
      <a
        href={project.url}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={`Open ${project.title} website`}
        className="absolute inset-0 z-10 rounded-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D9F5]"
      />

      <div className={highlight ? 'lg:w-6/12 shrink-0' : 'w-full'}>
        <ProjectThumbnail
          src={project.thumbnailUrl}
          title={project.title}
          category={project.category}
          showCategoryBadge
          className={highlight ? 'aspect-[16/10] lg:aspect-auto lg:h-full min-h-[200px]' : 'aspect-[16/10]'}
        />
      </div>

      <div className={`p-4 sm:p-5 flex-1 flex flex-col justify-between gap-4 ${highlight ? 'lg:p-6' : ''}`}>
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <h3
              className={`font-display font-semibold text-[#00D9F5] group-hover:text-[#7CEEFF] transition-colors tracking-tight text-balance ${
                highlight ? 'text-xl sm:text-2xl' : 'text-base sm:text-lg'
              }`}
            >
              {project.title}
            </h3>
            {project.featured && (
              <span className="text-[10px] font-mono text-[#00A9D6] shrink-0">Featured</span>
            )}
          </div>

          <p className="text-xs sm:text-sm text-[#A8BAC8] leading-relaxed line-clamp-2">
            {project.description}
          </p>

          {project.tags.length > 0 && (
            <div className="pt-1 flex flex-wrap items-center gap-1.5">
              {project.tags.slice(0, 4).map((tag) => (
                <span
                  key={`${project.id}-tag-${tag}`}
                  className="px-2 py-0.5 rounded bg-[#003B52] text-[11px] font-mono text-[#A8BAC8]"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="flex items-center justify-between gap-3 pt-2.5 border-t border-[#07506A]/60">
          <a
            href={project.url}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="relative z-20 inline-flex items-center gap-1.5 text-xs sm:text-sm font-medium text-[#00D9F5] hover:text-[#7CEEFF] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D9F5] rounded"
          >
            <Link2 className="w-3.5 h-3.5" />
            <span>Visit Website</span>
            <ExternalLink className="w-3 h-3" />
          </a>

          {onInspect && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onInspect(project);
              }}
              className="relative z-20 px-2 py-1 text-xs font-medium text-[#A8BAC8] hover:text-[#00D9F5] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Details
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
