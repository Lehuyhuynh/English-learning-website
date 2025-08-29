import React, { useContext } from 'react';
import { SettingsContext } from '../contexts/SettingsContext';
import Card from './common/Card';

const About: React.FC = () => {
  const settings = useContext(SettingsContext);
  if (!settings) return null;
  const { t } = settings;

  const advantages = [
    { icon: 'fa-solid fa-clock', titleKey: 'aboutUs.advantages.advantage1_title', descKey: 'aboutUs.advantages.advantage1_desc' },
    { icon: 'fa-solid fa-bolt-lightning', titleKey: 'aboutUs.advantages.advantage2_title', descKey: 'aboutUs.advantages.advantage2_desc' },
    { icon: 'fa-solid fa-user-graduate', titleKey: 'aboutUs.advantages.advantage3_title', descKey: 'aboutUs.advantages.advantage3_desc' },
  ];

  const tutors = [
    { icon: 'fa-solid fa-comment-dots', nameKey: 'aboutUs.tutors.tutor1_name', roleKey: 'aboutUs.tutors.tutor1_role', descKey: 'aboutUs.tutors.tutor1_desc' },
    { icon: 'fa-solid fa-microscope', nameKey: 'aboutUs.tutors.tutor2_name', roleKey: 'aboutUs.tutors.tutor2_role', descKey: 'aboutUs.tutors.tutor2_desc' },
  ];

  return (
    <div className="p-6 md:p-8 h-full overflow-y-auto">
      <header className="text-center mb-12">
        <h1 className="text-5xl font-bold text-primary dark:text-accent">{t('aboutUs.title')}</h1>
        <p className="text-xl text-dark-text dark:text-slate-300 mt-3 max-w-3xl mx-auto">{t('aboutUs.description')}</p>
      </header>

      {/* Advantages Section */}
      <section className="mb-12">
        <h2 className="text-3xl font-bold text-center text-secondary dark:text-highlight mb-8">{t('aboutUs.advantages.title')}</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {advantages.map(adv => (
            <Card key={adv.titleKey} className="text-center">
              <i className={`${adv.icon} text-4xl text-highlight mb-4`}></i>
              <h3 className="text-xl font-bold text-primary dark:text-accent mb-2">{t(adv.titleKey)}</h3>
              <p className="text-dark-text dark:text-slate-300">{t(adv.descKey)}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* Tutors Section */}
      <section className="mb-12 bg-gray-50 dark:bg-slate-800/50 py-12 rounded-lg">
        <h2 className="text-3xl font-bold text-center text-secondary dark:text-highlight mb-8">{t('aboutUs.tutors.title')}</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto px-4">
          {tutors.map(tutor => (
            <Card key={tutor.nameKey} className="flex flex-col md:flex-row items-center gap-6 text-center md:text-left">
              <div className="bg-secondary text-white rounded-full w-24 h-24 flex items-center justify-center flex-shrink-0">
                <i className={`${tutor.icon} text-4xl`}></i>
              </div>
              <div>
                <h3 className="text-2xl font-bold text-primary dark:text-accent">{t(tutor.nameKey)}</h3>
                <p className="font-semibold text-highlight mb-2">{t(tutor.roleKey)}</p>
                <p className="text-dark-text dark:text-slate-300">{t(tutor.descKey)}</p>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* Contact Section */}
      <section>
        <h2 className="text-3xl font-bold text-center text-secondary dark:text-highlight mb-8">{t('aboutUs.contact.title')}</h2>
        <Card className="max-w-2xl mx-auto text-center">
          <p className="text-dark-text dark:text-slate-300 mb-6">{t('aboutUs.contact.description')}</p>
          <div className="flex flex-col sm:flex-row justify-center items-center gap-6">
            <a href="mailto:support@echolearn.ai" className="bg-secondary text-white font-bold py-3 px-6 rounded-lg hover:bg-primary transition-colors duration-300 flex items-center gap-2">
              <i className="fa-solid fa-envelope"></i>
              {t('aboutUs.contact.email')}
            </a>
            <div className="flex items-center gap-4">
              <span className="font-semibold text-dark-text dark:text-slate-300">{t('aboutUs.contact.social')}:</span>
              <div className="flex gap-4 text-2xl">
                <a href="#" aria-label="Facebook" className="text-secondary hover:text-primary dark:text-accent dark:hover:text-highlight"><i className="fab fa-facebook"></i></a>
                <a href="#" aria-label="Twitter" className="text-secondary hover:text-primary dark:text-accent dark:hover:text-highlight"><i className="fab fa-twitter"></i></a>
                <a href="#" aria-label="Instagram" className="text-secondary hover:text-primary dark:text-accent dark:hover:text-highlight"><i className="fab fa-instagram"></i></a>
              </div>
            </div>
          </div>
        </Card>
      </section>
    </div>
  );
};

export default About;