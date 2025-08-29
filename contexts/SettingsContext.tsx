import React, { createContext, useState, useEffect, ReactNode } from 'react';
import { en } from '../locales/en';
import { vi } from '../locales/vi';
import { AppView, ChatMessage, User } from '../types';
import type { Chat } from '@google/genai';
import { createChat } from '../services/geminiService';

const translations = { en, vi };

type Theme = 'light' | 'dark';
type UiLanguage = 'en' | 'vi';

// Helper function to get a value from a nested object using a dot-separated path.
const get = (obj: any, path: string) => path.split('.').reduce((acc, part) => acc && acc[part], obj);

interface SettingsContextType {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  uiLanguage: UiLanguage;
  setUiLanguage: (language: UiLanguage) => void;
  t: (key: string) => string;
  currentView: AppView;
  setCurrentView: (view: AppView) => void;
  isChatboxOpen: boolean;
  setIsChatboxOpen: (isOpen: boolean) => void;
  chatMessages: ChatMessage[];
  sendChatMessage: (message: string) => Promise<void>;
  isChatbotLoading: boolean;
  isLoggedIn: boolean;
  currentUser: User | null;
  login: (user: User) => void;
  logout: () => void;
}

export const SettingsContext = createContext<SettingsContextType | undefined>(undefined);

interface SettingsProviderProps {
  children: ReactNode;
}

export const SettingsProvider: React.FC<SettingsProviderProps> = ({ children }) => {
  const [theme, setTheme] = useState<Theme>(() => {
    const savedTheme = localStorage.getItem('theme') as Theme;
    return savedTheme || 'light';
  });
  
  const [uiLanguage, setUiLanguage] = useState<UiLanguage>(() => {
    return (localStorage.getItem('uiLanguage') as UiLanguage) || 'en';
  });
  
  const [currentView, setCurrentView] = useState<AppView>(AppView.HOME);

  // --- AUTHENTICATION STATE ---
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  
  const login = (user: User) => {
    setCurrentUser(user);
  };
  
  const logout = () => {
    setCurrentUser(null);
    // Reset view to HOME for a consistent experience
    setCurrentView(AppView.HOME);
  };

  const isLoggedIn = currentUser !== null;


  // --- CHATBOX STATE ---
  const [isChatboxOpen, setIsChatboxOpen] = useState<boolean>(false);
  const [chatInstance, setChatInstance] = useState<Chat | null>(null);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [isChatbotLoading, setIsChatbotLoading] = useState<boolean>(true);


  useEffect(() => {
    // Initialize the chat instance and fetch the first message
    const initChat = async () => {
      setIsChatbotLoading(true);
      const newChat = createChat();
      setChatInstance(newChat);

      try {
        const responseStream = await newChat.sendMessageStream({ message: "Start the conversation." });
        let initialResponse = "";
        for await (const chunk of responseStream) {
          initialResponse += chunk.text;
        }
        setChatMessages([{ role: 'model', text: initialResponse }]);
      } catch (error) {
        console.error("Failed to initialize chat:", error);
        setChatMessages([{ role: 'model', text: 'Sorry, I am unable to chat right now.' }]);
      } finally {
        setIsChatbotLoading(false);
      }
    };
    initChat();
  }, []);

  const sendChatMessage = async (message: string) => {
    if (!message.trim() || !chatInstance || isChatbotLoading) return;

    const userMessage: ChatMessage = { role: 'user', text: message };
    setChatMessages(prev => [...prev, userMessage]);
    setIsChatbotLoading(true);

    try {
      const responseStream = await chatInstance.sendMessageStream({ message });
      let modelResponse = "";
      
      // Add a placeholder for the streaming response
      setChatMessages(prev => [...prev, { role: 'model', text: '' }]);

      for await (const chunk of responseStream) {
        modelResponse += chunk.text;
        setChatMessages(prev => {
            const newMessages = [...prev];
            newMessages[newMessages.length - 1].text = modelResponse;
            return newMessages;
        });
      }
    } catch (error) {
        console.error("Error sending chat message:", error);
        setChatMessages(prev => {
            const newMessages = [...prev];
            const lastMessage = newMessages[newMessages.length - 1];
            if (lastMessage && lastMessage.role === 'model' && lastMessage.text === '') {
                 newMessages[newMessages.length - 1] = { role: 'model', text: 'Sorry, an error occurred.' };
            } else {
                newMessages.push({ role: 'model', text: 'Sorry, an error occurred.' });
            }
            return newMessages;
        });
    } finally {
        setIsChatbotLoading(false);
    }
  };

  useEffect(() => {
    const root = window.document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    localStorage.setItem('theme', theme);
  }, [theme]);
  
  useEffect(() => {
    localStorage.setItem('uiLanguage', uiLanguage);
  }, [uiLanguage]);
  
  const t = (key: string): string => {
    const dictionary = translations[uiLanguage];
    const value = get(dictionary, key);
    // Fallback to the key itself if translation is not found
    return value || key;
  };

  return (
    <SettingsContext.Provider value={{ 
      theme, 
      setTheme, 
      uiLanguage,
      setUiLanguage,
      t,
      currentView,
      setCurrentView,
      isChatboxOpen,
      setIsChatboxOpen,
      chatMessages,
      sendChatMessage,
      isChatbotLoading,
      isLoggedIn,
      currentUser,
      login,
      logout
    }}>
      {children}
    </SettingsContext.Provider>
  );
};