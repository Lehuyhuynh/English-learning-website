import React, { useState, useEffect, useContext } from 'react';
import Card from './common/Card';
import { SettingsContext } from '../contexts/SettingsContext';

const PronunciationHelper: React.FC = () => {
  const [text, setText] = useState<string>('');
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoice, setSelectedVoice] = useState<string | undefined>(undefined);
  const settings = useContext(SettingsContext);

  useEffect(() => {
    const getVoices = () => {
      const voiceList = window.speechSynthesis.getVoices();
      const englishVoices = voiceList.filter(voice => voice.lang.startsWith('en-'));
      setVoices(englishVoices);
      if (englishVoices.length > 0) {
        // Prefer a US voice if available
        const usVoice = englishVoices.find(v => v.lang === 'en-US');
        setSelectedVoice(usVoice ? usVoice.voiceURI : englishVoices[0].voiceURI);
      }
    };

    // getVoices might not be ready immediately
    if (window.speechSynthesis.onvoiceschanged !== undefined) {
      window.speechSynthesis.onvoiceschanged = getVoices;
    }
    getVoices(); // Initial call
  }, []);
  
  const handleSpeak = () => {
    if (!text.trim() || !window.speechSynthesis) {
      return;
    }
    window.speechSynthesis.cancel(); // Cancel any previous speech
    const utterance = new SpeechSynthesisUtterance(text);
    const voice = voices.find(v => v.voiceURI === selectedVoice);
    if (voice) {
        utterance.voice = voice;
    }
    window.speechSynthesis.speak(utterance);
  };
  
  const { t } = settings || {};
  if (!t) return null;

  return (
    <div className="p-6 md:p-8 h-full overflow-y-auto">
      <header className="mb-8">
        <h1 className="text-4xl font-bold text-primary dark:text-accent">{t('pronunciationHelper.title')}</h1>
        <p className="text-dark-text dark:text-slate-300 mt-2">{t('pronunciationHelper.description')}</p>
      </header>
      
      <Card>
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={t('pronunciationHelper.placeholder')}
          className="w-full h-32 p-3 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-secondary focus:outline-none transition-shadow resize-none mb-4 bg-white dark:bg-slate-700 text-dark-text dark:text-light-text"
        />

        <div className="flex flex-col sm:flex-row gap-4 items-center">
          <select 
            value={selectedVoice} 
            onChange={e => setSelectedVoice(e.target.value)}
            className="w-full sm:w-auto p-3 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-secondary focus:outline-none bg-white dark:bg-slate-700 text-dark-text dark:text-light-text"
          >
            {voices.map(voice => (
              <option key={voice.voiceURI} value={voice.voiceURI}>
                {voice.name} ({voice.lang})
              </option>
            ))}
          </select>
          <button
            onClick={handleSpeak}
            className="w-full sm:w-auto bg-highlight text-primary font-bold py-3 px-6 rounded-lg hover:opacity-90 transition-opacity duration-300 flex items-center justify-center gap-2"
          >
            <i className="fa-solid fa-volume-high"></i> {t('pronunciationHelper.button')}
          </button>
        </div>
      </Card>
    </div>
  );
};

export default PronunciationHelper;
