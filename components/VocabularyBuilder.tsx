import React, { useState, useContext, useEffect } from 'react';
import { translateText, fetchVocabulary } from '../services/geminiService';
import { VocabularyWord, VocabularyHistoryItem } from '../types';
import Spinner from './common/Spinner';
import Card from './common/Card';
import { SettingsContext } from '../contexts/SettingsContext';

const VOCAB_HISTORY_KEY = 'vocabularyHistory';

const VocabularyBuilder: React.FC = () => {
  const [topic, setTopic] = useState<string>('');
  const [translatedTopic, setTranslatedTopic] = useState<string>('');
  const [currentWords, setCurrentWords] = useState<VocabularyWord[]>([]);
  const [history, setHistory] = useState<VocabularyHistoryItem[]>([]);
  const [activeHistoryId, setActiveHistoryId] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoiceURI, setSelectedVoiceURI] = useState<string | undefined>(undefined);

  const settings = useContext(SettingsContext);
  const { t } = settings || {};

  useEffect(() => {
    try {
      const savedHistory = localStorage.getItem(VOCAB_HISTORY_KEY);
      if (savedHistory) {
        setHistory(JSON.parse(savedHistory));
      }
    } catch (e) {
      console.error("Failed to parse vocabulary history from localStorage", e);
      setHistory([]);
    }

    const getVoices = () => {
      const voiceList = window.speechSynthesis.getVoices();
      const englishVoices = voiceList.filter(voice => voice.lang.startsWith('en-'));
      setVoices(englishVoices);
      if (englishVoices.length > 0) {
        const usVoice = englishVoices.find(v => v.lang === 'en-US');
        setSelectedVoiceURI(usVoice ? usVoice.voiceURI : englishVoices[0].voiceURI);
      }
    };

    if (window.speechSynthesis.onvoiceschanged !== undefined) {
      window.speechSynthesis.onvoiceschanged = getVoices;
    }
    getVoices();
  }, []);
  
  const handleReset = () => {
    setTopic('');
    setTranslatedTopic('');
    setCurrentWords([]);
    setError(null);
    setActiveHistoryId(null);
    setLoading(false);
  };

  const handleProcessTopic = async () => {
    if (!t) return;
    if (!topic.trim()) {
      setError(t('vocabBuilder.errorTopic'));
      return;
    }
    setLoading(true);
    setError(null);
    setCurrentWords([]);
    setTranslatedTopic('');
    setActiveHistoryId(null);

    try {
      // Step 1: Translate the topic
      const translation = await translateText(topic);
      setTranslatedTopic(translation);

      // Step 2: Fetch vocabulary using the translated topic
      const words = await fetchVocabulary(translation);
      setCurrentWords(words);

      // Step 3: Update history
      const newHistoryItem: VocabularyHistoryItem = {
        id: Date.now().toString(),
        topic: topic, // Save original topic for display
        words: words,
        timestamp: Date.now(),
      };
      const updatedHistory = [newHistoryItem, ...history];
      setHistory(updatedHistory);
      setActiveHistoryId(newHistoryItem.id);
      localStorage.setItem(VOCAB_HISTORY_KEY, JSON.stringify(updatedHistory));

    } catch (e: any) {
      setError(t('vocabBuilder.errorFailure'));
    } finally {
      setLoading(false);
    }
  };


  const handleSelectHistory = (item: VocabularyHistoryItem) => {
    setTopic(item.topic);
    setCurrentWords(item.words);
    setActiveHistoryId(item.id);
    // Attempt to find the translated topic from a previous run, though not stored directly
    setTranslatedTopic(''); 
    setError(null);
    setLoading(false);
  };

  const handleClearHistory = () => {
    setHistory([]);
    setActiveHistoryId(null);
    localStorage.removeItem(VOCAB_HISTORY_KEY);
  };
  
  const handleSpeak = (text: string) => {
    if (!text.trim() || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const voice = voices.find(v => v.voiceURI === selectedVoiceURI);
    if (voice) {
        utterance.voice = voice;
    }
    window.speechSynthesis.speak(utterance);
  };

  if (!t) return null;

  return (
    <div className="flex flex-col md:flex-row h-full">
      <aside className="w-full md:w-72 bg-gray-50 dark:bg-slate-800/50 p-4 border-b md:border-b-0 md:border-r border-gray-200 dark:border-slate-700 flex flex-col">
        <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-bold text-primary dark:text-accent">{t('vocabBuilder.history.title')}</h2>
            {history.length > 0 && (
                <button onClick={handleClearHistory} className="text-sm text-danger hover:underline">
                    {t('vocabBuilder.history.clear')}
                </button>
            )}
        </div>
        <div className="overflow-y-auto flex-grow">
          {history.length === 0 ? (
            <p className="text-sm text-gray-500 dark:text-slate-400 mt-2">{t('vocabBuilder.history.empty')}</p>
          ) : (
            <ul className="space-y-2">
              {history.map(item => (
                <li key={item.id}>
                  <button 
                    onClick={() => handleSelectHistory(item)}
                    className={`w-full text-left p-3 rounded-lg transition-colors duration-200 ${activeHistoryId === item.id ? 'bg-secondary text-white' : 'bg-white dark:bg-slate-700 hover:bg-gray-100 dark:hover:bg-slate-600'}`}
                  >
                    <p className="font-semibold text-dark-text dark:text-light-text truncate">{item.topic}</p>
                    <p className={`text-xs ${activeHistoryId === item.id ? 'text-gray-200' : 'text-gray-500 dark:text-slate-400'}`}>
                      {new Date(item.timestamp).toLocaleDateString()}
                    </p>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </aside>

      <div className="flex-1 p-6 md:p-8 h-full overflow-y-auto">
        <header className="mb-8">
          <h1 className="text-4xl font-bold text-primary dark:text-accent">{t('vocabBuilder.title')}</h1>
          <p className="text-dark-text dark:text-slate-300 mt-2">{t('vocabBuilder.description')}</p>
        </header>

        <div className="mb-8">
           {currentWords.length === 0 ? (
              <div className="flex flex-col sm:flex-row gap-4">
                <input
                  type="text"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  placeholder={t('vocabBuilder.placeholder')}
                  className="flex-grow p-3 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-secondary focus:outline-none transition-shadow bg-white dark:bg-slate-700 text-dark-text dark:text-light-text"
                  onKeyDown={(e) => e.key === 'Enter' && handleProcessTopic()}
                  disabled={loading}
                />
                <button
                  onClick={handleProcessTopic}
                  disabled={loading}
                  className="bg-secondary text-white font-bold py-3 px-6 rounded-lg hover:bg-primary transition-colors duration-300 disabled:bg-gray-400 flex items-center justify-center gap-2"
                >
                  {loading ? <Spinner /> : <><i className="fa-solid fa-wand-magic-sparkles"></i> {t('vocabBuilder.buttonCreate')}</>}
                </button>
              </div>
            ) : (
              <button onClick={handleReset} className="bg-secondary text-white font-bold py-3 px-6 rounded-lg hover:bg-primary transition-colors duration-300">
                <i className="fa-solid fa-plus mr-2"></i> {t('vocabBuilder.buttonNewTopic')}
              </button>
           )}
        </div>


        {error && <p className="text-red-500 bg-red-100 dark:bg-red-900/50 dark:text-red-300 p-3 rounded-lg">{error}</p>}
        
        {loading && (
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mt-6">
              {Array.from({ length: 8 }).map((_, i) => (
                  <Card key={i} className="animate-pulse">
                      <div className="h-6 bg-gray-200 dark:bg-slate-700 rounded w-1/2 mb-3"></div>
                      <div className="h-4 bg-gray-200 dark:bg-slate-700 rounded w-full mb-2"></div>
                      <div className="h-4 bg-gray-200 dark:bg-slate-700 rounded w-5/6 mb-4"></div>
                      <div className="h-4 bg-gray-200 dark:bg-slate-700 rounded w-3/4"></div>
                  </Card>
              ))}
          </div>
        )}

        {!loading && currentWords.length > 0 && (
          <>
            <div className="mb-6 bg-gray-100 dark:bg-slate-800 p-4 rounded-lg flex items-center justify-between shadow-sm">
                <p className="text-dark-text dark:text-slate-300">
                    {t('vocabBuilder.translatedTopicLabel')}{' '}
                    <strong className="text-secondary dark:text-accent">{translatedTopic}</strong>
                </p>
                <button 
                    onClick={() => handleSpeak(translatedTopic)}
                    className="text-secondary hover:text-primary dark:text-accent dark:hover:text-highlight transition-colors text-xl"
                    aria-label={`Speak the topic: ${translatedTopic}`}
                    disabled={!translatedTopic}
                >
                    <i className="fa-solid fa-volume-high"></i>
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mt-6">
              {currentWords.map((item, index) => (
                <Card key={index}>
                  <div className="flex justify-between items-start">
                    <h3 className="text-xl font-bold text-primary dark:text-accent flex-1 mr-2">{item.word}</h3>
                    <button 
                      onClick={() => handleSpeak(item.word)}
                      className="text-secondary hover:text-primary dark:text-accent dark:hover:text-highlight transition-colors"
                      aria-label={`Speak the word: ${item.word}`}
                    >
                      <i className="fa-solid fa-volume-high"></i>
                    </button>
                  </div>
                  <p className="text-gray-500 dark:text-slate-400 italic text-sm mb-2">{item.translation}</p>
                  <p className="text-dark-text dark:text-slate-300 my-2">{item.definition}</p>
                  <div className="text-sm bg-gray-100 dark:bg-slate-700 p-2 rounded-md">
                      <div className="flex justify-between items-center gap-2">
                          <em className="text-gray-600 dark:text-slate-300 flex-1">"{item.example}"</em>
                          <button 
                              onClick={() => handleSpeak(item.example)}
                              className="text-secondary hover:text-primary dark:text-accent dark:hover:text-highlight transition-colors flex-shrink-0"
                              aria-label={`Speak the sentence: ${item.example}`}
                          >
                              <i className="fa-solid fa-volume-high"></i>
                          </button>
                      </div>
                      {item.exampleTranslation && (
                          <p className="text-xs text-gray-500 dark:text-slate-400 italic mt-1 pt-1 border-t border-gray-200 dark:border-slate-600">{item.exampleTranslation}</p>
                      )}
                  </div>
                </Card>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default VocabularyBuilder;