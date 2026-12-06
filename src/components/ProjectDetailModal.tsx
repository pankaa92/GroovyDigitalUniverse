import { ExternalLink, X } from 'lucide-react';
import { useEffect } from 'react';
import type { ProjectItem } from '../types/project';
import { ProjectThumbnail } from './ProjectThumbnail';

interface ProjectDetailModalProps {
  project: ProjectItem | null;
  onClose: () => void;
}

export function ProjectDetailModal({ project, onClose }: ProjectDetailModalProps) {
  useEffect(() => {
    if (!project) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#00101A]/85 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="max-w-2xl w-full rounded-xl border border-[#07506A] bg-[#002033] overflow-hidden shadow-[0_24px_64px_-12px_rgba(0,217,245,0.22)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative">
          <ProjectThumbnail
            src={project.thumbnailUrl}
            title={project.title}
            category={project.category}
            className="aspect-[16/9]"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close project details"
            className="absolute top-4 right-4 w-9 h-9 rounded-lg bg-[#001B2B]/85 hover:bg-[#002638] border border-[#07506A] hover:border-[#00D9F5] text-[#F0F8FF] flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 sm:p-8 space-y-5">
          <div className="flex items-center gap-2 text-xs font-medium text-[#00A9D6]">
            <span>{project.category}</span>
            {project.featured && (
              <>
                <span aria-hidden="true" className="text-[#07506A]">
                  ·
                </span>
                <span className="text-[#00D9F5]">Featured Build</span>
              </>
            )}
          </div>

          <h3 id="project-modal-title" className="font-display text-2xl font-bold text-[#00D9F5]">
            {project.title}
          </h3>

          <p className="text-sm sm:text-base text-[#A8BAC8] leading-relaxed">
            {project.description}
          </p>

          {project.tags.length > 0 && (
            <div className="pt-1 flex flex-wrap items-center gap-2">
              {project.tags.map((tag) => (
                <span
                  key={`modal-tag-${tag}`}
                  className="px-2.5 py-0.5 rounded bg-[#003B52] text-xs font-mono text-[#A8BAC8]"
                >
                  {tag}
                </span>
              ))}
            </div>
          )}

          <div className="pt-4 border-t border-[#07506A]/60 flex flex-wrap items-center justify-between gap-4">
            <span className="text-xs font-mono text-[#A8BAC8] truncate max-w-xs sm:max-w-sm">
              {project.url}
            </span>

            <a
              href={project.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#00D9F5] hover:bg-[#3CE6FF] text-sm font-semibold text-[#001B2B] transition-colors whitespace-nowrap shrink-0"
            >
              <span>Visit Website</span>
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
