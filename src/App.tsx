import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { AboutSection } from './components/AboutSection';
import { AdminDashboard } from './components/AdminDashboard';
import { ContactSection } from './components/ContactSection';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { HeroSection } from './components/HeroSection';
import { Navbar } from './components/Navbar';
import { ProjectDetailModal } from './components/ProjectDetailModal';
import { ProjectsSection } from './components/ProjectsSection';
import { Sidebar } from './components/Sidebar';
import {
  auth,
  checkIsAdminUser,
  googleProvider,
  subscribeAllProjects,
  subscribePublishedProjects,
} from './lib/firebase';
import type { CategoryFilter, ProjectItem } from './types/project';

function PortfolioApp() {
  const [activeView, setActiveView] = useState<'public' | 'admin'>(() =>
    window.location.pathname.startsWith('/admin') ? 'admin' : 'public'
  );

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [publicProjects, setPublicProjects] = useState<ProjectItem[]>([]);
  const [publicLoading, setPublicLoading] = useState(true);
  const [publicError, setPublicError] = useState<string | null>(null);

  const [adminProjects, setAdminProjects] = useState<ProjectItem[]>([]);
  const [adminLoading, setAdminLoading] = useState(false);
  const [adminError, setAdminError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<CategoryFilter>('All Projects');
  const [inspectProject, setInspectProject] = useState<ProjectItem | null>(null);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  const navigateView = (view: 'public' | 'admin') => {
    setActiveView(view);
    setMobileSidebarOpen(false);
    const targetPath = view === 'admin' ? '/admin' : '/';
    if (window.location.pathname !== targetPath) {
      window.history.pushState({}, '', targetPath);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    const handlePopState = () => {
      setActiveView(window.location.pathname.startsWith('/admin') ? 'admin' : 'public');
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        const adminOk = await checkIsAdminUser(
          currentUser.uid,
          currentUser.email,
          currentUser.emailVerified
        );
        setIsAdmin(adminOk);
      } else {
        setIsAdmin(false);
      }
      setAuthReady(true);
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    setPublicLoading(true);
    setPublicError(null);
    const unsubscribe = subscribePublishedProjects(
      (list) => {
        setPublicProjects(list);
        setPublicLoading(false);
      },
      (err) => {
        setPublicError(err.message);
        setPublicLoading(false);
      }
    );
    return unsubscribe;
  }, []);

  useEffect(() => {
    if (!authReady || !user || !isAdmin) {
      setAdminProjects([]);
      setAdminLoading(false);
      return;
    }
    setAdminLoading(true);
    setAdminError(null);
    const unsubscribe = subscribeAllProjects(
      (list) => {
        setAdminProjects(list);
        setAdminLoading(false);
      },
      (err) => {
        setAdminError(err.message);
        setAdminLoading(false);
      }
    );
    return unsubscribe;
  }, [authReady, user, isAdmin]);

  const handleLogin = async () => {
    setAuthError(null);
    setAuthBusy(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Google sign-in failed.');
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLogout = async () => {
    setAuthError(null);
    await signOut(auth);
    if (activeView === 'admin') {
      navigateView('public');
    }
  };

  const jumpToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="relative min-h-screen flex flex-col bg-[#001B2B] text-[#F0F8FF]">
      {/* Deep midnight navy star particles & soft cyan ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 cyber-starfield opacity-70"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(0,169,214,0.16)_0%,_rgba(0,38,56,0.22)_38%,_rgba(0,27,43,0)_72%)]"
      />
      <div className="relative z-10 min-h-screen flex flex-col">
        <Navbar
          activeView={activeView}
          user={user}
          authReady={authReady}
          isAdmin={isAdmin}
          authBusy={authBusy}
          onLogin={handleLogin}
          onLogout={handleLogout}
          onNavigateView={navigateView}
          onJumpToSection={jumpToSection}
          onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
        />

        {authError && (
          <div
            role="alert"
            className="fixed bottom-4 right-4 z-50 max-w-sm rounded-xl border border-rose-500/40 bg-[#002033] px-4 py-3 text-xs text-rose-200 shadow-xl flex items-start gap-3"
          >
            <span className="flex-1">{authError}</span>
            <button
              type="button"
              onClick={() => setAuthError(null)}
              aria-label="Dismiss login message"
              className="text-[#A8BAC8] hover:text-[#F0F8FF] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {activeView === 'admin' ? (
          <main className="flex-1">
            <AdminDashboard
              user={user}
              authReady={authReady}
              isAdmin={isAdmin}
              projects={adminProjects}
              loading={adminLoading}
              error={adminError}
              onBackToPublic={() => navigateView('public')}
            />
          </main>
        ) : (
          <div className="flex flex-1 min-w-0">
            <Sidebar
              projects={publicProjects}
              selectedCategory={selectedCategory}
              onSelectCategory={setSelectedCategory}
              onJumpToSection={jumpToSection}
              user={user}
              isAdmin={isAdmin}
              authBusy={authBusy}
              onLogin={handleLogin}
              onLogout={handleLogout}
              onOpenAdmin={() => navigateView('admin')}
              mobileOpen={mobileSidebarOpen}
              onCloseMobile={() => setMobileSidebarOpen(false)}
            />

            <div className="flex-1 min-w-0 flex flex-col">
              <main className="flex-1">
                <HeroSection
                  onExploreClick={() => jumpToSection('projects')}
                  onContactClick={() => jumpToSection('contact')}
                />

                <AboutSection
                  onExploreClick={() => jumpToSection('projects')}
                  onContactClick={() => jumpToSection('contact')}
                />

                <ProjectsSection
                  projects={publicProjects}
                  loading={publicLoading}
                  error={publicError}
                  searchQuery={searchQuery}
                  onSearchChange={setSearchQuery}
                  selectedCategory={selectedCategory}
                  onCategoryChange={setSelectedCategory}
                  isAdmin={isAdmin}
                  onInspectProject={(proj) => setInspectProject(proj)}
                  onOpenAdmin={() => navigateView('admin')}
                />

                <ContactSection />
              </main>

              <Footer
                user={user}
                isAdmin={isAdmin}
                onLogin={handleLogin}
                onLogout={handleLogout}
                onJumpToSection={jumpToSection}
                onOpenAdmin={() => navigateView('admin')}
              />
            </div>
          </div>
        )}

        <ProjectDetailModal
          project={inspectProject}
          onClose={() => setInspectProject(null)}
        />
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <PortfolioApp />
    </ErrorBoundary>
  );
}
