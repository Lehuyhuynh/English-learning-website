import React, { useContext } from 'react';
import { AppView } from '../types';
import { SettingsContext } from '../contexts/SettingsContext';

const NAV_ITEMS = [
  { view: AppView.HOME, icon: 'fa-solid fa-home', labelKey: 'sidebar.home' },
  { view: AppView.VOCABULARY, icon: 'fa-solid fa-book-open', labelKey: 'sidebar.vocab' },
  { view: AppView.CONVERSATION, icon: 'fa-solid fa-comments', labelKey: 'sidebar.convo' },
  { view: AppView.GRAMMAR, icon: 'fa-solid fa-spell-check', labelKey: 'sidebar.grammar' },
  { view: AppView.PRONUNCIATION, icon: 'fa-solid fa-volume-high', labelKey: 'sidebar.pronounce' },
  { view: AppView.COURSES, icon: 'fa-solid fa-graduation-cap', labelKey: 'sidebar.courses' },
  { view: AppView.STUDY_PLAN, icon: 'fa-solid fa-calendar-days', labelKey: 'sidebar.studyPlan' },
  { view: AppView.TOEIC, icon: 'fa-solid fa-file-alt', labelKey: 'sidebar.toeic' },
];

const Sidebar: React.FC = () => {
  const settings = useContext(SettingsContext);
  if (!settings) return null;
  const { theme, setTheme, uiLanguage, setUiLanguage, t, currentView, setCurrentView, logout, isLoggedIn, currentUser } = settings;

  return (
    <aside className="w-full md:w-64 bg-primary text-light-text flex flex-col p-4 md:p-0 md:h-screen">
      <div 
        onClick={() => setCurrentView(AppView.HOME)} 
        className="text-2xl font-bold p-4 flex items-center gap-3 cursor-pointer hover:bg-secondary/20 transition-colors"
      >
        <i className="fa-solid fa-brain text-highlight"></i>
        <span className="hidden md:inline">{t('sidebar.title')}</span>
      </div>
      <nav className="flex-grow flex flex-row md:flex-col md:mt-6">
        {NAV_ITEMS.map((item) => (
          <button
            key={item.view}
            onClick={() => setCurrentView(item.view)}
            className={`w-full text-left p-4 my-0.5 md:my-1 text-sm md:text-base rounded-lg transition-all duration-200 flex items-center gap-4 hover:bg-secondary ${
              currentView === item.view ? 'bg-secondary shadow-lg' : ''
            }`}
          >
            <i className={`${item.icon} w-6 text-center text-accent`}></i>
            <span className="hidden md:inline">{t(item.labelKey)}</span>
          </button>
        ))}
      </nav>
      
      <div className="p-4 border-t border-secondary/20 mt-auto">
        <button
          onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}
          className="w-full p-2 text-left rounded-lg transition-colors duration-200 flex items-center gap-4 hover:bg-secondary"
          aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
        >
          <i className={`fa-solid ${theme === 'light' ? 'fa-moon' : 'fa-sun'} w-6 text-center text-highlight`}></i>
          <span className="hidden md:inline">{theme === 'light' ? t('sidebar.darkMode') : t('sidebar.lightMode')}</span>
        </button>
         <button
          onClick={() => setUiLanguage(uiLanguage === 'en' ? 'vi' : 'en')}
          className="w-full p-2 text-left rounded-lg transition-colors duration-200 flex items-center gap-4 hover:bg-secondary"
          aria-label={`Switch to ${uiLanguage === 'en' ? 'Vietnamese' : 'English'}`}
        >
          <i className="fa-solid fa-language w-6 text-center text-highlight"></i>
          <span className="hidden md:inline">{uiLanguage === 'en' ? t('sidebar.switchToVietnamese') : t('sidebar.switchToEnglish')}</span>
        </button>

        {isLoggedIn && currentUser && (
          <div className="p-2 my-2 text-center bg-black/20 rounded-lg">
            <p className="font-bold text-sm text-white">{t('sidebar.welcomeUser').replace('{name}', currentUser.name)}</p>
            <p className="text-xs text-accent">{currentUser.role}</p>
          </div>
        )}

        {isLoggedIn ? (
          <button
            onClick={logout}
            className="w-full mt-2 p-2 text-left rounded-lg transition-colors duration-200 flex items-center gap-4 hover:bg-danger"
            aria-label="Logout"
          >
            <i className="fa-solid fa-right-from-bracket w-6 text-center text-highlight"></i>
            <span className="hidden md:inline">{t('sidebar.logout')}</span>
          </button>
        ) : (
          <button
            onClick={() => setCurrentView(AppView.LOGIN)}
            className="w-full mt-2 p-2 text-left rounded-lg transition-colors duration-200 flex items-center gap-4 hover:bg-secondary"
            aria-label="Login"
          >
            <i className="fa-solid fa-right-to-bracket w-6 text-center text-highlight"></i>
            <span className="hidden md:inline">{t('sidebar.login')}</span>
          </button>
        )}
      </div>
    </aside>
  );
};

export default Sidebar;