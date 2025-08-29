import React, { useState, useContext } from 'react';
import { Course, Lesson, LessonContent, CourseIntroContent } from '../types';
import { SettingsContext } from '../contexts/SettingsContext';
import CourseList from './courses/CourseList';
import CourseIntro from './courses/CourseIntro';
import CourseDetail from './courses/CourseDetail';
import LessonView from './courses/LessonView';
import HomeworkView from './courses/HomeworkView';

// Hardcoded course data for simplicity
const COURSES_DATA: Course[] = [
  {
    id: 'beginner',
    titleKey: 'courses.course.beginner.title',
    descriptionKey: 'courses.course.beginner.description',
    icon: 'fa-solid fa-seedling',
    topic: 'English for absolute beginners',
    lessons: Array.from({ length: 15 }, (_, i) => ({
      id: `l${i + 1}`,
      titleKey: `courses.course.beginner.lessons.l${i + 1}`,
    })),
  },
  {
    id: 'cambridge',
    titleKey: 'courses.course.cambridge.title',
    descriptionKey: 'courses.course.cambridge.description',
    icon: 'fa-solid fa-book-atlas',
    topic: 'Comprehensive English for Young Learners based on Cambridge standards',
    lessons: Array.from({ length: 15 }, (_, i) => ({
      id: `l${i + 1}`,
      titleKey: `courses.course.cambridge.lessons.l${i + 1}`,
    })),
  },
  {
    id: 'communication',
    titleKey: 'courses.course.communication.title',
    descriptionKey: 'courses.course.communication.description',
    icon: 'fa-solid fa-users-line',
    topic: 'Conversational English for young learners focusing on communication skills',
    lessons: Array.from({ length: 15 }, (_, i) => ({
      id: `l${i + 1}`,
      titleKey: `courses.course.communication.lessons.l${i + 1}`,
    })),
  },
  {
    id: 'school',
    titleKey: 'courses.course.school.title',
    descriptionKey: 'courses.course.school.description',
    icon: 'fa-solid fa-arrow-trend-up',
    topic: 'English for school curriculum, focusing on grammar and vocabulary for better grades',
    lessons: Array.from({ length: 15 }, (_, i) => ({
      id: `l${i + 1}`,
      titleKey: `courses.course.school.lessons.l${i + 1}`,
    })),
  },
  {
    id: 'work',
    titleKey: 'courses.course.work.title',
    descriptionKey: 'courses.course.work.description',
    icon: 'fa-solid fa-briefcase',
    topic: 'English for the workplace and professional communication',
    lessons: Array.from({ length: 15 }, (_, i) => ({
      id: `l${i + 1}`,
      titleKey: `courses.course.work.lessons.l${i + 1}`,
    })),
  },
  {
    id: 'ielts',
    titleKey: 'courses.course.ielts.title',
    descriptionKey: 'courses.course.ielts.description',
    icon: 'fa-solid fa-pen-ruler',
    topic: 'IELTS Test Preparation',
    lessons: Array.from({ length: 15 }, (_, i) => ({
      id: `l${i + 1}`,
      titleKey: `courses.course.ielts.lessons.l${i + 1}`,
    })),
  },
  {
    id: 'toeic',
    titleKey: 'courses.course.toeic.title',
    descriptionKey: 'courses.course.toeic.description',
    icon: 'fa-solid fa-award',
    topic: 'TOEIC Test Preparation',
    lessons: [
      { id: 'photo', titleKey: 'courses.course.toeic.lessons.photo' },
      { id: 'response', titleKey: 'courses.course.toeic.lessons.response' },
      { id: 'convo', titleKey: 'courses.course.toeic.lessons.convo' },
      { id: 'talks', titleKey: 'courses.course.toeic.lessons.talks' },
      { id: 'sentences', titleKey: 'courses.course.toeic.lessons.sentences' },
      { id: 'vocab', titleKey: 'courses.course.toeic.lessons.vocab' },
      { id: 'completion', titleKey: 'courses.course.toeic.lessons.completion' },
      { id: 'single_passage', titleKey: 'courses.course.toeic.lessons.single_passage' },
      { id: 'double_passage', titleKey: 'courses.course.toeic.lessons.double_passage' },
      { id: 'business_vocab', titleKey: 'courses.course.toeic.lessons.business_vocab' },
      { id: 'phrasal_verbs', titleKey: 'courses.course.toeic.lessons.phrasal_verbs' },
      { id: 'idioms', titleKey: 'courses.course.toeic.lessons.idioms' },
      { id: 'inference', titleKey: 'courses.course.toeic.lessons.inference' },
      { id: 'details', titleKey: 'courses.course.toeic.lessons.details' },
      { id: 'review', titleKey: 'courses.course.toeic.lessons.review' },
    ],
  },
];

const Courses: React.FC = () => {
    const [courseView, setCourseView] = useState<'list' | 'intro' | 'detail'>('list');
    const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
    const [selectedLesson, setSelectedLesson] = useState<Lesson | null>(null);
    const [selectedHomework, setSelectedHomework] = useState<Lesson | null>(null);
    
    const [lessonContentCache, setLessonContentCache] = useState<Record<string, LessonContent>>({});
    const [courseIntroCache, setCourseIntroCache] = useState<Record<string, CourseIntroContent>>({});

    const settings = useContext(SettingsContext);
    const { t } = settings || {};
    if (!t) return null;

    const handleSelectCourse = (course: Course) => {
        setSelectedCourse(course);
        setCourseView('intro');
    };

    const handleSelectLesson = (lesson: Lesson) => {
        setSelectedLesson(lesson);
        setSelectedHomework(null);
    };

    const handleSelectHomework = (lesson: Lesson) => {
        setSelectedHomework(lesson);
        setSelectedLesson(null);
    };
    
    const backToCourseList = () => {
        setSelectedCourse(null);
        setCourseView('list');
    };

    const backToIntro = () => {
        setCourseView('intro');
    };

    const backToLessons = () => {
        setSelectedLesson(null);
        setSelectedHomework(null);
    };
    
    const setLessonCache = (key: string, content: LessonContent) => {
        setLessonContentCache(prev => ({ ...prev, [key]: content }));
    };
    
    const setIntroCache = (key: string, content: CourseIntroContent) => {
        setCourseIntroCache(prev => ({ ...prev, [key]: content }));
    };

    if (selectedCourse && selectedHomework) {
        return <HomeworkView
            course={selectedCourse}
            lesson={selectedHomework}
            onBack={backToLessons}
            onBackToCourseList={backToCourseList}
            cache={lessonContentCache}
            setCache={setLessonCache}
        />;
    }
    
    if (selectedCourse && selectedLesson) {
        return <LessonView
            course={selectedCourse}
            lesson={selectedLesson}
            onBack={backToLessons}
            onBackToCourseList={backToCourseList}
            cache={lessonContentCache}
            setCache={setLessonCache}
        />;
    }

    if (selectedCourse && courseView === 'detail') {
        return <CourseDetail
            course={selectedCourse}
            onSelectLesson={handleSelectLesson}
            onSelectHomework={handleSelectHomework}
            onBack={backToIntro}
            onBackToCourseList={backToCourseList}
        />;
    }

    if (selectedCourse && courseView === 'intro') {
        return <CourseIntro
            course={selectedCourse}
            onStart={() => setCourseView('detail')}
            onBack={backToCourseList}
            onBackToCourseList={backToCourseList}
            // FIX: Pass cache and setCache props to CourseIntro component.
            cache={courseIntroCache}
            setCache={setIntroCache}
        />;
    }

    return <CourseList courses={COURSES_DATA} onSelectCourse={handleSelectCourse} />;
};

export default Courses;