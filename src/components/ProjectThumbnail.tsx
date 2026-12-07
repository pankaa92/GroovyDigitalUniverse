import { useState } from 'react';
import { getCategoryFallbackThumbnail, type ProjectCategory } from '../types/project';

interface ProjectThumbnailProps {
  src: string;
  title: string;
  category: ProjectCategory;
  className?: string;
  showCategoryBadge?: boolean;
}

export function ProjectThumbnail({
  src,
  title,
  category,
  className = '',
  showCategoryBadge = false,
}: ProjectThumbnailProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const resolvedSrc = src.trim() || getCategoryFallbackThumbnail(category, title);

  if (resolvedSrc && failedSrc !== resolvedSrc) {
    return (
      <div className={`relative overflow-hidden bg-[#001B2B] ${className}`}>
        <img
          src={resolvedSrc}
          alt={`${title} preview`}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setFailedSrc(resolvedSrc)}
          className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.04]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#002033]/85 via-transparent to-transparent"
        />
        {showCategoryBadge && (
          <span className="pointer-events-none absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-full bg-[#001B2B]/85 border border-[#07506A] text-[10px] font-medium text-[#00D9F5] backdrop-blur-sm">
            {category}
          </span>
        )}
      </div>
    );
  }

  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br from-[#001B2B] via-[#002638] to-[#003B52] flex flex-col justify-between p-5 ${className}`}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 320 200"
        className="absolute inset-0 w-full h-full opacity-45 pointer-events-none transition-transform duration-300 ease-out group-hover:scale-[1.04]"
        preserveAspectRatio="none"
      >
        <defs>
          <pattern id="cyber-grid" width="32" height="32" patternUnits="userSpaceOnUse">
            <path d="M 32 0 L 0 0 0 32" fill="none" stroke="rgba(0,217,245,0.18)" strokeWidth="0.8" />
          </pattern>
        </defs>
        <rect width="320" height="200" fill="url(#cyber-grid)" />
        <circle cx="252" cy="52" r="52" fill="none" stroke="rgba(0,217,245,0.3)" strokeWidth="1" />
        <circle cx="252" cy="52" r="24" fill="rgba(0,169,214,0.22)" />
      </svg>

      <div className="relative z-10 flex items-center justify-between">
        <span className="text-[11px] font-mono text-[#00D9F5] tracking-wide">
          {category}
        </span>
      </div>
      <div className="relative z-10">
        <div className="font-display text-base font-semibold text-[#F0F8FF] line-clamp-2">
          {title}
        </div>
      </div>
    </div>
  );
}
