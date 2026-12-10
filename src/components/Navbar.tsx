import type { User } from 'firebase/auth';
import { Loader2, LogIn, LogOut, Menu, ShieldCheck } from 'lucide-react';

interface NavbarProps {
  activeView: 'public' | 'admin';
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  authBusy: boolean;
  onLogin: () => void;
  onLogout: () => void;
  onNavigateView: (view: 'public' | 'admin') => void;
  onJumpToSection: (sectionId: string) => void;
  onOpenMobileSidebar: () => void;
}

export function Navbar({
  activeView,
  user,
  authReady,
  isAdmin,
  authBusy,
  onLogin,
  onLogout,
  onNavigateView,
  onJumpToSection,
  onOpenMobileSidebar,
}: NavbarProps) {
  const handleLinkClick = (sectionId: string) => {
    if (activeView !== 'public') {
      onNavigateView('public');
      setTimeout(() => onJumpToSection(sectionId), 60);
    } else {
      onJumpToSection(sectionId);
    }
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#07506A]/70 bg-[#001B2B]/80 backdrop-blur-xl">
      <div className="w-full px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 sm:gap-8">
        {/* Zone 1: Glowing Cyan Logo + Brand Wordmark */}
        <button
          type="button"
          onClick={() => {
            if (activeView !== 'public') {
              onNavigateView('public');
            } else {
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }
          }}
          className="inline-flex items-center gap-3 font-display text-base sm:text-lg font-semibold tracking-tight text-[#F0F8FF] hover:text-[#00D9F5] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D9F5] rounded-md"
        >
          <span
            aria-hidden="true"
            className="w-8 h-8 rounded-full border border-[#00D9F5] bg-[#002638] text-[#00D9F5] flex items-center justify-center text-sm font-bold shadow-[0_0_14px_rgba(0,217,245,0.45)]"
          >
            G
          </span>
          <span>
            Groovy <span className="text-[#00D9F5] drop-shadow-[0_0_10px_rgba(0,217,245,0.4)]">Digital Universe</span>
          </span>
        </button>

        {/* Zone 2: Minimal Single-Line Navigation Links with Cyan Hover Underline */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-[#A8BAC8]"
        >
          <button
            type="button"
            onClick={() => handleLinkClick('about')}
            className="hover:text-[#00D9F5] transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1 border-b-2 border-transparent hover:border-[#00D9F5]"
          >
            About Us
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('featured')}
            className="hover:text-[#00D9F5] transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1 border-b-2 border-transparent hover:border-[#00D9F5]"
          >
            Featured
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('projects')}
            className="hover:text-[#00D9F5] transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1 border-b-2 border-transparent hover:border-[#00D9F5]"
          >
            Projects
          </button>
          <button
            type="button"
            onClick={() => handleLinkClick('contact')}
            className="hover:text-[#00D9F5] transition-colors whitespace-nowrap shrink-0 cursor-pointer py-1 border-b-2 border-transparent hover:border-[#00D9F5]"
          >
            Contact
          </button>
        </nav>

        {/* Zone 3: Login / Role-Gated Admin Dashboard + Mobile Sidebar Trigger */}
        <div className="flex items-center gap-2 shrink-0">
          {!authReady ? (
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs text-[#A8BAC8] border border-[#07506A]/60 bg-[#002638]/50">
              <Loader2 className="w-3.5 h-3.5 animate-spin text-[#00D9F5]" />
              <span className="hidden sm:inline">Checking...</span>
            </span>
          ) : !user ? (
            <button
              type="button"
              disabled={authBusy}
              onClick={onLogin}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 sm:px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold border border-[#00D9F5]/80 bg-[#002638] hover:bg-[#00D9F5] text-[#00D9F5] hover:text-[#001B2B] shadow-[0_0_16px_rgba(0,217,245,0.2)] transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D9F5]"
            >
              {authBusy ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <LogIn className="w-3.5 h-3.5" />
              )}
              <span>Login</span>
            </button>
          ) : isAdmin ? (
            <>
              <button
                type="button"
                onClick={() => onNavigateView(activeView === 'admin' ? 'public' : 'admin')}
                className="inline-flex items-center justify-center gap-1.5 px-3 sm:px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold border border-[#00D9F5]/80 bg-[#002638] hover:bg-[#00D9F5] text-[#00D9F5] hover:text-[#001B2B] shadow-[0_0_16px_rgba(0,217,245,0.2)] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00D9F5]"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>{activeView === 'admin' ? 'Portfolio' : 'Admin Dashboard'}</span>
              </button>
              <button
                type="button"
                onClick={onLogout}
                title="Sign out"
                aria-label="Sign out"
                className="hidden sm:inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border border-[#07506A] bg-[#001B2B] hover:border-[#00D9F5] text-[#A8BAC8] hover:text-[#F0F8FF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Logout</span>
              </button>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <span className="hidden md:inline-block px-3 py-1 rounded-full text-xs font-mono text-[#A8BAC8] border border-[#07506A] bg-[#002638]/60 max-w-[170px] truncate">
                {user.displayName || user.email}
              </span>
              <button
                type="button"
                onClick={onLogout}
                className="inline-flex items-center justify-center gap-1.5 px-3 sm:px-3.5 py-1.5 rounded-full text-xs font-medium border border-[#07506A] bg-[#002638] hover:border-[#00D9F5] text-[#F0F8FF] hover:text-[#00D9F5] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Logout</span>
              </button>
            </div>
          )}

          {activeView === 'public' && (
            <button
              type="button"
              aria-label="Open side menu"
              onClick={onOpenMobileSidebar}
              className="lg:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#07506A] text-[#F0F8FF] hover:border-[#00D9F5] hover:text-[#00D9F5] transition-colors cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
