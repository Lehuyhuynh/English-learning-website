import React, { useState, useEffect, useContext } from 'react';
import { Course, Lesson, LessonContent } from '../../types';
import { SettingsContext } from '../../contexts/SettingsContext';
import { generateLessonContent } from '../../services/geminiService';
import Card from '../common/Card';
import Spinner from '../common/Spinner';

interface LessonViewProps {
  course: Course;
  lesson: Lesson;
  onBack: () => void;
  onBackToCourseList: () => void;
  cache: Record<string, LessonContent>;
  setCache: (key: string, content: LessonContent) => void;
}

const LessonView: React.FC<LessonViewProps> = ({ course, lesson, onBack, onBackToCourseList, cache, setCache }) => {
  const [content, setContent] = useState<LessonContent | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showAnswer, setShowAnswer] = useState(false);
  const [showHomeworkAnswers, setShowHomeworkAnswers] = useState<Record<number, boolean>>({});
  const settings = useContext(SettingsContext);
  const { t } = settings || {};

  useEffect(() => {
    const fetchLesson = async () => {
      if (!t) return;
      const cacheKey = `${course.id}-${lesson.id}`;
      setLoading(true);
      setError(null);
      
      if (cache[cacheKey]) {
        setContent(cache[cacheKey]);
        setLoading(false);
        return;
      }
      
      try {
        const lessonContent = await generateLessonContent(course.topic, t(lesson.titleKey));
        setCache(cacheKey, lessonContent);
        setContent(lessonContent);
      } catch (e: any) {
        setError(t('courses.error'));
      } finally {
        setLoading(false);
      }
    };
    
    fetchLesson();
  }, [course, lesson, t, cache, setCache]);
  
  const toggleHomeworkAnswer = (index: number) => {
    setShowHomeworkAnswers(prev => ({
        ...prev,
        [index]: !prev[index],
    }));
  };

  if (!t) return null;

  const renderSkeleton = () => (
    <div className="space-y-6 animate-pulse">
        <Card><div className="h-32 bg-gray-200 dark:bg-slate-700 rounded"></div></Card>
        <Card><div className="h-24 bg-gray-200 dark:bg-slate-700 rounded"></div></Card>
        <Card><div className="h-40 bg-gray-200 dark:bg-slate-700 rounded"></div></Card>
        <Card><div className="h-20 bg-gray-200 dark:bg-slate-700 rounded"></div></Card>
        <Card><div className="h-28 bg-gray-200 dark:bg-slate-700 rounded"></div></Card>
    </div>
  );
  
  return (
    <div className="p-6 md:p-8 h-full overflow-y-auto">
      <header className="mb-6">
        <button onClick={onBack} className="text-secondary hover:text-primary dark:hover:text-accent mb-4 flex items-center gap-2">
            <i className="fa-solid fa-arrow-left"></i>
            {t('courses.backToLessons')}
        </button>
        <h1 className="text-3xl md:text-4xl font-bold text-primary dark:text-accent">{t(lesson.titleKey)}</h1>
        <p onClick={onBackToCourseList} className="text-dark-text dark:text-slate-300 mt-1 cursor-pointer hover:underline">{t(course.titleKey)}</p>
      </header>

      {loading && renderSkeleton()}
      
      {error && <p className="text-red-500 bg-red-100 dark:bg-red-900/50 p-3 rounded-lg text-center">{error}</p>}
      
      {content && !loading && (
        <div className="space-y-6">
          {/* Vocabulary Section */}
          <Card>
            <h2 className="text-2xl font-bold text-secondary mb-4"><i className="fa-solid fa-book-open-reader mr-3"></i>{t('courses.lesson.vocabulary')}</h2>
            <ul className="space-y-3">
              {content.vocabulary.map(item => (
                <li key={item.word}>
                  <p className="font-bold text-dark-text dark:text-light-text">{item.word}</p>
                  <p className="text-sm text-gray-600 dark:text-slate-300 pl-4">{item.definition}</p>
                  <p className="text-sm text-gray-500 dark:text-slate-400 italic pl-4">e.g., "{item.example}"</p>
                </li>
              ))}
            </ul>
          </Card>
          
          {/* Grammar Section */}
          <Card>
            <h2 className="text-2xl font-bold text-secondary mb-4"><i className="fa-solid fa-spell-check mr-3"></i>{t('courses.lesson.grammar')}</h2>
            <h3 className="font-bold text-dark-text dark:text-light-text">{content.grammar.point}</h3>
            <p className="text-dark-text dark:text-slate-300 mt-1">{content.grammar.explanation}</p>
          </Card>
          
          {/* Dialogue Section */}
          <Card>
            <h2 className="text-2xl font-bold text-secondary mb-4"><i className="fa-solid fa-comments mr-3"></i>{t('courses.lesson.dialogue')}</h2>
            <div className="space-y-2">
              {content.dialogue.map((line, index) => (
                <p key={index} className="text-dark-text dark:text-slate-300">
                  <span className="font-bold text-primary dark:text-accent">{line.speaker}:</span> {line.line}
                </p>
              ))}
            </div>
          </Card>
          
          {/* Exercise Section */}
          <Card>
            <h2 className="text-2xl font-bold text-secondary mb-4"><i className="fa-solid fa-pencil mr-3"></i>{t('courses.lesson.exercise')}</h2>
            <p className="text-dark-text dark:text-slate-300 mb-3">{content.exercise.question}</p>
            <div className="bg-gray-100 dark:bg-slate-700 p-3 rounded-md">
                <button onClick={() => setShowAnswer(!showAnswer)} className="text-sm text-secondary hover:underline mb-2">
                    {showAnswer ? t('courses.lesson.hideAnswer') : t('courses.lesson.showAnswer')}
                </button>
                {showAnswer && (
                    <p className="font-bold text-green-700 dark:text-green-400">{content.exercise.answer}</p>
                )}
            </div>
          </Card>
          
          {/* Homework Section */}
          {content.homework && content.homework.length > 0 && (
            <Card>
              <h2 className="text-2xl font-bold text-secondary mb-4"><i className="fa-solid fa-house-laptop mr-3"></i>{t('courses.lesson.homework')}</h2>
              <div className="space-y-4">
                {content.homework.map((hw, index) => (
                  <div key={index} className="bg-gray-100 dark:bg-slate-700 p-3 rounded-md">
                    <p className="text-dark-text dark:text-slate-300 mb-2"><span className="font-semibold">{hw.type}:</span> {hw.question}</p>
                    <button onClick={() => toggleHomeworkAnswer(index)} className="text-sm text-secondary hover:underline mb-2">
                      {showHomeworkAnswers[index] ? t('courses.lesson.hideAnswer') : t('courses.lesson.showAnswer')}
                    </button>
                    {showHomeworkAnswers[index] && (
                      <p className="font-bold text-green-700 dark:text-green-400">{hw.answer}</p>
                    )}
                  </div>
                ))}
              </div>
            </Card>
          )}
        </div>
      )}
    </div>
  );
};

export default LessonView;