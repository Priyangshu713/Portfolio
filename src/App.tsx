import { useState, useEffect, lazy, Suspense } from 'react';
import { AnimatePresence } from 'framer-motion';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import Lenis from 'lenis';
import { Analytics } from '@vercel/analytics/react';
import LoadingScreen from './components/LoadingScreen';
import CustomCursor from './components/CustomCursor';
import PageLoader from './components/PageLoader';
import ProtectedRoute from './components/admin/ProtectedRoute';
import { logPageVisit } from './lib/resumeTracking';
import HomePage from './pages/HomePage';
import MusicButton from './components/MusicButton';
import { RecruiterModeProvider, useRecruiterMode } from './components/RecruiterModeContext';
import RefreshLoader from './components/RefreshLoader';
import FloatingRefreshButton from './components/FloatingRefreshButton';


// Lazy loaded components
const ArticlePage = lazy(() => import('./pages/ArticlePage'));
const AdminLayout = lazy(() => import('./pages/admin/AdminLayout'));
const AdminDashboard = lazy(() => import('./pages/admin/AdminDashboard'));
const BlogEditor = lazy(() => import('./pages/admin/BlogEditor'));
const LoginPage = lazy(() => import('./pages/admin/Login'));
const TestimonialManager = lazy(() => import('./pages/admin/TestimonialManager'));
const TestimonialEditor = lazy(() => import('./pages/admin/TestimonialEditor'));
const ProjectManager = lazy(() => import('./pages/admin/ProjectManager'));
const ProjectEditor = lazy(() => import('./pages/admin/ProjectEditor'));
const StoryManager = lazy(() => import('./pages/admin/StoryManager'));
const StoryEditor = lazy(() => import('./pages/admin/StoryEditor'));
const SkillsManager = lazy(() => import('./pages/admin/SkillsManager'));
const SkillEditor = lazy(() => import('./pages/admin/SkillEditor'));
const ResearchManager = lazy(() => import('./pages/admin/ResearchManager'));
const ResearchEditor = lazy(() => import('./pages/admin/ResearchEditor'));
const StatsManager = lazy(() => import('./pages/admin/StatsManager'));
const TestimonialRequests = lazy(() => import('./pages/admin/TestimonialRequests'));
const MessageManager = lazy(() => import('./pages/admin/MessageManager'));
const StatManager = lazy(() => import('./pages/admin/StatManager'));
const ResumeManager = lazy(() => import('./pages/admin/ResumeManager'));
const ThemeCustomizer = lazy(() => import('./pages/admin/ThemeCustomizer'));
const ContactSocialManager = lazy(() => import('./pages/admin/ContactSocialManager'));
const MusicManager = lazy(() => import('./pages/admin/MusicManager'));
const ResumeTracking = lazy(() => import('./pages/admin/ResumeTracking'));
const RecruiterModeManager = lazy(() => import('./pages/admin/RecruiterModeManager'));

const CaseStudyPage = lazy(() => import('./pages/CaseStudyPage'));
const HowIBuiltThis = lazy(() => import('./pages/HowIBuiltThis'));
const NotFound = lazy(() => import('./pages/NotFound'));

// Google Analytics Measurement ID
const GA_MEASUREMENT_ID = 'G-ZTPY7LVG8S';
function AppContent() {
  const [loading, setLoading] = useState(true);
  const [isMusicPlaying, setIsMusicPlaying] = useState(false);
  const location = useLocation();

  // Scroll to top on route change
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  // Loading is now managed entirely by LoadingScreen's animation lifecycle.
  // It calls handleLoadingComplete when name reveal + exit animations finish.

  // Console Easter Egg
  useEffect(() => {
    const styles = [
      'color: #6366F1', // primary-500
      'font-size: 14px',
      'font-weight: bold',
      'font-family: monospace',
    ].join(';');

    const titleStyles = [
      'color: #4F46E5',
      'font-size: 40px',
      'font-weight: bold',
      'font-family: sans-serif',
      'text-shadow: 2px 2px #818CF8'
    ].join(';');

    const messageStyles = [
      'color: #818CF8',
      'font-size: 16px',
      'font-family: sans-serif'
    ].join(';');

    console.log('%c👋 Hello, curious developer!', styles);
    console.log('%cPriyangshu Dutta', titleStyles);
    console.log('%cWelcome to my portfolio! Feel free to explore the code.', messageStyles);
    console.log('%c💡 Pro tip: Try clicking the music button for a fun experience!', styles);
    console.log('%c📧 Want to connect? Contact me at my personal email: priyangshu713@gmail.com', styles);
  }, []);

  // Initialize Google Analytics
  useEffect(() => {
    // Add Google Analytics script
    const script1 = document.createElement('script');
    script1.async = true;
    script1.src = `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`;
    document.head.appendChild(script1);

    // Initialize gtag
    const script2 = document.createElement('script');
    script2.innerHTML = `
      window.dataLayer = window.dataLayer || [];
      function gtag(){dataLayer.push(arguments);}
      gtag('js', new Date());
      gtag('config', '${GA_MEASUREMENT_ID}');
    `;
    document.head.appendChild(script2);

    console.log('%c[Analytics] Google Analytics initialized', 'color: green;');
  }, []);

  // Log custom page visit
  useEffect(() => {
    logPageVisit();
  }, []);

  // Initialize Lenis Smooth Scroll
  useEffect(() => {
    // Only enable smooth scrolling on desktop devices
    if (window.innerWidth < 768) return;

    const lenis = new Lenis({
      duration: 1.5,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      touchMultiplier: 2,
    });

    let rafId: number;
    function raf(time: number) {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    }

    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, []);



  const handleLoadingComplete = () => {
    setLoading(false);
  };

  return (
      <div className="relative">
        {/* Loading overlay — AnimatePresence enables smooth exit animation */}
        <AnimatePresence>
          {loading && (
            <LoadingScreen onLoadingComplete={handleLoadingComplete} />
          )}
        </AnimatePresence>

        {/* Main content — always mounted so it paints behind the loading screen.
            When loading finishes, the overlay lifts to reveal already-rendered content
            with zero blank-screen gap. */}
        <div style={{ visibility: loading ? 'hidden' : 'visible' }}>
          <Suspense fallback={<PageLoader />}>
            <Routes>
              <Route
                path="/"
                element={
                  <HomePage
                    isMusicPlaying={isMusicPlaying}
                    setIsMusicPlaying={setIsMusicPlaying}
                  />
                }
              />
              <Route path="/article/:id" element={
                <>
                  <CustomCursor />
                  <ArticlePage />
                </>
              } />
              <Route path="/case-study/:slug" element={
                <>
                  <CustomCursor />
                  <CaseStudyPage />
                </>
              } />
              <Route path="/how-i-built-this" element={
                <>
                  <CustomCursor />
                  <HowIBuiltThis />
                </>
              } />

              {/* Admin Routes */}
              <Route path="/admin/login" element={<LoginPage />} />

              <Route element={<ProtectedRoute />}>
                <Route path="/admin" element={<AdminLayout />}>
                  <Route index element={<AdminDashboard />} />
                  <Route path="new" element={<BlogEditor />} />
                  <Route path="edit/:id" element={<BlogEditor />} />
                    <Route path="testimonials" element={<TestimonialManager />} />
                    <Route path="testimonials/new" element={<TestimonialEditor />} />
                    <Route path="testimonials/edit/:id" element={<TestimonialEditor />} />
                    <Route path="testimonials/requests" element={<TestimonialRequests />} />
                    <Route path="projects" element={<ProjectManager />} />
                    <Route path="projects/new" element={<ProjectEditor />} />
                    <Route path="projects/edit/:id" element={<ProjectEditor />} />
                    <Route path="story" element={<StoryManager />} />
                    <Route path="story/new" element={<StoryEditor />} />
                    <Route path="story/:id/edit" element={<StoryEditor />} />
                    <Route path="skills" element={<SkillsManager />} />
                    <Route path="skills/new" element={<SkillEditor />} />
                    <Route path="skills/:id/edit" element={<SkillEditor />} />
                    <Route path="research" element={<ResearchManager />} />
                    <Route path="research/new" element={<ResearchEditor />} />
                    <Route path="research/:id/edit" element={<ResearchEditor />} />
                    <Route path="stats" element={<StatsManager />} />
                    <Route path="hero-stats" element={<StatManager />} />
                    <Route path="resume" element={<ResumeManager />} />
                    <Route path="analytics" element={<ResumeTracking />} />
                    <Route path="theme" element={<ThemeCustomizer />} />
                    <Route path="contact-social" element={<ContactSocialManager />} />
                    <Route path="music" element={<MusicManager />} />
                    <Route path="messages" element={<MessageManager />} />
                    <Route path="recruiter" element={<RecruiterModeManager />} />

                </Route>
              </Route>

                {/* 404 Page */}
                <Route path="*" element={
                  <>
                    <CustomCursor />
                    <NotFound />
                  </>
                } />
            </Routes>
          </Suspense>
        </div>

        {/* Render custom pull-to-refresh loader and floating desktop refresh button if not on admin route and not loading */}
        {!location.pathname.startsWith('/admin') && !loading && (
          <>
            <RefreshLoader />
            <FloatingRefreshButton />
          </>
        )}

        {/* Render MusicButton if not on admin route and not in recruiter mode */}
        {!location.pathname.startsWith('/admin') && !useRecruiterMode().isRecruiterMode && !loading && (
          <MusicButton onMusicStateChange={setIsMusicPlaying} />
        )}

        {/* Vercel Analytics - automatically tracks page views */}
        <Analytics />
      </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <RecruiterModeProvider>
        <AppContent />
      </RecruiterModeProvider>
    </BrowserRouter>
  );
}


export default App;
