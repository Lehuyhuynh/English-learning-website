import React, { useContext } from 'react';
import { Course, Lesson } from '../../types';
import { SettingsContext } from '../../contexts/SettingsContext';

interface CourseDetailProps {
  course: Course;
  onSelectLesson: (lesson: Lesson) => void;
  onSelectHomework: (lesson: Lesson) => void;
  onBack: () => void;
  onBackToCourseList: () => void;
}

const CourseDetail: React.FC<CourseDetailProps> = ({ course, onSelectLesson, onSelectHomework, onBack, onBackToCourseList }) => {
  const settings = useContext(SettingsContext);
  const { t, isLoggedIn } = settings || {};
  if (!t) return null;

  return (
    <div className="p-6 md:p-8 h-full overflow-y-auto">
      <header className="mb-8">
        <button onClick={onBack} className="text-secondary hover:text-primary dark:hover:text-accent mb-4 flex items-center gap-2">
            <i className="fa-solid fa-arrow-left"></i>
            {t('courses.backToOverview')}
        </button>
        <h1 onClick={onBackToCourseList} className="text-4xl font-bold text-primary dark:text-accent cursor-pointer hover:underline">{t(course.titleKey)}</h1>
        <p className="text-dark-text dark:text-slate-300 mt-2">{t(course.descriptionKey)}</p>
      </header>
      
      <div className="space-y-4">
        {course.lessons.map((lesson, index) => {
          const isLocked = !isLoggedIn && index > 0;
          return (
            <div 
              key={lesson.id} 
              className={`bg-white dark:bg-slate-800 rounded-lg shadow-sm transition-shadow duration-200 overflow-hidden ${isLocked ? 'opacity-60 cursor-not-allowed' : 'hover:shadow-md'}`}
            >
              {/* Lesson Row */}
              <div
                onClick={!isLocked ? () => onSelectLesson(lesson) : undefined}
                className={`p-4 flex justify-between items-center ${!isLocked ? 'cursor-pointer hover:bg-secondary/5 dark:hover:bg-secondary/10' : ''}`}
              >
                <div className="flex items-center gap-4">
                  <i className={`fa-solid ${isLocked ? 'fa-lock' : 'fa-book-open'} text-accent w-5 text-center text-lg`}></i>
                  <span className="text-lg text-dark-text dark:text-light-text font-semibold">{t(lesson.titleKey)}</span>
                  {!isLoggedIn && index === 0 && (
                    <span className="bg-highlight text-primary text-xs font-bold px-2 py-1 rounded-full">{t('courses.lesson.freeTag')}</span>
                  )}
                </div>
                {!isLocked && <i className="fa-solid fa-chevron-right text-secondary"></i>}
              </div>
              
              {/* Homework Row */}
              <div
                onClick={!isLocked ? () => onSelectHomework(lesson) : undefined}
                className={`p-4 flex justify-between items-center bg-gray-50/50 dark:bg-slate-800/50 border-t border-gray-200 dark:border-slate-700 ${!isLocked ? 'cursor-pointer hover:bg-secondary/10 dark:hover:bg-secondary/20' : ''}`}
              >
                <div className="flex items-center gap-4">
                    <i className={`fa-solid ${isLocked ? 'fa-lock' : 'fa-house-laptop'} text-highlight w-5 text-center text-lg`}></i>
                    <span className="text-md text-dark-text dark:text-slate-300">{`${t('courses.lesson.homeworkForLesson')} ${index + 1}`}</span>
                </div>
                {!isLocked && <i className="fa-solid fa-chevron-right text-secondary"></i>}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default CourseDetail;