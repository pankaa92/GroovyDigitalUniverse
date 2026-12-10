import type { User } from 'firebase/auth';
import { CONTACT_EMAIL, INSTAGRAM_URL } from '../types/project';

interface FooterProps {
  user: User | null;
  isAdmin: boolean;
  onLogin: () => void;
  onLogout: () => void;
  onJumpToSection: (sectionId: string) => void;
  onOpenAdmin: () => void;
}

export function Footer({
  user,
  isAdmin,
  onLogin,
  onLogout,
  onJumpToSection,
  onOpenAdmin,
}: FooterProps) {
  return (
    <footer className="border-t border-[#07506A]/60 bg-[#001420] py-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
        <div className="space-y-1.5">
          <div className="font-display text-base font-semibold text-[#F0F8FF]">
            Groovy <span className="text-[#00D9F5]">Digital Universe</span>
          </div>
          <p className="text-xs text-[#A8BAC8]">
            Explore Everything I&apos;ve Built. · &copy; {new Date().getFullYear()} Groovy
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-[#A8BAC8]">
          <button
            type="button"
            onClick={() => onJumpToSection('about')}
            className="hover:text-[#00D9F5] transition-colors cursor-pointer"
          >
            About Us
          </button>
          <button
            type="button"
            onClick={() => onJumpToSection('featured')}
            className="hover:text-[#00D9F5] transition-colors cursor-pointer"
          >
            Featured
          </button>
          <button
            type="button"
            onClick={() => onJumpToSection('projects')}
            className="hover:text-[#00D9F5] transition-colors cursor-pointer"
          >
            Projects
          </button>
          <a href={`mailto:${CONTACT_EMAIL}`} className="hover:text-[#00D9F5] transition-colors">
            {CONTACT_EMAIL}
          </a>
          <a
            href={INSTAGRAM_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="hover:text-[#00D9F5] transition-colors"
          >
            Instagram
          </a>
          {!user ? (
            <button
              type="button"
              onClick={onLogin}
              className="text-[#00D9F5] hover:text-[#7CEEFF] transition-colors cursor-pointer"
            >
              Login
            </button>
          ) : isAdmin ? (
            <button
              type="button"
              onClick={onOpenAdmin}
              className="text-[#00D9F5] hover:text-[#7CEEFF] transition-colors cursor-pointer"
            >
              Admin Dashboard
            </button>
          ) : (
            <button
              type="button"
              onClick={onLogout}
              className="text-[#00D9F5] hover:text-[#7CEEFF] transition-colors cursor-pointer"
            >
              Logout
            </button>
          )}
        </div>
      </div>
    </footer>
  );
}
