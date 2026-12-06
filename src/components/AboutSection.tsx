import { DEVELOPER_AVATAR_PATH } from '../types/project';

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

export function AboutSection() {
  return (
    <section id="about" className="py-16 border-t border-[#07506A]/60 scroll-mt-24">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center">
          {/* Portrait */}
          <div className="lg:col-span-5">
            <div className="relative aspect-square max-w-md mx-auto lg:mx-0 rounded-xl border border-[#07506A] bg-[#002033] overflow-hidden shadow-[0_24px_56px_-24px_rgba(0,12,24,0.9)]">
              <img
                src={DEVELOPER_AVATAR_PATH}
                alt="Portrait of Groovy, software developer and product builder"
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
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#001B2B]/90 via-[#001B2B]/20 to-transparent"
              />
              <div className="absolute bottom-5 left-5 right-5">
                <p className="text-xs font-mono text-[#00D9F5]">Builder &amp; Creator</p>
                <p className="text-base font-display font-semibold text-[#F0F8FF] mt-0.5">
                  Groovy · @techwithgroovy
                </p>
              </div>
            </div>
          </div>

          {/* Narrative & Numbered Capabilities */}
          <div className="lg:col-span-7 space-y-8">
            <div className="space-y-4">
              <p className="text-xs font-medium text-[#00D9F5]">About Me</p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#F0F8FF] text-balance">
                Engineering modern websites, applications, and{' '}
                <span className="text-[#00D9F5]">digital experiences</span>
              </h2>
              <p className="text-base text-[#A8BAC8] leading-relaxed max-w-2xl">
                I&apos;m a developer focused on turning ideas into fast, polished products on the
                web. From full-stack SaaS dashboards and AI experiments to business websites and
                playable browser games, Groovy Digital Universe brings every launch together in
                one living hub.
              </p>
            </div>

            <div className="divide-y divide-[#07506A]/60 border-y border-[#07506A]/60">
              {CAPABILITIES.map((item) => (
                <div
                  key={item.number}
                  className="py-5 grid grid-cols-1 sm:grid-cols-12 gap-2 sm:gap-6 items-start"
                >
                  <div className="sm:col-span-5 flex items-baseline gap-3">
                    <span className="font-mono text-xs text-[#00D9F5] tabular-nums shrink-0">
                      {item.number}
                    </span>
                    <h3 className="font-display text-base font-semibold text-[#F0F8FF]">
                      {item.title}
                    </h3>
                  </div>
                  <p className="sm:col-span-7 text-sm text-[#A8BAC8] leading-relaxed">
                    {item.summary}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
