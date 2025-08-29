import React, { useContext } from 'react';
import Sidebar from './components/Sidebar';
import VocabularyBuilder from './components/VocabularyBuilder';
import ConversationPractice from './components/ConversationPractice';
import GrammarChecker from './components/GrammarChecker';
import PronunciationHelper from './components/PronunciationHelper';
import Courses from './components/Courses';
import StudyPlanner from './components/StudyPlanner';
import TOEIC from './components/TOEIC';
import Home from './components/Home';
import Chatbox from './components/Chatbox';
import { AppView } from './types';
import { SettingsProvider, SettingsContext } from './contexts/SettingsContext';
import Login from './components/Login';

const MainAppLayout: React.FC = () => {
  const settings = useContext(SettingsContext);
  if (!settings) return null; // Should not happen within provider
  const { currentView } = settings;

  const renderContent = () => {
    switch (currentView) {
      case AppView.HOME:
        return <Home />;
      case AppView.VOCABULARY:
        return <VocabularyBuilder />;
      case AppView.CONVERSATION:
        return <ConversationPractice />;
      case AppView.GRAMMAR:
        return <GrammarChecker />;
      case AppView.PRONUNCIATION:
        return <PronunciationHelper />;
      case AppView.COURSES:
        return <Courses />;
      case AppView.STUDY_PLAN:
        return <StudyPlanner />;
      case AppView.TOEIC:
        return <TOEIC />;
      case AppView.LOGIN:
        return <Login />;
      default:
        return <Home />;
    }
  };

  return (
    <div className="flex flex-col md:flex-row h-screen font-sans">
      <Sidebar />
      <main className="flex-1 bg-light-bg dark:bg-slate-900 overflow-hidden">
        {renderContent()}
      </main>
      <Chatbox />
    </div>
  );
}

const App: React.FC = () => {
  return (
    <SettingsProvider>
      <MainAppLayout />
    </SettingsProvider>
  );
};

export default App;