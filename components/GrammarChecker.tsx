import React, { useState, useContext } from 'react';
import { correctGrammar } from '../services/geminiService';
import { GrammarCorrection } from '../types';
import Spinner from './common/Spinner';
import Card from './common/Card';
import { SettingsContext } from '../contexts/SettingsContext';

const GrammarChecker: React.FC = () => {
  const [text, setText] = useState<string>('');
  const [correction, setCorrection] = useState<GrammarCorrection | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const settings = useContext(SettingsContext);

  const handleCheck = async () => {
    if (!settings) return;
    const { t } = settings;

    if (!text.trim()) {
      setError(t('grammarChecker.errorTopic'));
      return;
    }
    setLoading(true);
    setError(null);
    setCorrection(null);
    try {
      const result = await correctGrammar(text);
      setCorrection(result);
    } catch (e: any) {
      setError(t('grammarChecker.errorFailure'));
    } finally {
      setLoading(false);
    }
  };
  
  const { t } = settings || {};
  if (!t) return null;

  return (
    <div className="p-6 md:p-8 h-full overflow-y-auto">
      <header className="mb-8">
        <h1 className="text-4xl font-bold text-primary dark:text-accent">{t('grammarChecker.title')}</h1>
        <p className="text-dark-text dark:text-slate-300 mt-2">{t('grammarChecker.description')}</p>
      </header>

      <Card className="mb-8">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder={t('grammarChecker.placeholder')}
          className="w-full h-40 p-3 border border-gray-300 dark:border-slate-600 rounded-lg focus:ring-2 focus:ring-secondary focus:outline-none transition-shadow resize-none bg-white dark:bg-slate-700 text-dark-text dark:text-light-text"
        />
        <button
          onClick={handleCheck}
          disabled={loading}
          className="mt-4 bg-secondary text-white font-bold py-3 px-6 rounded-lg hover:bg-primary transition-colors duration-300 disabled:bg-gray-400 flex items-center justify-center gap-2"
        >
          {loading ? <Spinner /> : <><i className="fa-solid fa-check-double"></i> {t('grammarChecker.button')}</>}
        </button>
      </Card>

      {error && <p className="text-red-500 bg-red-100 dark:bg-red-900/50 dark:text-red-300 p-3 rounded-lg mb-6">{error}</p>}
      
      {loading && (
          <Card>
              <div className="animate-pulse">
                  <div className="h-6 bg-gray-200 dark:bg-slate-700 rounded w-1/4 mb-4"></div>
                  <div className="h-4 bg-gray-200 dark:bg-slate-700 rounded w-full mb-2"></div>
                  <div className="h-4 bg-gray-200 dark:bg-slate-700 rounded w-5/6 mb-6"></div>
                  <div className="h-6 bg-gray-200 dark:bg-slate-700 rounded w-1/4 mb-4"></div>
                  <div className="h-4 bg-gray-200 dark:bg-slate-700 rounded w-full"></div>
              </div>
          </Card>
      )}

      {correction && (
        <Card>
          <div>
            <h3 className="text-2xl font-bold text-primary dark:text-accent mb-3">{t('grammarChecker.correctedHeader')}</h3>
            <p className="bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300 p-4 rounded-lg whitespace-pre-wrap">{correction.correctedText}</p>
          </div>
          <div className="mt-6">
            <h3 className="text-2xl font-bold text-primary dark:text-accent mb-3">{t('grammarChecker.explanationHeader')}</h3>
            <p className="bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300 p-4 rounded-lg whitespace-pre-wrap">{correction.explanation}</p>
          </div>
        </Card>
      )}
    </div>
  );
};

export default GrammarChecker;
