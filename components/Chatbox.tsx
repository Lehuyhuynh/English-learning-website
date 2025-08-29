import React, { useState, useContext, useEffect, useRef } from 'react';
import { SettingsContext } from '../contexts/SettingsContext';
import Spinner from './common/Spinner';

const Chatbox: React.FC = () => {
  const settings = useContext(SettingsContext);
  const [userInput, setUserInput] = useState('');
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (settings?.isChatboxOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [settings?.chatMessages, settings?.isChatboxOpen]);

  if (!settings) return null;

  const {
    t,
    isChatboxOpen,
    setIsChatboxOpen,
    chatMessages,
    sendChatMessage,
    isChatbotLoading,
  } = settings;

  const handleSend = () => {
    if (!userInput.trim()) return;
    sendChatMessage(userInput);
    setUserInput('');
  };

  if (!isChatboxOpen) {
    return (
      <button
        onClick={() => setIsChatboxOpen(true)}
        className="fixed bottom-6 right-6 bg-secondary text-white w-16 h-16 rounded-full shadow-lg flex items-center justify-center text-2xl z-50 hover:bg-primary transition-colors"
        aria-label="Open chat"
      >
        <i className="fa-solid fa-comments"></i>
      </button>
    );
  }

  return (
    <div className="fixed bottom-6 right-6 w-[90vw] max-w-sm h-[70vh] max-h-[600px] bg-white dark:bg-slate-800 rounded-xl shadow-2xl flex flex-col z-50 transition-all">
      {/* Header */}
      <header className="flex items-center justify-between p-4 bg-primary text-white rounded-t-xl">
        <h3 className="font-bold text-lg">{t('chatbox.title')}</h3>
        <button onClick={() => setIsChatboxOpen(false)} className="text-xl hover:opacity-75">
          <i className="fa-solid fa-xmark"></i>
        </button>
      </header>

      {/* Messages */}
      <div className="flex-grow p-4 overflow-y-auto">
        {chatMessages.map((msg, index) => (
          <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} mb-3`}>
            <div className={`max-w-xs p-3 rounded-lg ${msg.role === 'user' ? 'bg-secondary text-white' : 'bg-gray-200 dark:bg-slate-700 text-dark-text dark:text-light-text'}`}>
              <p className="whitespace-pre-wrap text-sm">{msg.text}</p>
            </div>
          </div>
        ))}
        {isChatbotLoading && chatMessages.length > 0 && (
          <div className="flex justify-start mb-3">
             <div className="max-w-xs p-3 rounded-lg bg-gray-200 dark:bg-slate-700">
                <Spinner />
             </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-4 border-t border-gray-200 dark:border-slate-700">
        <div className="flex gap-2">
          <input
            type="text"
            value={userInput}
            onChange={(e) => setUserInput(e.target.value)}
            placeholder={t('chatbox.placeholder')}
            className="flex-grow p-2 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-secondary focus:outline-none bg-white dark:bg-slate-700 text-dark-text dark:text-light-text"
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            disabled={isChatbotLoading}
          />
          <button
            onClick={handleSend}
            disabled={isChatbotLoading || !userInput.trim()}
            className="bg-secondary text-white font-bold py-2 px-4 rounded-lg hover:bg-primary transition-colors disabled:bg-gray-400 flex items-center justify-center"
          >
            <i className="fa-solid fa-paper-plane"></i>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Chatbox;
