import React, { useContext, useState } from 'react';
import { SettingsContext } from '../contexts/SettingsContext';
import Card from './common/Card';
import { AppView, User } from '../types';

const Login: React.FC = () => {
  const [isRegistering, setIsRegistering] = useState(false);
  const [showSuccessMessage, setShowSuccessMessage] = useState(false);
  
  // Form state
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const settings = useContext(SettingsContext);
  if (!settings) return null;
  const { t, login, setCurrentView } = settings;
  
  const predefinedUsers: User[] = [
    { name: t('login.predefined.user1.name'), role: t('login.predefined.user1.role') },
    { name: t('login.predefined.user2.name'), role: t('login.predefined.user2.role') },
    { name: t('login.predefined.user3.name'), role: t('login.predefined.user3.role') },
    { name: t('login.predefined.user4.name'), role: t('login.predefined.user4.role') },
  ];

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    login({ name: email.split('@')[0], role: 'Learner' });
    setCurrentView(AppView.HOME);
  };

  const handlePredefinedLogin = (user: User) => {
    login(user);
    setCurrentView(AppView.HOME);
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    setShowSuccessMessage(true);
    
    setTimeout(() => {
      setShowSuccessMessage(false);
      setIsRegistering(false);
      setName('');
      setEmail('');
      setPassword('');
    }, 3000);
  };
  
  const renderLogin = () => (
    <>
      <div className="text-center mb-8">
          <div className="inline-block">
            <i className="fa-solid fa-brain text-6xl text-highlight"></i>
          </div>
          <h1 className="text-4xl font-bold text-primary dark:text-accent mt-4">{t('login.title')}</h1>
          <p className="text-dark-text dark:text-slate-300 mt-2">{t('login.description')}</p>
        </div>
        
        <Card>
          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-dark-text dark:text-slate-300 mb-2">{t('login.emailLabel')}</label>
              <input
                type="email"
                id="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t('login.emailPlaceholder')}
                required
                className="w-full p-3 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-secondary focus:outline-none bg-white dark:bg-slate-700 text-dark-text dark:text-light-text"
              />
            </div>
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-dark-text dark:text-slate-300 mb-2">{t('login.passwordLabel')}</label>
              <input
                type="password"
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t('login.passwordPlaceholder')}
                required
                className="w-full p-3 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-secondary focus:outline-none bg-white dark:bg-slate-700 text-dark-text dark:text-light-text"
              />
            </div>
            <button
              type="submit"
              className="w-full bg-secondary text-white font-bold py-3 px-6 rounded-lg hover:bg-primary transition-colors duration-300"
            >
              {t('login.button')}
            </button>
          </form>
        </Card>

        <p className="text-center text-sm text-dark-text dark:text-slate-300 mt-4">
            {t('login.switchToRegisterText')}{' '}
            <button onClick={() => setIsRegistering(true)} className="font-semibold text-secondary hover:underline">
                {t('login.switchToRegisterLink')}
            </button>
        </p>

        <div className="mt-8 text-center">
          <h3 className="text-lg font-semibold text-dark-text dark:text-slate-200 mb-4">{t('login.predefined.title')}</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {predefinedUsers.map(user => (
              <Card 
                key={user.name} 
                onClick={() => handlePredefinedLogin(user)}
                className="cursor-pointer hover:border-secondary border-2 border-transparent p-4"
              >
                  <i className="fa-solid fa-user-circle text-4xl text-secondary mb-2"></i>
                  <p className="font-bold text-primary dark:text-accent">{user.name}</p>
                  <p className="text-xs text-gray-500 dark:text-slate-400">{user.role}</p>
              </Card>
            ))}
          </div>
        </div>
    </>
  );

  const renderRegister = () => {
    if (showSuccessMessage) {
      return (
        <Card className="text-center p-8">
            <i className="fa-solid fa-check-circle text-5xl text-green-500 mb-4 animate-pulse"></i>
            <h3 className="text-2xl font-bold text-primary dark:text-accent">{t('login.register.successTitle')}</h3>
            <p className="text-dark-text dark:text-slate-300 mt-2">{t('login.register.successMessage')}</p>
        </Card>
      );
    }

    return (
      <>
        <div className="text-center mb-8">
            <div className="inline-block">
              <i className="fa-solid fa-user-plus text-6xl text-highlight"></i>
            </div>
            <h1 className="text-4xl font-bold text-primary dark:text-accent mt-4">{t('login.register.title')}</h1>
            <p className="text-dark-text dark:text-slate-300 mt-2">{t('login.register.description')}</p>
          </div>
          
          <Card>
            <form onSubmit={handleRegister} className="space-y-6">
              <div>
                <label htmlFor="name" className="block text-sm font-medium text-dark-text dark:text-slate-300 mb-2">{t('login.register.nameLabel')}</label>
                <input
                  type="text"
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t('login.register.namePlaceholder')}
                  required
                  className="w-full p-3 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-secondary focus:outline-none bg-white dark:bg-slate-700 text-dark-text dark:text-light-text"
                />
              </div>
               <div>
                <label htmlFor="reg-email" className="block text-sm font-medium text-dark-text dark:text-slate-300 mb-2">{t('login.emailLabel')}</label>
                <input
                  type="email"
                  id="reg-email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t('login.emailPlaceholder')}
                  required
                  className="w-full p-3 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-secondary focus:outline-none bg-white dark:bg-slate-700 text-dark-text dark:text-light-text"
                />
              </div>
              <div>
                <label htmlFor="reg-password" className="block text-sm font-medium text-dark-text dark:text-slate-300 mb-2">{t('login.passwordLabel')}</label>
                <input
                  type="password"
                  id="reg-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t('login.passwordPlaceholder')}
                  required
                  className="w-full p-3 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-secondary focus:outline-none bg-white dark:bg-slate-700 text-dark-text dark:text-light-text"
                />
              </div>
              <button
                type="submit"
                className="w-full bg-secondary text-white font-bold py-3 px-6 rounded-lg hover:bg-primary transition-colors duration-300"
              >
                {t('login.register.button')}
              </button>
            </form>
          </Card>

          <p className="text-center text-sm text-dark-text dark:text-slate-300 mt-4">
              {t('login.register.switchToLoginText')}{' '}
              <button onClick={() => setIsRegistering(false)} className="font-semibold text-secondary hover:underline">
                  {t('login.register.switchToLoginLink')}
              </button>
          </p>
      </>
    );
  }

  return (
    <div className="h-full w-full flex items-center justify-center p-4 overflow-y-auto">
      <div className="w-full max-w-md">
        {isRegistering ? renderRegister() : renderLogin()}
      </div>
    </div>
  );
};

export default Login;