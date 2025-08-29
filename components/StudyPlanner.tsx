import React, { useState, useContext, useEffect } from 'react';
import { generateStudyPlan } from '../services/geminiService';
import { StudyPlan, AppFeature } from '../types';
import Spinner from './common/Spinner';
import Card from './common/Card';
import { SettingsContext } from '../contexts/SettingsContext';

const STUDY_PLAN_KEY = 'studyPlan';

const featureIcons: Record<AppFeature, string> = {
  VOCABULARY: 'fa-solid fa-book-open',
  CONVERSATION: 'fa-solid fa-comments',
  GRAMMAR: 'fa-solid fa-spell-check',
  PRONUNCIATION: 'fa-solid fa-volume-high',
  COURSES: 'fa-solid fa-graduation-cap',
};

const StudyPlanner: React.FC = () => {
  const [goal, setGoal] = useState<string>('');
  const [days, setDays] = useState<number>(5);
  const [minutes, setMinutes] = useState<number>(30);
  const [plan, setPlan] = useState<StudyPlan | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const settings = useContext(SettingsContext);
  const { t } = settings || {};

  useEffect(() => {
    try {
      const savedPlan = localStorage.getItem(STUDY_PLAN_KEY);
      if (savedPlan) {
        setPlan(JSON.parse(savedPlan));
      }
    } catch (e) {
      console.error("Failed to parse study plan from localStorage", e);
      setPlan(null);
    }
  }, []);

  const handleGeneratePlan = async () => {
    if (!t) return;
    setLoading(true);
    setError(null);
    try {
      const result = await generateStudyPlan(goal, days, minutes);
      setPlan(result);
      localStorage.setItem(STUDY_PLAN_KEY, JSON.stringify(result));
    } catch (e: any) {
      setError(t('studyPlanner.errorFailure'));
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setPlan(null);
    setGoal('');
    localStorage.removeItem(STUDY_PLAN_KEY);
  };
  
  if (!t) return null;

  const renderForm = () => (
    <div className="max-w-2xl mx-auto">
        <Card>
            <div className="space-y-6">
                <div>
                    <label htmlFor="goal" className="block text-sm font-medium text-dark-text dark:text-slate-300 mb-2">{t('studyPlanner.goalLabel')}</label>
                    <input
                        type="text"
                        id="goal"
                        value={goal}
                        onChange={(e) => setGoal(e.target.value)}
                        placeholder={t('studyPlanner.goalPlaceholder')}
                        className="w-full p-3 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-secondary focus:outline-none transition-shadow bg-white dark:bg-slate-700 text-dark-text dark:text-light-text"
                    />
                </div>
                <div className="flex flex-col sm:flex-row gap-4">
                    <div className="flex-1">
                        <label htmlFor="days" className="block text-sm font-medium text-dark-text dark:text-slate-300 mb-2">{t('studyPlanner.daysLabel')}</label>
                        <input
                            type="number"
                            id="days"
                            value={days}
                            onChange={(e) => setDays(parseInt(e.target.value, 10))}
                            min="1"
                            max="7"
                            className="w-full p-3 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-secondary focus:outline-none transition-shadow bg-white dark:bg-slate-700 text-dark-text dark:text-light-text"
                        />
                    </div>
                    <div className="flex-1">
                         <label htmlFor="minutes" className="block text-sm font-medium text-dark-text dark:text-slate-300 mb-2">{t('studyPlanner.minutesLabel')}</label>
                        <input
                            type="number"
                            id="minutes"
                            value={minutes}
                            onChange={(e) => setMinutes(parseInt(e.target.value, 10))}
                            min="10"
                            step="5"
                            className="w-full p-3 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-secondary focus:outline-none transition-shadow bg-white dark:bg-slate-700 text-dark-text dark:text-light-text"
                        />
                    </div>
                </div>
            </div>
             <button
                onClick={handleGeneratePlan}
                disabled={loading || !goal.trim()}
                className="mt-6 w-full bg-secondary text-white font-bold py-3 px-6 rounded-lg hover:bg-primary transition-colors duration-300 disabled:bg-gray-400 flex items-center justify-center gap-2"
                >
                {loading ? <Spinner /> : <><i className="fa-solid fa-wand-magic-sparkles"></i> {t('studyPlanner.buttonGenerate')}</>}
            </button>
        </Card>
    </div>
  );

  const renderPlan = () => (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-3xl font-bold text-primary dark:text-accent">{t('studyPlanner.yourPlanTitle')}</h2>
        <button onClick={handleReset} className="bg-secondary text-white font-bold py-2 px-4 rounded-lg hover:bg-primary transition-colors duration-300">
           {t('studyPlanner.buttonNewPlan')}
        </button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {Object.entries(plan || {}).map(([day, tasks]) => (
          <Card key={day} className="flex flex-col">
            <h3 className="text-xl font-bold text-secondary dark:text-accent mb-3 border-b border-gray-200 dark:border-slate-700 pb-2">{day}</h3>
            {tasks.length > 0 ? (
                <ul className="space-y-4 flex-grow">
                    {tasks.map((task, index) => (
                        <li key={index} className="flex items-start gap-3">
                            <i className={`${featureIcons[task.feature]} text-accent pt-1`}></i>
                            <div>
                                <p className="font-semibold text-dark-text dark:text-light-text">{task.activity}</p>
                                <p className="text-sm text-gray-500 dark:text-slate-400">{task.description}</p>
                            </div>
                        </li>
                    ))}
                </ul>
            ) : (
                 <div className="flex flex-col items-center justify-center text-center flex-grow h-full text-gray-400 dark:text-slate-500">
                    <i className="fa-solid fa-bed text-3xl mb-2"></i>
                    <p className="font-semibold">{t('studyPlanner.restDay')}</p>
                    <p className="text-xs">{t('studyPlanner.restDayDescription')}</p>
                 </div>
            )}
          </Card>
        ))}
      </div>
    </div>
  );

  return (
    <div className="p-6 md:p-8 h-full overflow-y-auto">
      <header className="mb-8 text-center">
        <h1 className="text-4xl font-bold text-primary dark:text-accent">{t('studyPlanner.title')}</h1>
        <p className="text-dark-text dark:text-slate-300 mt-2 max-w-3xl mx-auto">{t('studyPlanner.description')}</p>
      </header>

      {error && <p className="text-red-500 bg-red-100 dark:bg-red-900/50 dark:text-red-300 p-3 rounded-lg mb-6 text-center max-w-2xl mx-auto">{error}</p>}
      
      {loading && !plan && (
        <div className="flex justify-center mt-8">
            <Spinner />
        </div>
      )}

      {!loading && (plan ? renderPlan() : renderForm())}
    </div>
  );
};

export default StudyPlanner;
