import { ArrowDownRight } from 'lucide-react';
import { DEVELOPER_AVATAR_PATH } from '../types/project';

interface AboutSectionProps {
  onExploreClick?: () => void;
  onContactClick?: () => void;
}

const CAPABILITIES = [
  {
    number: '01.',
    title: 'Web Applications & SaaS Platforms',
    summary:
      'End-to-end engineering of responsive React interfaces, real-time cloud databases, and scalable architectures built for everyday speed.',
  },
  {
    number: '02.',
    title: 'AI Projects & Intelligent Workflows',
    summary:
      'Practical generative AI tools, structured prompt interfaces, and automated pipelines that turn complex models into usable products.',
  },
  {
    number: '03.',
    title: 'Business Flagships & Interactive Experiences',
    summary:
      'Brand-defining company websites, browser games, and developer utilities crafted with clean typography and thoughtful interaction design.',
  },
];

export function AboutSection({ onExploreClick, onContactClick }: AboutSectionProps) {
  return (
    <section id="about" className="py-10 sm:py-12 border-b border-[#07506A]/60 scroll-mt-24">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Studio & Founder Portrait */}
          <div className="lg:col-span-5">
            <div className="relative aspect-[4/3] sm:aspect-square max-w-md mx-auto lg:mx-0 rounded-xl border border-[#07506A] bg-[#002033] overflow-hidden shadow-[0_24px_56px_-24px_rgba(0,12,24,0.9)]">
              <img
                src={DEVELOPER_AVATAR_PATH}
                alt="Groovy Digital Studio — founder and software engineer"
                referrerPolicy="no-referrer"
                loading="lazy"
                className="w-full h-full object-cover"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[#002638]/30 mix-blend-color"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#001B2B]/92 via-[#001B2B]/25 to-transparent"
              />
              <div className="absolute bottom-5 left-5 right-5">
                <p className="text-xs font-mono text-[#00D9F5]">Studio &amp; Engineering</p>
                <p className="text-base font-display font-semibold text-[#F0F8FF] mt-0.5">
                  Groovy Digital Universe · @techwithgroovy
                </p>
              </div>
            </div>
          </div>

          {/* About Us Narrative & Core Capabilities */}
          <div className="lg:col-span-7 space-y-6">
            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#00D9F5]">
                About Us
              </p>
              <h2 className="font-display text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-[#F0F8FF] text-balance">
                Engineering modern websites, applications, and{' '}
                <span className="text-[#00D9F5]">digital experiences</span>
              </h2>
              <p className="text-sm sm:text-base text-[#A8BAC8] leading-relaxed max-w-2xl">
                We are a technology-focused digital studio dedicated to turning ambitious ideas
                into fast, reliable products on the web. From full-stack SaaS platforms and AI
                workflows to business flagships, creative utilities, and interactive experiences,
                Groovy Digital Universe brings every launch together in one central hub.
              </p>
            </div>

            <div className="divide-y divide-[#07506A]/60 border-y border-[#07506A]/60">
              {CAPABILITIES.map((item) => (
                <div
                  key={item.number}
                  className="py-4 grid grid-cols-1 sm:grid-cols-12 gap-1.5 sm:gap-6 items-start"
                >
                  <div className="sm:col-span-5 flex items-baseline gap-2.5">
                    <span className="font-mono text-xs text-[#00D9F5] tabular-nums shrink-0">
                      {item.number}
                    </span>
                    <h3 className="font-display text-sm sm:text-base font-semibold text-[#F0F8FF]">
                      {item.title}
                    </h3>
                  </div>
                  <p className="sm:col-span-7 text-xs sm:text-sm text-[#A8BAC8] leading-relaxed">
                    {item.summary}
                  </p>
                </div>
              ))}
            </div>

            {(onExploreClick || onContactClick) && (
              <div className="flex flex-wrap items-center gap-4 pt-1">
                {onExploreClick && (
                  <button
                    type="button"
                    onClick={onExploreClick}
                    className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#00D9F5] hover:text-[#7CEEFF] transition-colors cursor-pointer"
                  >
                    <span>Browse Our Projects</span>
                    <ArrowDownRight className="w-4 h-4" />
                  </button>
                )}
                {onContactClick && (
                  <button
                    type="button"
                    onClick={onContactClick}
                    className="text-xs sm:text-sm font-medium text-[#A8BAC8] hover:text-[#F0F8FF] transition-colors cursor-pointer"
                  >
                    Start a Conversation
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
