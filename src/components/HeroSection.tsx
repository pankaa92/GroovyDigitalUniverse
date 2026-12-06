import { ArrowDownRight, Mail } from 'lucide-react';
import { HERO_IMAGE_PATH } from '../types/project';

interface HeroSectionProps {
  onExploreClick: () => void;
  onContactClick: () => void;
}

export function HeroSection({ onExploreClick, onContactClick }: HeroSectionProps) {
  return (
    <section className="relative overflow-hidden pt-5 pb-6 sm:pt-6 sm:pb-8 border-b border-[#07506A]/60">
      <div className="relative max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
          {/* Left Typographic Hero Column */}
          <div className="lg:col-span-7 flex flex-col justify-between py-1 gap-4">
            <div className="space-y-2.5">
              <div className="text-xs font-medium text-[#00D9F5] tracking-wide">
                Groovy · Developer &amp; Digital Studio
              </div>

              <h1 className="font-display text-[clamp(1.75rem,3vw,2.65rem)] font-bold tracking-tight leading-[1.1] text-[#F0F8FF] text-balance">
                Welcome to My{' '}
                <span className="text-[#00D9F5] drop-shadow-[0_0_16px_rgba(0,217,245,0.45)]">
                  Digital Universe
                </span>
              </h1>

              <p className="text-sm sm:text-base text-[#A8BAC8] leading-relaxed max-w-xl">
                A collection of websites, applications, and digital experiences crafted with
                creativity and technology.
              </p>

              <p className="text-xs font-mono text-[#00A9D6]">
                Explore Everything I&apos;ve Built.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={onExploreClick}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#00D9F5] hover:bg-[#3CE6FF] text-xs sm:text-sm font-semibold text-[#001B2B] shadow-[0_0_20px_rgba(0,217,245,0.28)] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D9F5]"
              >
                <span>Explore My Projects</span>
                <ArrowDownRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onContactClick}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-[#07506A] hover:border-[#00D9F5] bg-[#002638]/80 hover:bg-[#002638] text-xs sm:text-sm font-medium text-[#F0F8FF] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D9F5]"
              >
                <Mail className="w-4 h-4 text-[#00D9F5]" />
                <span>Contact Me</span>
              </button>
            </div>
          </div>

          {/* Right Futuristic Showcase Column */}
          <div className="lg:col-span-5">
            <div className="relative h-full min-h-[190px] sm:min-h-[220px] lg:min-h-[240px] lg:max-h-[260px] rounded-xl border border-[#07506A] bg-[#002033] overflow-hidden shadow-[0_20px_50px_-20px_rgba(0,12,24,0.9)]">
              <img
                src={HERO_IMAGE_PATH}
                alt="Groovy Digital Universe showcase backdrop"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[#002638]/35 mix-blend-color"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#001B2B]/95 via-[#001B2B]/35 to-[#002638]/20"
              />
              <div className="absolute bottom-0 inset-x-0 p-4 flex items-end justify-between gap-4">
                <div>
                  <p className="text-[11px] font-mono text-[#00D9F5]">Central Showcase</p>
                  <p className="text-xs sm:text-sm font-medium text-[#F0F8FF] mt-0.5">
                    Websites, SaaS Platforms, AI Tools &amp; Interactive Worlds
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
