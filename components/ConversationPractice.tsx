import React, { useState, useEffect, useRef, useContext } from 'react';
import { createChat } from '../services/geminiService';
import { ChatMessage } from '../types';
import type { Chat } from '@google/genai';
import Spinner from './common/Spinner';
import { SettingsContext } from '../contexts/SettingsContext';

const ConversationPractice: React.FC = () => {
  const [chat, setChat] = useState<Chat | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [userInput, setUserInput] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const settings = useContext(SettingsContext);

  useEffect(() => {
    const initChat = async () => {
      setLoading(true);
      const newChat = createChat();
      setChat(newChat);
      
      const responseStream = await newChat.sendMessageStream({ message: "Start the conversation."});
      let initialResponse = "";
      for await (const chunk of responseStream) {
        initialResponse += chunk.text;
      }
      setMessages([{ role: 'model', text: initialResponse }]);
      setLoading(false);
    };
    initChat();
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    if (!userInput.trim() || !chat || loading || !settings) return;

    const userMessage: ChatMessage = { role: 'user', text: userInput };
    setMessages(prev => [...prev, userMessage]);
    setUserInput('');
    setLoading(true);

    try {
      const responseStream = await chat.sendMessageStream({ message: userInput });
      let modelResponse = "";
      
      // Add a placeholder for streaming
      setMessages(prev => [...prev, { role: 'model', text: '' }]);

      for await (const chunk of responseStream) {
        modelResponse += chunk.text;
        setMessages(prev => {
            const newMessages = [...prev];
            newMessages[newMessages.length-1].text = modelResponse;
            return newMessages;
        });
      }

    } catch (error) {
      console.error("Error sending message:", error);
      setMessages(prev => [...prev, { role: 'model', text: settings.t('convoPractice.error') }]);
    } finally {
      setLoading(false);
    }
  };
  
  const { t } = settings || {};
  if (!t) return null;

  return (
    <div className="p-6 md:p-8 h-full flex flex-col">
      <header className="mb-6">
        <h1 className="text-4xl font-bold text-primary dark:text-accent">{t('convoPractice.title')}</h1>
        <p className="text-dark-text dark:text-slate-300 mt-2">{t('convoPractice.description')}</p>
      </header>
      <div className="flex-grow bg-white dark:bg-slate-800/50 rounded-xl shadow-inner p-4 overflow-y-auto mb-4">
        {messages.map((msg, index) => (
          <div key={index} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} mb-4`}>
            <div className={`max-w-prose p-3 rounded-lg ${msg.role === 'user' ? 'bg-secondary text-white' : 'bg-gray-200 dark:bg-slate-700 text-dark-text dark:text-light-text'}`}>
              <p className="whitespace-pre-wrap">{msg.text}</p>
            </div>
          </div>
        ))}
        {loading && messages.length > 0 && <div className="flex justify-start"><Spinner/></div>}
        <div ref={messagesEndRef} />
      </div>
      <div className="flex gap-4">
        <input
          type="text"
          value={userInput}
          onChange={(e) => setUserInput(e.target.value)}
          placeholder={t('convoPractice.placeholder')}
          className="flex-grow p-3 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-secondary focus:outline-none transition-shadow bg-white dark:bg-slate-700 text-dark-text dark:text-light-text"
          onKeyDown={(e) => e.key === 'Enter' && handleSend()}
          disabled={loading}
        />
        <button
          onClick={handleSend}
          disabled={loading || !userInput.trim()}
          className="bg-secondary text-white font-bold py-3 px-6 rounded-lg hover:bg-primary transition-colors duration-300 disabled:bg-gray-400 flex items-center justify-center"
        >
          <i className="fa-solid fa-paper-plane"></i>
        </button>
      </div>
    </div>
  );
};

export default ConversationPractice;
