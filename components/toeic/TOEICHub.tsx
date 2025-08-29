import React, { useContext } from 'react';
import { SettingsContext } from '../../contexts/SettingsContext';
import Card from '../common/Card';

interface TOEICHubProps {
  onStartTest: () => void;
}

const TOEICHub: React.FC<TOEICHubProps> = ({ onStartTest }) => {
  const settings = useContext(SettingsContext);
  const { t } = settings || {};

  if (!t) return null;

  return (
    <div className="p-6 md:p-8 h-full overflow-y-auto">
      <header className="mb-8 text-center">
        <h1 className="text-4xl font-bold text-primary dark:text-accent">{t('toeic.title')}</h1>
        <p className="text-dark-text dark:text-slate-300 mt-2 max-w-3xl mx-auto">{t('toeic.description')}</p>
      </header>
      
      <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Card for Course */}
        <Card className="flex flex-col items-center text-center p-8">
          <i className="fa-solid fa-graduation-cap text-5xl text-secondary mb-4"></i>
          <h2 className="text-2xl font-bold text-primary dark:text-accent mb-2">{t('toeic.courseCard.title')}</h2>
          <p className="text-dark-text dark:text-slate-300 mb-6 flex-grow">{t('toeic.courseCard.description')}</p>
          <div className="mt-auto w-full bg-secondary text-white font-bold py-3 px-5 rounded-lg opacity-60">
            {t('toeic.courseCard.button')}
          </div>
          <p className="text-xs text-gray-500 dark:text-slate-400 mt-2">Find this in the "Courses" sidebar menu.</p>
        </Card>

        {/* Card for Practice Test */}
        <Card className="flex flex-col items-center text-center p-8 cursor-pointer hover:shadow-xl hover:border-highlight border-2 border-transparent" onClick={onStartTest}>
          <i className="fa-solid fa-stopwatch text-5xl text-highlight mb-4"></i>
          <h2 className="text-2xl font-bold text-primary dark:text-accent mb-2">{t('toeic.practiceTestCard.title')}</h2>
          <p className="text-dark-text dark:text-slate-300 mb-6 flex-grow">{t('toeic.practiceTestCard.description')}</p>
          <div className="mt-auto w-full bg-highlight text-primary font-bold py-3 px-5 rounded-lg">
            {t('toeic.practiceTestCard.button')}
          </div>
        </Card>
      </div>
    </div>
  );
};

export default TOEICHub;
