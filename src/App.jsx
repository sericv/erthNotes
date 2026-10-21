import React from 'react';
import { AtharProvider, useAthar } from './context/AtharContext';
import Sidebar from './components/layout/Sidebar';
import Header from './components/layout/Header';
import MobileNav from './components/layout/MobileNav';

// Views
import HomeView from './components/views/HomeView';
import TasksView from './components/views/TasksView';
import NotesView from './components/views/NotesView';
import TimelineView from './components/views/TimelineView';
import InsightsView from './components/views/InsightsView';

// Modals
import TaskModal from './components/forms/TaskModal';
import NoteModal from './components/forms/NoteModal';
import CommandSearch from './components/search/CommandSearch';
import DetailModal from './components/common/DetailModal';
import SettingsModal from './components/views/SettingsModal';

function MainAppContent() {
  const { activeTab } = useAthar();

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
      case 'home':
      default:
        return <HomeView />;
    }
  };

  return (
    <div className="flex min-h-screen bg-canvas text-brown-espresso">
      {/* Desktop Sidebar */}
      <Sidebar />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 pb-16 md:pb-0">
        <Header />

        <main className="flex-1 p-4 sm:p-8 lg:p-10 overflow-y-auto">
          {renderActiveView()}
        </main>
      </div>

      {/* Mobile Navigation Dock */}
      <MobileNav />

      {/* Global Modals & Dialogs (No Memory Modal) */}
      <TaskModal />
      <NoteModal />
      <CommandSearch />
      <DetailModal />
      <SettingsModal />
    </div>
  );
}

export default function App() {
  return (
    <AtharProvider>
      <MainAppContent />
    </AtharProvider>
  );
}
