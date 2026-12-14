import React, { useEffect, useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { FloatingHeader } from './components/layout/FloatingHeader';
import { FloatingDock } from './components/layout/FloatingDock';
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
    <div className="spatial-backdrop relative min-h-dvh text-[#1D1D1F] dark:text-[#F5F5F7]">
      <FloatingHeader />

      <main className="mx-auto max-w-[1160px] px-4 pb-28 pt-20 sm:px-6 lg:px-8">
        {renderMainView()}
      </main>

      <FloatingDock />

      {/* Global Overlays */}
      <ConfettiBurst active={showConfetti} />
      <DictionaryModal />
      <WordPopover />
      <NotesDrawer />
      <VoiceRecorderModal />

      {/* Liquid Glass Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="liquid-glass-pill fixed bottom-20 right-6 z-50 rounded-full px-4 py-2.5 text-[13px] font-medium text-[#1D1D1F] dark:text-white"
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
