import React, { useContext } from 'react';
import { Course } from '../../types';
import { SettingsContext } from '../../contexts/SettingsContext';
import Card from '../common/Card';

interface CourseListProps {
  courses: Course[];
  onSelectCourse: (course: Course) => void;
}

const CourseList: React.FC<CourseListProps> = ({ courses, onSelectCourse }) => {
  const settings = useContext(SettingsContext);
  const { t } = settings || {};

  if (!t) return null;

  return (
    <div className="p-6 md:p-8 h-full overflow-y-auto">
      <header className="mb-8">
        <h1 className="text-4xl font-bold text-primary dark:text-accent">{t('courses.title')}</h1>
        <p className="text-dark-text dark:text-slate-300 mt-2">{t('courses.description')}</p>
      </header>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {courses.map(course => (
          <Card 
            key={course.id} 
            className="cursor-pointer hover:border-secondary border-2 border-transparent"
            onClick={() => onSelectCourse(course)}
          >
            <div className="flex flex-col items-center text-center">
              <div className="text-4xl text-secondary mb-4">
                <i className={course.icon}></i>
              </div>
              <h2 className="text-2xl font-bold text-primary dark:text-accent mb-2">{t(course.titleKey)}</h2>
              <p className="text-dark-text dark:text-slate-300">{t(course.descriptionKey)}</p>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};

export default CourseList;
