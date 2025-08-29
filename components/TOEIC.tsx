import React, { useState } from 'react';
import TOEICHub from './toeic/TOEICHub';
import TOEICPracticeTest from './toeic/TOEICPracticeTest';

type TOEICView = 'hub' | 'practice_test';

const TOEIC: React.FC = () => {
  const [view, setView] = useState<TOEICView>('hub');

  const startTest = () => setView('practice_test');
  const backToHub = () => setView('hub');

  if (view === 'practice_test') {
    return <TOEICPracticeTest onBack={backToHub} />;
  }

  return <TOEICHub onStartTest={startTest} />;
};

export default TOEIC;
