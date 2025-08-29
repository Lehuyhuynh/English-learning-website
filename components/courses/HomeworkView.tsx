


import React, { useState, useEffect, useContext } from 'react';
import { Course, Lesson, LessonContent, HomeworkExercise } from '../../types';
import { SettingsContext } from '../../contexts/SettingsContext';
import { generateLessonContent } from '../../services/geminiService';
import Card from '../common/Card';
import Spinner from '../common/Spinner';

interface HomeworkViewProps {
  course: Course;
  lesson: Lesson;
  onBack: () => void;
  onBackToCourseList: () => void;
  cache: Record<string, LessonContent>;
  setCache: (key: string, content: LessonContent) => void;
}

const HomeworkView: React.FC<HomeworkViewProps> = ({ course, lesson, onBack, onBackToCourseList, cache, setCache }) => {
  const [homework, setHomework] = useState<HomeworkExercise[] | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const [userAnswers, setUserAnswers] = useState<Record<number, string>>({});
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);
  const [score, setScore] = useState<number>(0);
  const [explanationLangs, setExplanationLangs] = useState<Record<number, 'en' | 'vi'>>({});

  const settings = useContext(SettingsContext);
  const { t, uiLanguage } = settings || {};

  useEffect(() => {
    const fetchHomework = async () => {
      if (!t || !uiLanguage) return;
      const cacheKey = `${course.id}-${lesson.id}`;
      setLoading(true);
      setError(null);
      
      const processContent = (content: LessonContent) => {
        setHomework(content.homework);
        // Initialize explanation languages based on current UI language
        const initialLangs: Record<number, 'en' | 'vi'> = {};
        content.homework.forEach((_, index) => {
          initialLangs[index] = uiLanguage;
        });
        setExplanationLangs(initialLangs);
      };

      if (cache[cacheKey]) {
        processContent(cache[cacheKey]);
      } else {
        try {
          const lessonContent = await generateLessonContent(course.topic, t(lesson.titleKey));
          setCache(cacheKey, lessonContent);
          processContent(lessonContent);
        // FIX: Corrected the malformed try-catch block which was causing scope issues.
        } catch (e: any) {
          setError(t('courses.error'));
        }
      }
      setLoading(false);
    };
    
    fetchHomework();
  }, [course, lesson, t, cache, setCache, uiLanguage]);

  const handleAnswerChange = (index: number, answer: string) => {
    setUserAnswers(prev => ({ ...prev, [index]: answer }));
  };

  const handleSubmit = () => {
    if (!homework) return;
    let correctCount = 0;
    homework.forEach((hw, index) => {
        const userAnswer = userAnswers[index]?.trim().toLowerCase();
        const correctAnswer = hw.answer.trim().toLowerCase();
        if (userAnswer === correctAnswer) {
            correctCount++;
        }
    });
    setScore(correctCount);
    setIsSubmitted(true);
  };

  const handleTryAgain = () => {
    // Shuffle the homework questions for a new attempt
    if (homework) {
      const shuffledHomework = [...homework];
      // Fisher-Yates shuffle algorithm
      for (let i = shuffledHomework.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffledHomework[i], shuffledHomework[j]] = [shuffledHomework[j], shuffledHomework[i]];
      }
      setHomework(shuffledHomework);
    }
    
    // Reset state
    setUserAnswers({});
    setScore(0);
    setIsSubmitted(false);
  };

  const handleToggleExplanationLang = (index: number) => {
    setExplanationLangs(prev => ({
      ...prev,
      [index]: prev[index] === 'en' ? 'vi' : 'en'
    }));
  };

  if (!t || !homework) {
      return (
        <div className="p-6 md:p-8 h-full overflow-y-auto">
            {loading && <div className="flex justify-center items-center h-full"><Spinner /></div>}
        </div>
      );
  }

  const renderSkeleton = () => (
    <div className="space-y-6 animate-pulse">
      <Card><div className="h-28 bg-gray-200 dark:bg-slate-700 rounded"></div></Card>
      <Card><div className="h-28 bg-gray-200 dark:bg-slate-700 rounded"></div></Card>
    </div>
  );

  const renderQuiz = () => (
    <Card>
      <div className="space-y-6">
        {homework.map((hw, index) => (
          <div key={`${hw.question}-${index}`} className="bg-gray-100 dark:bg-slate-700 p-4 rounded-md">
            <p className="text-dark-text dark:text-slate-300 mb-3"><span className="font-semibold">{index + 1}. {hw.type}:</span> {hw.question}</p>
            {hw.options && hw.options.length > 0 ? (
              <div className="space-y-2">
                {hw.options.map((option, optIndex) => (
                  <label key={optIndex} className="flex items-center gap-3 p-2 rounded-md hover:bg-gray-200 dark:hover:bg-slate-600 cursor-pointer">
                    <input
                      type="radio"
                      name={`question-${index}`}
                      value={option}
                      checked={userAnswers[index] === option}
                      onChange={(e) => handleAnswerChange(index, e.target.value)}
                      className="form-radio h-4 w-4 text-secondary focus:ring-secondary"
                    />
                    <span className="text-dark-text dark:text-slate-300">{option}</span>
                  </label>
                ))}
              </div>
            ) : (
              <input
                type="text"
                value={userAnswers[index] || ''}
                onChange={(e) => handleAnswerChange(index, e.target.value)}
                className="w-full p-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-secondary focus:outline-none transition-shadow bg-white dark:bg-slate-800 text-dark-text dark:text-light-text"
              />
            )}
          </div>
        ))}
      </div>
      <button 
        onClick={handleSubmit} 
        disabled={Object.keys(userAnswers).length !== homework.length}
        className="mt-6 w-full bg-secondary text-white font-bold py-3 px-6 rounded-lg hover:bg-primary transition-colors duration-300 disabled:bg-gray-400 flex items-center justify-center gap-2"
      >
        <i className="fa-solid fa-check"></i> {t('courses.lesson.submit')}
      </button>
    </Card>
  );

  const renderResults = () => (
    <div>
      <Card className="mb-6 text-center">
        <h2 className="text-2xl font-bold text-primary dark:text-accent mb-2">{t('courses.lesson.results')}</h2>
        <p className="text-3xl font-bold text-secondary">{t('courses.lesson.yourScore').replace('{score}', score.toString()).replace('{total}', homework.length.toString())}</p>
        <button onClick={handleTryAgain} className="mt-4 bg-highlight text-primary font-bold py-2 px-5 rounded-lg hover:opacity-90 transition-opacity">
            <i className="fa-solid fa-rotate-right mr-2"></i>{t('courses.lesson.tryAgain')}
        </button>
      </Card>

      <div className="space-y-4">
        {homework.map((hw, index) => {
          const userAnswer = userAnswers[index] || "";
          const isCorrect = userAnswer.trim().toLowerCase() === hw.answer.trim().toLowerCase();
          const explanationLang = explanationLangs[index] || 'en';
          return (
            <Card key={`${hw.question}-${index}`} className={isCorrect ? 'border-l-4 border-green-500' : 'border-l-4 border-red-500'}>
              <p className="font-semibold text-dark-text dark:text-light-text mb-2">{index + 1}. {hw.question}</p>
              <div className={`p-2 rounded-md mb-2 ${isCorrect ? 'bg-green-100 dark:bg-green-900/30' : 'bg-red-100 dark:bg-red-900/30'}`}>
                <p className="text-sm font-bold text-dark-text dark:text-slate-300">{t('courses.lesson.yourAnswer')}</p>
                <div className="flex items-center gap-2">
                  {isCorrect ? <i className="fa-solid fa-check text-green-600"></i> : <i className="fa-solid fa-times text-red-600"></i>}
                  <p className="text-dark-text dark:text-light-text">{userAnswer || <span className="italic text-gray-500">No answer</span>}</p>
                </div>
              </div>
              {!isCorrect && (
                  <div className="p-2 rounded-md mb-2 bg-gray-100 dark:bg-slate-700">
                      <p className="text-sm font-bold text-dark-text dark:text-slate-300">{t('courses.lesson.correctAnswer')}</p>
                      <p className="text-dark-text dark:text-light-text">{hw.answer}</p>
                  </div>
              )}
              <div className="p-2 rounded-md bg-blue-100 dark:bg-blue-900/30">
                <div className="flex justify-between items-center mb-1">
                    <p className="text-sm font-bold text-blue-800 dark:text-blue-300">{t('courses.lesson.explanation')}</p>
                    <button 
                        onClick={() => handleToggleExplanationLang(index)}
                        className="text-xs text-secondary hover:underline font-semibold"
                    >
                        { explanationLang === 'en' ? t('courses.lesson.viewInVietnamese') : t('courses.lesson.viewInEnglish') }
                    </button>
                </div>
                <p className="text-blue-700 dark:text-blue-200">
                    { explanationLang === 'en' ? hw.explanation.en : hw.explanation.vi }
                </p>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="p-6 md:p-8 h-full overflow-y-auto">
      <header className="mb-6">
        <button onClick={onBack} className="text-secondary hover:text-primary dark:hover:text-accent mb-4 flex items-center gap-2">
            <i className="fa-solid fa-arrow-left"></i>
            {t('courses.backToLessons')}
        </button>
        <h1 className="text-3xl md:text-4xl font-bold text-primary dark:text-accent">{t('courses.lesson.homework')}</h1>
        <p className="text-dark-text dark:text-slate-300 mt-1">{t(lesson.titleKey)}</p>
        <p onClick={onBackToCourseList} className="text-dark-text dark:text-slate-300 mt-1 cursor-pointer hover:underline">{t(course.titleKey)}</p>
      </header>

      {loading && renderSkeleton()}
      
      {error && <p className="text-red-500 bg-red-100 dark:bg-red-900/50 p-3 rounded-lg text-center">{error}</p>}

      {!loading && homework && homework.length > 0 && (
         isSubmitted ? renderResults() : renderQuiz()
      )}
      
       {!loading && homework && homework.length === 0 && (
         <Card>
            <p className="text-center text-gray-500 dark:text-slate-400">No homework for this lesson.</p>
         </Card>
       )}
    </div>
  );
};

export default HomeworkView;