import React, { useContext, useState, useEffect } from 'react';
import { SettingsContext } from '../contexts/SettingsContext';
import { AppView } from '../types';
import Card from './common/Card';

const Home: React.FC = () => {
  const settings = useContext(SettingsContext);
  if (!settings) return null;
  const { t, setCurrentView } = settings;

  // State for the ad carousel
  const adKeys = ['ad1', 'ad2', 'ad3'];
  const [currentAdIndex, setCurrentAdIndex] = useState(0);
  
  // State for the contact form
  const [contactEmail, setContactEmail] = useState('');
  const [contactPhone, setContactPhone] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);
  
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentAdIndex(prevIndex => (prevIndex + 1) % adKeys.length);
    }, 5000); // Change slide every 5 seconds
    return () => clearInterval(timer);
  }, [adKeys.length]);

  const quickAccessItems = [
    { icon: 'fa-solid fa-book-open', title: t('home.vocabCard'), view: AppView.VOCABULARY },
    { icon: 'fa-solid fa-comments', title: t('home.convoCard'), view: AppView.CONVERSATION },
    { icon: 'fa-solid fa-graduation-cap', title: t('home.coursesCard'), view: AppView.COURSES },
    { icon: 'fa-solid fa-file-alt', title: t('home.toeicCard'), view: AppView.TOEIC },
  ];

  const tutors = [
    { icon: 'fa-solid fa-comment-dots', nameKey: 'aboutUs.tutors.tutor1_name', roleKey: 'aboutUs.tutors.tutor1_role', descKey: 'aboutUs.tutors.tutor1_desc' },
    { icon: 'fa-solid fa-microscope', nameKey: 'aboutUs.tutors.tutor2_name', roleKey: 'aboutUs.tutors.tutor2_role', descKey: 'aboutUs.tutors.tutor2_desc' },
  ];

  const toeicCerts = [
    { icon: 'fa-solid fa-headphones-simple', titleKey: 'home.toeicCerts.lr_title', descKey: 'home.toeicCerts.lr_desc' },
    { icon: 'fa-solid fa-keyboard', titleKey: 'home.toeicCerts.sw_title', descKey: 'home.toeicCerts.sw_desc' },
    { icon: 'fa-solid fa-person-walking-arrow-right', titleKey: 'home.toeicCerts.bridge_title', descKey: 'home.toeicCerts.bridge_desc' },
  ];

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // In a real app, you would handle the form submission (e.g., send to an API)
    setIsSubmitted(true);
  };

  const handleResetForm = () => {
    setContactEmail('');
    setContactPhone('');
    setContactMessage('');
    setIsSubmitted(false);
  };

  return (
    <div className="p-6 md:p-8 h-full overflow-y-auto">
      {/* Ad Carousel Section */}
      <section className="mb-12 max-w-6xl mx-auto">
        <div className="relative h-80 md:h-96 rounded-lg shadow-xl overflow-hidden">
            <div className="flex transition-transform duration-700 ease-in-out h-full" style={{ transform: `translateX(-${currentAdIndex * 100}%)` }}>
                {adKeys.map(key => {
                    const adType = t(`home.ads.${key}.type`);
                    return (
                        <div key={key} className="w-full h-full flex-shrink-0 relative text-white">
                            {adType === 'video' ? (
                                <video autoPlay loop muted className="absolute inset-0 w-full h-full object-cover">
                                    <source src={t(`home.ads.${key}.videoSrc`)} type="video/mp4" />
                                </video>
                            ) : (
                                <div
                                    className="absolute inset-0 bg-cover bg-center"
                                    style={{ backgroundImage: `url('${t(`home.ads.${key}.image`)}')` }}
                                ></div>
                            )}
                            <div className="absolute inset-0 bg-black/50"></div>
                            <div className="relative z-10 flex flex-col items-start justify-center h-full p-8 md:p-12">
                                <h3 className="text-3xl md:text-4xl font-bold mb-2">{t(`home.ads.${key}.headline`)}</h3>
                                <p className="text-lg md:text-xl mb-4 max-w-lg">{t(`home.ads.${key}.subheadline`)}</p>
                                <a href="#" className="bg-highlight text-primary font-bold py-2 px-6 rounded-lg hover:bg-opacity-90 transition-all text-lg">
                                    {t(`home.ads.${key}.cta`)}
                                </a>
                            </div>
                        </div>
                    );
                })}
            </div>
             {/* Navigation Dots */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2">
                {adKeys.map((_, index) => (
                    <button
                        key={index}
                        onClick={() => setCurrentAdIndex(index)}
                        className={`w-3 h-3 rounded-full transition-colors ${currentAdIndex === index ? 'bg-white' : 'bg-white/50 hover:bg-white/75'}`}
                        aria-label={`Go to slide ${index + 1}`}
                    ></button>
                ))}
            </div>
        </div>
      </section>

      <header className="text-center mb-12">
        <h1 className="text-5xl font-bold text-primary dark:text-accent">{t('aboutUs.title')}</h1>
        <p className="text-xl text-dark-text dark:text-slate-300 mt-3 max-w-3xl mx-auto">{t('aboutUs.description')}</p>
      </header>

      {/* Quick Access Section */}
      <section className="mb-12">
        <h2 className="text-3xl font-bold text-center text-secondary dark:text-highlight mb-8">{t('home.quickAccess')}</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-5xl mx-auto">
          {quickAccessItems.map(item => (
            <Card
              key={item.view}
              className="flex flex-col items-center justify-center text-center p-4 cursor-pointer hover:border-secondary border-2 border-transparent"
              onClick={() => setCurrentView(item.view)}
            >
              <i className={`${item.icon} text-3xl md:text-4xl text-secondary mb-3`}></i>
              <h3 className="text-base font-bold text-primary dark:text-accent">{item.title}</h3>
            </Card>
          ))}
        </div>
      </section>

      {/* Importance of English Section */}
      <section className="mb-12">
        <h2 className="text-3xl font-bold text-center text-secondary dark:text-highlight mb-8">{t('home.importance.title')}</h2>
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          <div className="text-dark-text dark:text-slate-300 space-y-4 text-lg">
            <p>{t('home.importance.p1')}</p>
            <p>{t('home.importance.p2')}</p>
          </div>
          <div className="p-8 bg-gray-50 dark:bg-slate-800/50 rounded-lg">
            <div className="grid grid-cols-2 gap-8 text-center text-dark-text dark:text-slate-300">
              <div className="flex flex-col items-center p-4 rounded-lg bg-white dark:bg-slate-700 shadow-sm">
                <i className="fa-solid fa-globe text-4xl text-secondary mb-3"></i>
                <span className="font-semibold">{t('home.importance.icon1')}</span>
              </div>
              <div className="flex flex-col items-center p-4 rounded-lg bg-white dark:bg-slate-700 shadow-sm">
                <i className="fa-solid fa-briefcase text-4xl text-secondary mb-3"></i>
                <span className="font-semibold">{t('home.importance.icon2')}</span>
              </div>
              <div className="flex flex-col items-center p-4 rounded-lg bg-white dark:bg-slate-700 shadow-sm">
                <i className="fa-solid fa-lightbulb text-4xl text-secondary mb-3"></i>
                <span className="font-semibold">{t('home.importance.icon3')}</span>
              </div>
              <div className="flex flex-col items-center p-4 rounded-lg bg-white dark:bg-slate-700 shadow-sm">
                <i className="fa-solid fa-plane text-4xl text-secondary mb-3"></i>
                <span className="font-semibold">{t('home.importance.icon4')}</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* TOEIC Certificates Section */}
      <section className="mb-12">
        <h2 className="text-3xl font-bold text-center text-secondary dark:text-highlight mb-8">{t('home.toeicCerts.title')}</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {toeicCerts.map(cert => (
            <Card key={cert.titleKey} className="text-center">
              <i className={`${cert.icon} text-4xl text-highlight mb-4`}></i>
              <h3 className="text-xl font-bold text-primary dark:text-accent mb-2">{t(cert.titleKey)}</h3>
              <p className="text-dark-text dark:text-slate-300">{t(cert.descKey)}</p>
            </Card>
          ))}
        </div>
      </section>

      <hr className="my-12 border-gray-200 dark:border-slate-700 max-w-4xl mx-auto" />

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
        <Card className="max-w-2xl mx-auto">
          {isSubmitted ? (
            <div className="text-center p-8">
              <i className="fa-solid fa-check-circle text-5xl text-green-500 mb-4"></i>
              <h3 className="text-2xl font-bold text-primary dark:text-accent">{t('aboutUs.contact.form.successTitle')}</h3>
              <p className="text-dark-text dark:text-slate-300 mt-2 mb-6">{t('aboutUs.contact.form.successMessage')}</p>
              <button
                onClick={handleResetForm}
                className="bg-secondary text-white font-bold py-2 px-5 rounded-lg hover:bg-primary transition-colors"
              >
                {t('aboutUs.contact.form.sendAnother')}
              </button>
            </div>
          ) : (
            <form onSubmit={handleContactSubmit} className="space-y-6">
              <p className="text-center text-dark-text dark:text-slate-300">{t('aboutUs.contact.description')}</p>
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-dark-text dark:text-slate-300 mb-2">{t('aboutUs.contact.form.emailLabel')}</label>
                <input
                  type="email"
                  id="email"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  placeholder={t('aboutUs.contact.form.emailPlaceholder')}
                  required
                  className="w-full p-3 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-secondary focus:outline-none transition-shadow bg-white dark:bg-slate-700 text-dark-text dark:text-light-text"
                />
              </div>
              <div>
                <label htmlFor="phone" className="block text-sm font-medium text-dark-text dark:text-slate-300 mb-2">{t('aboutUs.contact.form.phoneLabel')}</label>
                <input
                  type="tel"
                  id="phone"
                  value={contactPhone}
                  onChange={(e) => setContactPhone(e.target.value)}
                  placeholder={t('aboutUs.contact.form.phonePlaceholder')}
                  className="w-full p-3 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-secondary focus:outline-none transition-shadow bg-white dark:bg-slate-700 text-dark-text dark:text-light-text"
                />
              </div>
              <div>
                <label htmlFor="message" className="block text-sm font-medium text-dark-text dark:text-slate-300 mb-2">{t('aboutUs.contact.form.messageLabel')}</label>
                <textarea
                  id="message"
                  rows={4}
                  value={contactMessage}
                  onChange={(e) => setContactMessage(e.target.value)}
                  placeholder={t('aboutUs.contact.form.messagePlaceholder')}
                  required
                  className="w-full p-3 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-secondary focus:outline-none transition-shadow bg-white dark:bg-slate-700 text-dark-text dark:text-light-text"
                />
              </div>
              <button
                type="submit"
                className="w-full bg-secondary text-white font-bold py-3 px-6 rounded-lg hover:bg-primary transition-colors duration-300 flex items-center justify-center gap-2"
              >
                <i className="fa-solid fa-paper-plane"></i> {t('aboutUs.contact.form.submitButton')}
              </button>
            </form>
          )}
        </Card>
      </section>
    </div>
  );
};

export default Home;