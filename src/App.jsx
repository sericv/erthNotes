import React from 'react';
import { AtharProvider, useAthar } from './context/AtharContext';
import { ThemeProvider } from './theme/ThemeContext';
import { LanguageProvider } from './i18n/LanguageContext';
import Sidebar from './components/layout/Sidebar';
import Header from './components/layout/Header';
import MobileNav from './components/layout/MobileNav';

// Views
import HomeView from './components/views/HomeView';
import TasksView from './components/views/TasksView';
import NotesView from './components/views/NotesView';
import TimelineView from './components/views/TimelineView';
import InsightsView from './components/views/InsightsView';
import SettingsView from './components/views/SettingsView';
import LandingView from './components/landing/LandingView';

// Modals
import TaskModal from './components/forms/TaskModal';
import NoteModal from './components/forms/NoteModal';
import CommandSearch from './components/search/CommandSearch';
import DetailModal from './components/common/DetailModal';
import SettingsModal from './components/views/SettingsModal';
import ProfileModal from './components/auth/ProfileModal';
import AlexaAuthorizeView from './components/auth/AlexaAuthorizeView';
import ClaudeConnectModal from './components/common/ClaudeConnectModal';
import RemindersModal from './components/notifications/RemindersModal';
import { SaeerLogo } from './components/common/Icons';
import IntroScreen from './components/common/IntroScreen';

function MainAppContent() {
  const { activeTab, currentUser, authLoading, dir } = useAthar();
  const isAlexaOAuthRoute =
    typeof window !== 'undefined' &&
    (window.location.pathname === '/oauth/alexa' || window.location.pathname === '/oauth/authorize');

  const [introFinished, setIntroFinished] = React.useState(() => {
    return typeof sessionStorage !== 'undefined' && sessionStorage.getItem('athar_intro_seen') === 'true' && !authLoading;
  });

  // 0. OAuth 2.0 Consent Route for Amazon Alexa Account Linking
  if (isAlexaOAuthRoute) {
    if (authLoading) {
      return <IntroScreen authLoading={authLoading} onFinished={() => {}} />;
    }
    return <AlexaAuthorizeView />;
  }

  // 1. Serene Opening / Loading Intro Screen
  if (!introFinished || authLoading) {
    return (
      <IntroScreen
        authLoading={authLoading}
        onFinished={() => setIntroFinished(true)}
      />
    );
  }

  // 2. Unauthenticated Visitor Landing Page
  if (!currentUser) {
    return <LandingView />;
  }

  // 3. Authenticated App Experience
  const renderActiveView = () => {
    switch (activeTab) {
      case 'tasks':
        return <TasksView />;
      case 'notes':
        return <NotesView />;
      case 'timeline':
        return <TimelineView />;
      case 'insights':
        return <InsightsView />;
      case 'settings':
        return <SettingsView />;
      case 'home':
      default:
        return <HomeView />;
    }
  };

  return (
    <div className="flex h-screen h-[100dvh] w-full overflow-hidden bg-canvas text-brown-espresso" dir={dir}>
      {/* Desktop Sidebar */}
      <Sidebar />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 h-full h-[100dvh] overflow-hidden">
        <Header />

        <main className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-8 lg:p-10 pb-20 md:pb-10">
          {renderActiveView()}
        </main>
      </div>

      {/* Mobile Navigation Dock */}
      <MobileNav />

      {/* Global Modals & Dialogs */}
      <TaskModal />
      <NoteModal />
      <CommandSearch />
      <DetailModal />
      <SettingsModal />
      <ProfileModal />
      <ClaudeConnectModal />
      <RemindersModal />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <AtharProvider>
          <MainAppContent />
        </AtharProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}
