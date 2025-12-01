
import React, { useState, useCallback, useEffect } from 'react';
import { localizedBrandBookStructure } from './constants';
import { translations } from './i18n';
import type { Answers, AppState, AnswerValue, Language, ColorEntry } from './types';
import { generateBrandBook, generateDraft } from './services/geminiService';
import Header from './components/Header';
import SectionCard from './components/SectionCard';
import Loader from './components/Loader';
import ResultDisplay from './components/ResultDisplay';

const App: React.FC = () => {
    const [answers, setAnswers] = useState<Answers>({});
    const [brandName, setBrandName] = useState<string>('');
    const [brandNameError, setBrandNameError] = useState<string>('');
    const [appState, setAppState] = useState<AppState>('FORM');
    const [result, setResult] = useState<string>('');
    const [error, setError] = useState<string>('');
    const [language, setLanguage] = useState<Language>('fr');
    
    // New state for magic draft
    const [isGeneratingDraft, setIsGeneratingDraft] = useState(false);
    const [draftSuccess, setDraftSuccess] = useState('');

    const t = translations[language];
    const brandBookStructure = localizedBrandBookStructure[language];

    useEffect(() => {
        document.documentElement.lang = language;
        document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    }, [language]);

    const handleAnswerChange = useCallback((sectionId: string, questionId: string, value: AnswerValue | null) => {
        setAnswers(prev => {
            const newSectionAnswers = { ...prev[sectionId] };

            if (value === null) {
                delete newSectionAnswers[questionId];
            } else {
                newSectionAnswers[questionId] = value;
            }
            
            return {
                ...prev,
                [sectionId]: newSectionAnswers
            };
        });
    }, []);
    
    const handleBrandNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const value = e.target.value;
        setBrandName(value);
        
        // Regex to allow letters (including unicode), numbers, spaces, hyphens, apostrophes.
        const validNameRegex = /^[\p{L}\p{N}\s'-]*$/u;

        if (value && !validNameRegex.test(value)) {
            setBrandNameError(t.errorBrandNameInvalid);
        } else {
            setBrandNameError('');
        }
    };


    const isFormComplete = () => {
      if (brandName.trim() === '' || brandNameError) return false;

      return brandBookStructure.every(section => 
        section.questions.every(question => {
          const answer = answers[section.id]?.[question.id];
          if (!answer) return false;
          if (typeof answer === 'string') return answer.trim() !== '';
          if (Array.isArray(answer)) {
              if (answer.length === 0) return false;
              // Check if it's a color array or file array
              if ('hex' in answer[0]) {
                  return (answer as ColorEntry[]).every(color => color.hex && color.meaning.trim() !== '');
              }
              // If file array, it's considered complete if not empty
              return true;
          }
          if (typeof answer === 'object' && 'name' in answer) return !!answer.name;
          return false;
        })
      );
    };

    const handleGenerate = async () => {
        if (!brandName.trim()) {
            setError(t.errorBrandName);
            window.scrollTo(0, 0);
            return;
        }
        setAppState('GENERATING');
        setError('');
        try {
            const generatedText = await generateBrandBook(answers, brandName, language);
            setResult(generatedText);
            setAppState('RESULT');
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An unknown error occurred.');
            setAppState('FORM');
        }
    };
    
    const handleMagicDraft = async () => {
        if (!brandName.trim()) {
            setBrandNameError(t.errorBrandName);
            return;
        }
        
        setIsGeneratingDraft(true);
        setDraftSuccess('');
        setError('');

        try {
            const draftAnswers = await generateDraft(brandName, language);
            
            // Merge answers: keep existing ones, fill empty ones
            setAnswers(prev => {
                const newAnswers = { ...prev };
                
                Object.keys(draftAnswers).forEach(sectionId => {
                    if (!newAnswers[sectionId]) newAnswers[sectionId] = {};
                    
                    Object.keys(draftAnswers[sectionId]).forEach(questionId => {
                        // Only auto-fill if the field is currently empty or undefined
                        const currentVal = newAnswers[sectionId][questionId];
                        if (!currentVal || (typeof currentVal === 'string' && currentVal.trim() === '')) {
                            newAnswers[sectionId][questionId] = draftAnswers[sectionId][questionId];
                        }
                    });
                });
                
                return newAnswers;
            });
            setDraftSuccess(t.magicDraftSuccess);
            setTimeout(() => setDraftSuccess(''), 5000); // Clear success message after 5s

        } catch (err) {
            console.error(err);
            // Non-blocking error, just log it or show simplified alert
            alert("Could not auto-fill draft. Please try again or fill manually.");
        } finally {
            setIsGeneratingDraft(false);
        }
    };
    
    const handleReset = () => {
        setAnswers({});
        setBrandName('');
        setBrandNameError('');
        setResult('');
        setError('');
        setAppState('FORM');
        window.scrollTo(0, 0);
    };

    const logoAnswer = answers['elements_visuels']?.['q2'];
    // Handle both single file and array for logoUrl (though logo is usually single)
    let logoUrl: string | undefined;
    if (logoAnswer && typeof logoAnswer === 'object' && 'dataUrl' in logoAnswer) {
        logoUrl = (logoAnswer as any).dataUrl;
    } else if (Array.isArray(logoAnswer) && logoAnswer.length > 0 && 'dataUrl' in logoAnswer[0]) {
        logoUrl = (logoAnswer as any)[0].dataUrl;
    }

    return (
        <div className="min-h-screen bg-[#F3F0EC] text-gray-800">
            <Header language={language} onLanguageChange={setLanguage} />
            <main className="container mx-auto px-4 py-8 md:py-12">
                {appState === 'FORM' && (
                    <>
                        <div className="text-center mb-12">
                            <p className="mt-4 text-lg text-gray-600 max-w-3xl mx-auto">{t.mainDescription}</p>
                        </div>

                        <div className="mb-8 bg-white rounded-2xl shadow-lg p-6 md:p-8 border border-gray-200/50">
                            <label htmlFor="brand-name" className="block text-xl font-bold text-gray-800 mb-3 text-center">
                                {t.brandNameLabel}
                            </label>
                            <p className="text-center text-gray-500 mb-4">{t.brandNameDescription}</p>
                            <input
                                type="text"
                                id="brand-name"
                                value={brandName}
                                onChange={handleBrandNameChange}
                                placeholder={t.brandNamePlaceholder}
                                className={`w-full max-w-lg mx-auto block p-3 border rounded-lg focus:ring-2 focus:border-transparent transition-shadow duration-200 text-center text-lg ${brandNameError ? 'border-red-500 focus:ring-red-500' : 'border-gray-300 focus:ring-[#FF007A]'}`}
                                required
                                aria-invalid={!!brandNameError}
                                aria-describedby="brand-name-error"
                            />
                            {brandNameError && <p id="brand-name-error" className="text-center text-sm text-red-600 mt-2">{brandNameError}</p>}
                            
                            {brandName && !brandNameError && (
                                <div className="mt-6 flex flex-col items-center">
                                    <button
                                        type="button"
                                        onClick={handleMagicDraft}
                                        disabled={isGeneratingDraft}
                                        className={`flex items-center gap-2 px-6 py-2.5 rounded-full font-bold text-white transition-all transform hover:scale-105 shadow-md
                                            ${isGeneratingDraft 
                                                ? 'bg-purple-400 cursor-wait' 
                                                : 'bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-600 hover:to-indigo-700'
                                            }`}
                                    >
                                        {isGeneratingDraft ? (
                                            <>
                                                <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                                </svg>
                                                {t.magicDraftLoading}
                                            </>
                                        ) : (
                                            t.magicDraftButton
                                        )}
                                    </button>
                                    {draftSuccess && (
                                        <p className="mt-2 text-green-600 font-medium animate-fadeIn">{draftSuccess}</p>
                                    )}
                                </div>
                            )}
                        </div>

                        <div className="space-y-8">
                            {brandBookStructure.map((section) => (
                                <SectionCard
                                    key={section.id}
                                    section={section}
                                    answers={answers[section.id] || {}}
                                    allAnswers={answers}
                                    brandName={brandName}
                                    onAnswerChange={handleAnswerChange}
                                    language={language}
                                />
                            ))}
                        </div>
                        {error && <div className="mt-8 text-center text-red-600 bg-red-100 p-4 rounded-lg">{error}</div>}
                    </>
                )}

                {appState === 'GENERATING' && <Loader language={language}/>}

                {appState === 'RESULT' && <ResultDisplay result={result} onReset={handleReset} brandName={brandName} logoUrl={logoUrl} language={language} brandBookStructure={brandBookStructure} />}
            </main>

            {appState === 'FORM' && (
                <footer className="sticky bottom-0 bg-white/80 backdrop-blur-sm shadow-top p-4 z-20">
                    <div className="container mx-auto flex justify-center">
                        <button
                            onClick={handleGenerate}
                            className="bg-[#FF007A] text-white font-bold py-3 px-8 rounded-full shadow-lg hover:bg-[#E6006D] transition-all duration-300 transform hover:scale-105 disabled:bg-gray-400 disabled:cursor-not-allowed disabled:scale-100"
                            disabled={!isFormComplete()}
                        >
                            {t.generateButton}
                        </button>
                    </div>
                     {!isFormComplete() && <p className="text-center text-sm text-gray-500 mt-2">{t.formIncompleteWarning}</p>}
                </footer>
            )}
        </div>
    );
};

export default App;
