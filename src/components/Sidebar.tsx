import type { User as FirebaseUser } from 'firebase/auth';
import {
  Briefcase,
  Compass,
  Cpu,
  Gamepad2,
  Globe,
  Home,
  LayoutGrid,
  LogIn,
  LogOut,
  Mail,
  ShieldCheck,
  Sparkles,
  User,
  Wrench,
  X,
} from 'lucide-react';
import { useEffect } from 'react';
import {
  CONTACT_EMAIL,
  FILTER_CATEGORIES,
  INSTAGRAM_URL,
  type CategoryFilter,
  type ProjectItem,
} from '../types/project';

interface SidebarProps {
  projects: ProjectItem[];
  selectedCategory: CategoryFilter;
  onSelectCategory: (category: CategoryFilter) => void;
  onJumpToSection: (sectionId: string) => void;
  user: FirebaseUser | null;
  isAdmin: boolean;
  authBusy: boolean;
  onLogin: () => void;
  onLogout: () => void;
  onOpenAdmin: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

function getCategoryIcon(category: CategoryFilter) {
  switch (category) {
    case 'All Projects':
      return LayoutGrid;
    case 'Web Applications':
      return Globe;
    case 'Business Websites':
      return Briefcase;
    case 'AI Projects':
      return Cpu;
    case 'Gaming Projects':
      return Gamepad2;
    case 'Tools & Utilities':
      return Wrench;
    case 'Other Projects':
      return Compass;
  }
}

export function Sidebar({
  projects,
  selectedCategory,
  onSelectCategory,
  onJumpToSection,
  user,
  isAdmin,
  authBusy,
  onLogin,
  onLogout,
  onOpenAdmin,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  useEffect(() => {
    if (!mobileOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseMobile();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileOpen, onCloseMobile]);

  const featuredCount = projects.filter((p) => p.featured).length;

  const getCategoryCount = (cat: CategoryFilter) => {
    if (cat === 'All Projects') return projects.length;
    return projects.filter((p) => p.category === cat).length;
  };

  const handleCategoryClick = (category: CategoryFilter) => {
    onSelectCategory(category);
    onCloseMobile();
    onJumpToSection('projects');
  };

  const handleNavJump = (sectionId: string) => {
    onCloseMobile();
    if (sectionId === 'top') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      onJumpToSection(sectionId);
    }
  };

  const content = (
    <div className="flex flex-col justify-between h-full py-6 px-4 space-y-8">
      <div className="space-y-7">
        {/* Explore / Universe Sections */}
        <div className="space-y-2">
          <div className="px-3 text-xs font-medium text-[#A8BAC8]">Explore</div>
          <nav aria-label="Sidebar sections" className="space-y-1">
            <button
              type="button"
              onClick={() => handleNavJump('top')}
              className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium text-[#A8BAC8] hover:text-[#00D9F5] hover:bg-[#002638] transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-2.5">
                <Home className="w-4 h-4 text-[#00A9D6]" />
                <span>Home</span>
              </span>
            </button>

            {featuredCount > 0 && (
              <button
                type="button"
                onClick={() => handleNavJump('featured')}
                className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium text-[#A8BAC8] hover:text-[#00D9F5] hover:bg-[#002638] transition-colors cursor-pointer"
              >
                <span className="flex items-center gap-2.5">
                  <Sparkles className="w-4 h-4 text-[#00D9F5]" />
                  <span>Featured</span>
                </span>
                <span className="text-xs font-mono text-[#A8BAC8] tabular-nums">
                  {featuredCount}
                </span>
              </button>
            )}

            <button
              type="button"
              onClick={() => handleNavJump('about')}
              className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium text-[#A8BAC8] hover:text-[#00D9F5] hover:bg-[#002638] transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-2.5">
                <User className="w-4 h-4 text-[#00A9D6]" />
                <span>About Me</span>
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleNavJump('contact')}
              className="w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm font-medium text-[#A8BAC8] hover:text-[#00D9F5] hover:bg-[#002638] transition-colors cursor-pointer"
            >
              <span className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#00A9D6]" />
                <span>Contact</span>
              </span>
            </button>
          </nav>
        </div>

        {/* Category Browser */}
        <div className="space-y-2 pt-4 border-t border-[#07506A]/60">
          <div className="px-3 text-xs font-medium text-[#A8BAC8]">Categories</div>
          <nav aria-label="Sidebar categories" className="space-y-1">
            {FILTER_CATEGORIES.map((category) => {
              const Icon = getCategoryIcon(category);
              const active = selectedCategory === category;
              const count = getCategoryCount(category);

              return (
                <button
                  key={`sidebar-${category}`}
                  type="button"
                  onClick={() => handleCategoryClick(category)}
                  className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-sm transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#002638] border border-[#00D9F5]/70 text-[#00D9F5] font-semibold shadow-[0_0_14px_rgba(0,217,245,0.14)]'
                      : 'border border-transparent text-[#A8BAC8] hover:text-[#F0F8FF] hover:bg-[#002638]/70 font-medium'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        active ? 'text-[#00D9F5]' : 'text-[#00A9D6]/80'
                      }`}
                    />
                    <span className="truncate">{category}</span>
                  </span>
                  <span
                    className={`text-xs font-mono tabular-nums shrink-0 ${
                      active ? 'text-[#00D9F5]' : 'text-[#A8BAC8]/70'
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Sidebar Bottom Links */}
      <div className="pt-4 border-t border-[#07506A]/60 space-y-3 px-2">
        <div className="space-y-1.5 text-xs">
          <a
            href={`mailto:${CONTACT_EMAIL}`}
            className="block text-[#A8BAC8] hover:text-[#00D9F5] transition-colors truncate"
          >
            {CONTACT_EMAIL}
          </a>
          <a
            href={INSTAGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="block text-[#A8BAC8] hover:text-[#00D9F5] transition-colors"
          >
            @techwithgroovy
          </a>
        </div>

        {!user ? (
          <button
            type="button"
            disabled={authBusy}
            onClick={() => {
              onCloseMobile();
              onLogin();
            }}
            className="lg:hidden w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-full text-sm font-semibold bg-[#00D9F5] hover:bg-[#3CE6FF] disabled:opacity-60 text-[#001B2B] transition-colors cursor-pointer"
          >
            <LogIn className="w-4 h-4" />
            <span>Login</span>
          </button>
        ) : isAdmin ? (
          <div className="lg:hidden space-y-2">
            <button
              type="button"
              onClick={() => {
                onCloseMobile();
                onOpenAdmin();
              }}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-full text-sm font-semibold bg-[#00D9F5] hover:bg-[#3CE6FF] text-[#001B2B] transition-colors cursor-pointer"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>Admin Dashboard</span>
            </button>
            <button
              type="button"
              onClick={() => {
                onCloseMobile();
                onLogout();
              }}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-full text-xs font-medium border border-[#07506A] text-[#A8BAC8] hover:text-[#F0F8FF] transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>
        ) : (
          <div className="lg:hidden space-y-2">
            <p className="text-[11px] font-mono text-[#A8BAC8] truncate px-1">
              Signed in: {user.email}
            </p>
            <button
              type="button"
              onClick={() => {
                onCloseMobile();
                onLogout();
              }}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-full text-xs font-medium border border-[#07506A] bg-[#002638] text-[#F0F8FF] hover:border-[#00D9F5] transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Persistent Desktop Left Side Menu */}
      <aside
        aria-label="Directory navigation"
        className="hidden lg:block w-64 shrink-0 border-r border-[#07506A]/60 bg-[#001726]/90 backdrop-blur-md sticky top-16 h-[calc(100vh-4rem)] overflow-y-auto"
      >
        {content}
      </aside>

      {/* Mobile / Tablet Slide-Over Side Menu */}
      {mobileOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
          className="lg:hidden fixed inset-0 z-50 flex"
        >
          <div
            className="fixed inset-0 bg-[#00101A]/80 backdrop-blur-sm"
            onClick={onCloseMobile}
          />
          <aside className="relative z-10 w-72 max-w-[85vw] h-full bg-[#001B2B] border-r border-[#07506A] overflow-y-auto flex flex-col">
            <div className="px-4 h-16 border-b border-[#07506A]/70 flex items-center justify-between shrink-0">
              <span className="font-display text-base font-semibold text-[#F0F8FF]">
                Groovy <span className="text-[#00D9F5]">Universe</span>
              </span>
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="Close navigation menu"
                className="w-9 h-9 rounded-lg border border-[#07506A] text-[#F0F8FF] hover:border-[#00D9F5] hover:text-[#00D9F5] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">{content}</div>
          </aside>
        </div>
      )}
    </>
  );
}
