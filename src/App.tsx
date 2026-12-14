import React, { useEffect, useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Sidebar } from './components/layout/Sidebar';
import { TopBar } from './components/layout/TopBar';
import { DashboardView } from './components/dashboard/DashboardView';
import { CurriculumView } from './components/curriculum/CurriculumView';
import { LessonView } from './components/curriculum/LessonView';
import { FastTrackView } from './components/drill/FastTrackView';
import { SRSReviewView } from './components/drill/SRSReviewView';
import { ExamHubView } from './components/exams/ExamHubView';
import { DictionaryView } from './components/dictionary/DictionaryView';
import { DictionaryModal } from './components/dictionary/DictionaryModal';
import { AffixLabView } from './components/sandbox/AffixLabView';
import { RoleplayView } from './components/sandbox/RoleplayView';
import { NotesView } from './components/notes/NotesView';
import { SettingsView } from './components/settings/SettingsView';
import { VoiceStudioView } from './components/voice/VoiceStudioView';
import { WordPopover } from './components/shared/WordPopover';
import { NotesDrawer } from './components/shared/NotesDrawer';
import { VoiceRecorderModal } from './components/shared/VoiceRecorderModal';
import { ConfettiBurst } from './components/shared/ConfettiBurst';

const AppShell: React.FC = () => {
  const { route, routeParam, toastMessage, confettiTrigger } = useApp();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);

  useEffect(() => {
    if (confettiTrigger === 0) return;
    setShowConfetti(true);
    const t = window.setTimeout(() => setShowConfetti(false), 1200);
    return () => window.clearTimeout(t);
  }, [confettiTrigger]);

  const renderMainView = () => {
    switch (route) {
      case 'dashboard':
        return <DashboardView />;
      case 'learn':
        return routeParam ? <LessonView lessonId={routeParam} /> : <CurriculumView />;
      case 'voice-studio':
        return <VoiceStudioView />;
      case 'fast-track':
        return <FastTrackView />;
      case 'srs':
        return <SRSReviewView />;
      case 'exams':
        return <ExamHubView initialExamId={routeParam} />;
      case 'dictionary':
        return <DictionaryView />;
      case 'affix-lab':
        return <AffixLabView />;
      case 'roleplay':
        return <RoleplayView />;
      case 'notes':
        return <NotesView />;
      case 'settings':
        return <SettingsView />;
      default:
        return <DashboardView />;
    }
  };

  return (
    <div className="flex min-h-dvh bg-ivory-50 text-[#1D1D1F] dark:bg-midnight-950 dark:text-[#F5F5F7]">
      <Sidebar
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar onOpenMobileMenu={() => setMobileMenuOpen(true)} />
        <main className="flex-1 px-5 py-7 lg:px-10 lg:py-9">{renderMainView()}</main>
      </div>

      {/* Global Overlays */}
      <ConfettiBurst active={showConfetti} />
      <DictionaryModal />
      <WordPopover />
      <NotesDrawer />
      <VoiceRecorderModal />

      {/* Apple-style minimal toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-6 right-6 z-50 rounded-full border border-white/10 bg-[#1D1D1F]/95 px-4 py-2.5 text-[13px] font-medium text-white shadow-lg backdrop-blur-md dark:bg-[#2C2C2E]/95"
        >
          {toastMessage}
        </div>
      )}
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
};

export default App;
