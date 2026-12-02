import { useState } from 'react';
import { AdminDashboard } from './components/AdminDashboard.tsx';
import { CoursesCatalogView } from './components/CoursesCatalogView.tsx';
import { Header, type ActivePage } from './components/Header.tsx';
import { LandingView } from './components/LandingView.tsx';
import { PreSurveyView } from './components/PreSurveyView.tsx';
import { RoadmapView } from './components/RoadmapView.tsx';
import { WizardView } from './components/WizardView.tsx';
import type { LangCode, RoadmapResult, StudentProfile } from './types.ts';

export function RaahApp() {
  const [lang, setLang] = useState<LangCode>('en');
  const [page, setPage] = useState<ActivePage>('landing');

  const [sessionId, setSessionId] = useState<string | null>(null);
  const [firstName, setFirstName] = useState<string>('');
  const [roadmap, setRoadmap] = useState<RoadmapResult | null>(null);
  const [lastProfile, setLastProfile] = useState<StudentProfile | null>(null);

  const toggleLang = async () => {
    const nextLang: LangCode = lang === 'en' ? 'hi' : 'en';
    setLang(nextLang);

    // If student already has a roadmap generated, refresh roadmap prose in the new language
    if (page === 'results' && sessionId && lastProfile) {
      try {
        const res = await fetch('/api/roadmap', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            sessionId,
            profile: lastProfile,
            lang: nextLang,
          }),
        });
        const data = (await res.json()) as { roadmap?: RoadmapResult };
        if (res.ok && data.roadmap) {
          setRoadmap(data.roadmap);
        }
      } catch {
        // Keep current roadmap text if offline
      }
    }
  };

  const handleStartFlow = () => {
    setRoadmap(null);
    setLastProfile(null);
    setSessionId(null);
    setPage('pre');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleNavigate = (nextPage: ActivePage) => {
    setPage(nextPage);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header
        lang={lang}
        activePage={page}
        onNavigate={handleNavigate}
        onStartFlow={handleStartFlow}
      />

      <main className="flex-1">
        {page === 'landing' && (
          <LandingView
            lang={lang}
            onToggleLang={toggleLang}
            onStart={handleStartFlow}
            onBrowseCourses={() => handleNavigate('courses')}
          />
        )}

        {page === 'pre' && (
          <PreSurveyView
            lang={lang}
            onToggleLang={toggleLang}
            onBack={() => handleNavigate('landing')}
            onComplete={(sid, name) => {
              setSessionId(sid);
              setFirstName(name);
              setPage('wizard');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {page === 'wizard' && sessionId && (
          <WizardView
            lang={lang}
            sessionId={sessionId}
            onToggleLang={toggleLang}
            onBackToPre={() => handleNavigate('pre')}
            onRoadmapReady={(result, profile) => {
              setRoadmap(result);
              setLastProfile(profile);
              setPage('results');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {page === 'results' && sessionId && roadmap && (
          <RoadmapView
            lang={lang}
            sessionId={sessionId}
            firstName={firstName}
            roadmap={roadmap}
            onToggleLang={toggleLang}
            onStartOver={handleStartFlow}
          />
        )}

        {page === 'courses' && (
          <CoursesCatalogView
            lang={lang}
            onToggleLang={toggleLang}
            onBack={() => handleNavigate('landing')}
          />
        )}

        {page === 'admin' && (
          <AdminDashboard onBack={() => handleNavigate('landing')} />
        )}
      </main>

      <footer className="no-print border-t border-[#14281D]/15 py-6 px-4 sm:px-6 text-xs sm:text-sm text-[#485B4F]">
        <div className="mx-auto max-w-6xl flex flex-wrap items-center justify-between gap-4">
          <p>Raah · Free career paths for students across India</p>
          <p>Course links verified periodically · Zero fees, zero signup</p>
        </div>
      </footer>
    </div>
  );
}
