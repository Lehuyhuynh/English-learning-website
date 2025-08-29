
import React, { useState, useEffect, useContext } from 'react';
import { Course, CourseIntroContent } from '../../types';
import { SettingsContext } from '../../contexts/SettingsContext';
import { generateCourseIntro } from '../../services/geminiService';
import Card from '../common/Card';
import Spinner from '../common/Spinner';

interface CourseIntroProps {
  course: Course;
  onStart: () => void;
  onBack: () => void;
  onBackToCourseList: () => void;
  cache: Record<string, CourseIntroContent>;
  setCache: (key: string, content: CourseIntroContent) => void;
}

const CourseIntro: React.FC<CourseIntroProps> = ({ course, onStart, onBack, onBackToCourseList, cache, setCache }) => {
  const [content, setContent] = useState<CourseIntroContent | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const settings = useContext(SettingsContext);
  const { t, uiLanguage } = settings || {};

  const [introLang, setIntroLang] = useState<'en' | 'vi'>('en');

  useEffect(() => {
    if (uiLanguage) {
      setIntroLang(uiLanguage);
    }
  }, [uiLanguage]);

  useEffect(() => {
    const fetchIntro = async () => {
      if (!t) return;
      const cacheKey = `${course.id}-intro`;
      setLoading(true);
      setError(null);

      if (cache[cacheKey]) {
        setContent(cache[cacheKey]);
        setLoading(false);
        return;
      }

      try {
        const introContent = await generateCourseIntro(course.topic);
        setCache(cacheKey, introContent);
        setContent(introContent);
      } catch (e: any) {
        setError(t('courses.error'));
      } finally {
        setLoading(false);
      }
    };

    fetchIntro();
  }, [course, t, cache, setCache]);

  if (!t) return null;
  
  const renderSkeleton = () => (
    <div className="space-y-6 animate-pulse">
        <Card>
            <div className="h-24 bg-gray-200 dark:bg-slate-700 rounded mb-6"></div>
            <div className="h-32 bg-gray-200 dark:bg-slate-700 rounded"></div>
        </Card>
        <div className="h-12 bg-gray-200 dark:bg-slate-700 rounded w-full"></div>
    </div>
  );

  return (
    <div className="p-6 md:p-8 h-full overflow-y-auto">
      <header className="mb-8">
        <button onClick={onBack} className="text-secondary hover:text-primary dark:hover:text-accent mb-4 flex items-center gap-2">
            <i className="fa-solid fa-arrow-left"></i>
            {t('courses.backToCourses')}
        </button>
        <h1 className="text-4xl font-bold text-primary dark:text-accent">{t('courses.intro.title')}</h1>
        <p onClick={onBackToCourseList} className="text-dark-text dark:text-slate-300 mt-2 cursor-pointer hover:underline">{t(course.titleKey)}</p>
      </header>

      {loading && renderSkeleton()}
      
      {error && <p className="text-red-500 bg-red-100 dark:bg-red-900/50 p-3 rounded-lg text-center">{error}</p>}
      
      {content && !loading && (
        <>
            <div className="text-right mb-4">
                <button
                    onClick={() => setIntroLang(introLang === 'en' ? 'vi' : 'en')}
                    className="text-sm font-semibold text-secondary hover:underline"
                >
                    { introLang === 'en' ? t('courses.lesson.viewInVietnamese') : t('courses.lesson.viewInEnglish') }
                </button>
            </div>
            <div className="space-y-6">
                <Card>
                    <p className="text-dark-text dark:text-slate-300 leading-relaxed">{content.introduction[introLang]}</p>
                </Card>

                <Card>
                    <h2 className="text-2xl font-bold text-secondary mb-4">
                        <i className="fa-solid fa-bullseye mr-3"></i>{t('courses.intro.objectives')}
                    </h2>
                    <ul className="space-y-2 list-disc list-inside text-dark-text dark:text-slate-300">
                        {content.objectives[introLang].map((obj, index) => (
                            <li key={index}>{obj}</li>
                        ))}
                    </ul>
                </Card>
                
                <button
                    onClick={onStart}
                    className="w-full bg-highlight text-primary font-bold py-4 px-6 rounded-lg hover:opacity-90 transition-opacity duration-300 flex items-center justify-center gap-2 text-lg"
                >
                    {t('courses.intro.startButton')} <i className="fa-solid fa-arrow-right"></i>
                </button>
            </div>
        </>
      )}
    </div>
  );
};

export default CourseIntro;