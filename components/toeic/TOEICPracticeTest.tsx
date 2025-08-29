import React, { useState, useEffect, useContext } from 'react';
import { TOEICQuestion } from '../../types';
import { SettingsContext } from '../../contexts/SettingsContext';
import { generateTOEICPracticeTest } from '../../services/geminiService';
import Card from '../common/Card';
import Spinner from '../common/Spinner';

interface TOEICPracticeTestProps {
  onBack: () => void;
}

const TEST_DURATION = 15 * 60; // 15 minutes in seconds

const TOEICPracticeTest: React.FC<TOEICPracticeTestProps> = ({ onBack }) => {
  const [questions, setQuestions] = useState<TOEICQuestion[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [userAnswers, setUserAnswers] = useState<Record<number, string>>({});
  const [timeLeft, setTimeLeft] = useState(TEST_DURATION);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [score, setScore] = useState(0);

  const settings = useContext(SettingsContext);
  const { t } = settings || {};

  useEffect(() => {
    const fetchTest = async () => {
      if (!t) return;
      setLoading(true);
      setError(null);
      try {
        const testQuestions = await generateTOEICPracticeTest();
        setQuestions(testQuestions);
      } catch (e) {
        setError(t('toeic.test.error'));
      } finally {
        setLoading(false);
      }
    };
    fetchTest();
  }, [t]);

  useEffect(() => {
    if (loading || isSubmitted || questions.length === 0) return;
    if (timeLeft <= 0) {
      handleSubmit();
      return;
    }
    const timerId = setInterval(() => setTimeLeft(timeLeft - 1), 1000);
    return () => clearInterval(timerId);
  }, [timeLeft, loading, isSubmitted, questions]);

  const handleAnswerSelect = (answer: string) => {
    setUserAnswers(prev => ({ ...prev, [currentQuestionIndex]: answer }));
  };

  const handleSubmit = () => {
    if (isSubmitted) return;
    let correctCount = 0;
    questions.forEach((q, index) => {
      if (userAnswers[index] === q.answer) {
        correctCount++;
      }
    });
    setScore(correctCount);
    setIsSubmitted(true);
  };
  
  const handleTryAgain = () => {
     setQuestions([]);
     setLoading(true);
     setError(null);
     setCurrentQuestionIndex(0);
     setUserAnswers({});
     setTimeLeft(TEST_DURATION);
     setIsSubmitted(false);
     setScore(0);
     
     async function fetchNewTest() {
       if(!t) return;
       try {
        const testQuestions = await generateTOEICPracticeTest();
        setQuestions(testQuestions);
      } catch (e) {
        setError(t('toeic.test.error'));
      } finally {
        setLoading(false);
      }
     }
     fetchNewTest();
  };

  if (!t) return null;

  if (loading) {
    return (
      <div className="p-6 md:p-8 h-full flex flex-col justify-center items-center">
        <Spinner />
        <p className="mt-4 text-dark-text dark:text-slate-300">{t('toeic.test.loading')}</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 md:p-8 h-full flex flex-col justify-center items-center text-center">
        <p className="text-red-500 bg-red-100 dark:bg-red-900/50 p-4 rounded-lg">{error}</p>
        <button onClick={onBack} className="mt-4 bg-secondary text-white font-bold py-2 px-4 rounded-lg">
          {t('toeic.test.back')}
        </button>
      </div>
    );
  }

  if (isSubmitted) {
    return (
      <div className="p-6 md:p-8 h-full overflow-y-auto">
        <header className="text-center mb-6">
          <h1 className="text-3xl font-bold text-primary dark:text-accent">{t('toeic.test.resultsTitle')}</h1>
        </header>
        <Card className="max-w-md mx-auto text-center mb-8">
          <h2 className="text-xl font-semibold text-dark-text dark:text-slate-300 mb-2">{t('toeic.test.yourScore')}</h2>
          <p className="text-5xl font-bold text-secondary">{score} / {questions.length}</p>
        </Card>
        
        <div className="text-center mb-8">
            <button onClick={handleTryAgain} className="bg-highlight text-primary font-bold py-3 px-6 rounded-lg hover:opacity-90">
                {t('toeic.test.tryAgain')}
            </button>
        </div>

        <h2 className="text-2xl font-bold text-center text-primary dark:text-accent mb-4">{t('toeic.test.reviewAnswers')}</h2>
        <div className="space-y-4 max-w-4xl mx-auto">
          {questions.map((q, index) => {
            const userAnswer = userAnswers[index];
            const isCorrect = userAnswer === q.answer;
            return (
              <Card key={index} className={isCorrect ? 'border-l-4 border-green-500' : 'border-l-4 border-red-500'}>
                <p className="font-semibold text-dark-text dark:text-light-text mb-2 whitespace-pre-wrap">{index + 1}. {q.question}</p>
                <div className={`p-2 rounded-md mb-2 ${!isCorrect && userAnswer ? 'bg-red-100 dark:bg-red-900/30' : ''}`}>
                  <p className="text-sm font-bold text-dark-text dark:text-slate-300">{t('courses.lesson.yourAnswer')}</p>
                  <p className="text-dark-text dark:text-light-text">{userAnswer || <span className="italic text-gray-500">No answer</span>}</p>
                </div>
                <div className="p-2 rounded-md mb-2 bg-green-100 dark:bg-green-900/30">
                  <p className="text-sm font-bold text-dark-text dark:text-slate-300">{t('courses.lesson.correctAnswer')}</p>
                  <p className="text-dark-text dark:text-light-text">{q.answer}</p>
                </div>
                <div className="p-2 rounded-md bg-blue-100 dark:bg-blue-900/30">
                  <p className="text-sm font-bold text-blue-800 dark:text-blue-300">{t('courses.lesson.explanation')}</p>
                  <p className="text-blue-700 dark:text-blue-200">{q.explanation}</p>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    );
  }

  const currentQuestion = questions[currentQuestionIndex];
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  
  return (
    <div className="p-6 md:p-8 h-full flex flex-col">
      <header className="mb-4">
        <div className="flex justify-between items-center">
          <h1 onClick={onBack} className="text-2xl font-bold text-primary dark:text-accent cursor-pointer hover:underline">{t('toeic.test.title')}</h1>
          <div className="bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-300 font-bold py-2 px-4 rounded-lg">
            <i className="fa-solid fa-clock mr-2"></i>
            {t('toeic.test.timer').replace('{time}', `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`)}
          </div>
        </div>
      </header>
      
      <Card className="flex-grow flex flex-col">
        <div className="mb-4">
          <p className="text-sm text-gray-500 dark:text-slate-400">{t('toeic.test.question').replace('{current}', (currentQuestionIndex + 1).toString()).replace('{total}', questions.length.toString())}</p>
          <p className="font-semibold text-secondary dark:text-accent">{currentQuestion.section}</p>
        </div>
        <p className="text-lg text-dark-text dark:text-light-text mb-6 flex-grow whitespace-pre-wrap overflow-y-auto">{currentQuestion.question}</p>
        
        <div className="space-y-3">
          {currentQuestion.options.map((option, index) => (
            <label key={index} className={`block p-4 rounded-lg border-2 transition-colors cursor-pointer ${userAnswers[currentQuestionIndex] === option ? 'bg-secondary/20 border-secondary' : 'bg-gray-50 dark:bg-slate-700/50 border-gray-200 dark:border-slate-600 hover:border-secondary/50'}`}>
              <input
                type="radio"
                name={`question-${currentQuestionIndex}`}
                value={option}
                checked={userAnswers[currentQuestionIndex] === option}
                onChange={() => handleAnswerSelect(option)}
                className="hidden"
              />
              <span className="text-dark-text dark:text-light-text">{String.fromCharCode(65 + index)}. {option}</span>
            </label>
          ))}
        </div>
      </Card>
      
      <div className="mt-4 flex justify-between items-center">
        <button 
            onClick={() => setCurrentQuestionIndex(prev => Math.max(0, prev - 1))}
            disabled={currentQuestionIndex === 0}
            className="bg-gray-300 text-gray-800 dark:bg-slate-600 dark:text-light-text font-bold py-2 px-5 rounded-lg hover:bg-gray-400 disabled:opacity-50"
        >
            <i className="fa-solid fa-chevron-left mr-2"></i> {t('toeic.test.prev')}
        </button>
        {currentQuestionIndex === questions.length - 1 ? (
             <button 
                onClick={handleSubmit}
                className="bg-green-600 text-white font-bold py-2 px-5 rounded-lg hover:bg-green-700"
            >
                {t('toeic.test.submit')} <i className="fa-solid fa-check-double ml-2"></i>
            </button>
        ) : (
            <button 
                onClick={() => setCurrentQuestionIndex(prev => Math.min(questions.length - 1, prev + 1))}
                className="bg-secondary text-white font-bold py-2 px-5 rounded-lg hover:bg-primary"
            >
                {t('toeic.test.next')} <i className="fa-solid fa-chevron-right ml-2"></i>
            </button>
        )}
      </div>
    </div>
  );
};

export default TOEICPracticeTest;