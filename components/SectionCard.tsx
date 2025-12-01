
import React, { useState } from 'react';
import type { Section, AnswerValue, Language, ColorEntry, Question, FileDetail, Answers } from '../types';
import { translations } from '../i18n';
import { tooltips } from '../tooltips';
import Tooltip from './Tooltip';
import ImageCropper from './ImageCropper';
import { generateSingleAnswer } from '../services/geminiService';

interface SectionCardProps {
    section: Section;
    answers: { [questionId: string]: AnswerValue };
    allAnswers?: Answers;
    brandName?: string;
    onAnswerChange: (sectionId: string, questionId: string, value: string | FileDetail | FileDetail[] | null | ColorEntry[]) => void;
    language: Language;
}

const SectionCard: React.FC<SectionCardProps> = ({ section, answers, allAnswers, brandName, onAnswerChange, language }) => {
    const t = translations[language];
    const sectionTooltips = tooltips[language]?.[section.id] || {};
    
    // State for image cropping
    const [croppingState, setCroppingState] = useState<{
        questionId: string;
        imageUrl: string;
        fileName: string;
        index?: number; // Optional index if it's part of an array
    } | null>(null);

    const [extractingColors, setExtractingColors] = useState(false);
    
    // State for AI Auto-fill
    const [generatingQuestionId, setGeneratingQuestionId] = useState<string | null>(null);

    const handleCropClick = (questionId: string, file: FileDetail, index?: number) => {
        setCroppingState({
            questionId,
            imageUrl: file.dataUrl,
            fileName: file.name,
            index
        });
    };

    const handleCropSave = (croppedDataUrl: string) => {
        if (croppingState) {
            const currentAnswer = answers[croppingState.questionId];
            
            if (typeof currentAnswer === 'object' && !Array.isArray(currentAnswer) && croppingState.index === undefined) {
                 // Single file update
                 onAnswerChange(section.id, croppingState.questionId, {
                    name: croppingState.fileName,
                    dataUrl: croppedDataUrl
                });
            } else if (Array.isArray(currentAnswer) && croppingState.index !== undefined) {
                // Array update
                const newFiles = [...(currentAnswer as FileDetail[])];
                newFiles[croppingState.index] = {
                    name: croppingState.fileName,
                    dataUrl: croppedDataUrl
                };
                onAnswerChange(section.id, croppingState.questionId, newFiles);
            }
            setCroppingState(null);
        }
    };

    const handleFileChange = async (questionId: string, files: FileList | null) => {
        if (!files || files.length === 0) {
            return;
        }

        const readPromises = Array.from(files).map(file => {
            return new Promise<FileDetail>((resolve) => {
                const reader = new FileReader();
                reader.onload = (e) => resolve({ name: file.name, dataUrl: e.target?.result as string });
                reader.readAsDataURL(file);
            });
        });

        const newFiles = await Promise.all(readPromises);

        if (newFiles.length > 1) {
             onAnswerChange(section.id, questionId, newFiles);
        } else {
             onAnswerChange(section.id, questionId, newFiles[0]);
        }
    };

    const extractColorsFromImage = (imageSrc: string): Promise<string[]> => {
        return new Promise((resolve) => {
            const img = new Image();
            img.src = imageSrc;
            img.crossOrigin = "Anonymous";
            img.onload = () => {
                const canvas = document.createElement('canvas');
                const ctx = canvas.getContext('2d');
                if (!ctx) return resolve([]);
                
                // Resize for speed and simplicity
                const maxDim = 150;
                const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
                canvas.width = img.width * scale;
                canvas.height = img.height * scale;
                
                ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
                
                const colorCounts: Record<string, number> = {};
                
                for (let i = 0; i < imageData.length; i += 4) {
                    const r = imageData[i];
                    const g = imageData[i + 1];
                    const b = imageData[i + 2];
                    const a = imageData[i + 3];
                    
                    if (a < 128) continue; // Skip transparent/translucent pixels
                    
                    // Simple quantization: round to nearest 32 to group similar colors
                    const round = (val: number) => Math.round(val / 32) * 32;
                    const key = `${round(r)},${round(g)},${round(b)}`;
                    colorCounts[key] = (colorCounts[key] || 0) + 1;
                }
                
                // Sort by frequency
                const sortedColors = Object.entries(colorCounts)
                    .sort((a, b) => b[1] - a[1])
                    .slice(0, 5) // Take top 5 colors
                    .map(([key]) => {
                        const [r, g, b] = key.split(',').map(Number);
                        // Convert to Hex
                        const toHex = (c: number) => {
                            const hex = Math.max(0, Math.min(255, c)).toString(16);
                            return hex.length === 1 ? "0" + hex : hex;
                        };
                        return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
                    });
                    
                resolve(sortedColors);
            };
            img.onerror = () => resolve([]);
        });
    };

    const handleColorExtraction = async (questionId: string, files: FileList | null, currentColors: ColorEntry[]) => {
        if (!files || files.length === 0) return;
        
        setExtractingColors(true);
        const file = files[0];
        const reader = new FileReader();
        
        reader.onload = async (e) => {
            const dataUrl = e.target?.result as string;
            const extractedHexes = await extractColorsFromImage(dataUrl);
            
            const newEntries: ColorEntry[] = extractedHexes.map(hex => ({
                hex: hex,
                meaning: ''
            }));
            
            onAnswerChange(section.id, questionId, [...currentColors, ...newEntries]);
            setExtractingColors(false);
        };
        
        reader.readAsDataURL(file);
    };

    const handleAutoFill = async (question: Question) => {
        if (!brandName || !allAnswers) return;

        setGeneratingQuestionId(question.id);
        try {
            const generatedAnswer = await generateSingleAnswer(question, allAnswers, brandName, language);
            onAnswerChange(section.id, question.id, generatedAnswer);
        } catch (error) {
            console.error("Auto-fill failed", error);
        } finally {
            setGeneratingQuestionId(null);
        }
    };

    const renderQuestion = (question: Question) => {
        const answer = answers[question.id];
        const tooltipText = sectionTooltips[question.id] || '';

        if (question.type === 'file') {
            // Determine if answer is single, array, or null
            let files: FileDetail[] = [];
            if (answer) {
                if (Array.isArray(answer)) {
                     // Check if it is a file array (has dataUrl)
                     if (answer.length > 0 && 'dataUrl' in answer[0]) {
                         files = answer as FileDetail[];
                     }
                } else if (typeof answer === 'object' && 'name' in answer) {
                    files = [answer as FileDetail];
                }
            }

            const hasFiles = files.length > 0;
            const isMultiple = files.length > 1;

            return (
                <div key={question.id}>
                    <div className="flex items-center gap-2 mb-2">
                        <label className="block text-md font-medium text-gray-700">
                            {question.text}
                        </label>
                        <Tooltip text={tooltipText} />
                    </div>
                    
                    {hasFiles ? (
                        <div className="mt-2 space-y-3">
                             {/* Carousel Container if multiple, else just single container */}
                             <div className={`p-3 border border-gray-200 rounded-lg bg-gray-50 ${isMultiple ? 'flex overflow-x-auto gap-4 snap-x py-4' : ''}`}>
                                {files.map((file, index) => {
                                    const isImage = file.dataUrl?.startsWith('data:image');
                                    return (
                                        <div key={index} className={`relative flex-shrink-0 ${isMultiple ? 'w-64 snap-center bg-white p-2 rounded shadow-sm border' : 'w-full'}`}>
                                            {isImage ? (
                                                <div className="w-full flex justify-center py-2 bg-white rounded-md border border-gray-100 overflow-hidden relative group">
                                                    <img src={file.dataUrl} alt={file.name} className="h-48 w-full object-contain transition-transform duration-300 group-hover:scale-105" />
                                                </div>
                                            ) : (
                                                <div className="h-48 flex items-center justify-center bg-gray-100 rounded-md border border-gray-200">
                                                     <span className="text-gray-500 font-medium">{file.name.split('.').pop()?.toUpperCase()}</span>
                                                </div>
                                            )}
                                            
                                            <div className="mt-2 flex items-center justify-between">
                                                <span className="text-xs text-gray-500 truncate max-w-[120px]" title={file.name}>{file.name}</span>
                                                <div className="flex items-center gap-2">
                                                    {isImage && (
                                                        <button
                                                            onClick={() => handleCropClick(question.id, file, isMultiple ? index : undefined)}
                                                            className="text-xs text-[#FF007A] hover:text-[#E6006D] font-semibold flex items-center gap-1"
                                                        >
                                                            <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                                                            </svg>
                                                            {t.fileCrop}
                                                        </button>
                                                    )}
                                                    <button
                                                        onClick={() => {
                                                            if (isMultiple) {
                                                                const newFiles = files.filter((_, i) => i !== index);
                                                                onAnswerChange(section.id, question.id, newFiles.length > 0 ? newFiles : null);
                                                            } else {
                                                                onAnswerChange(section.id, question.id, null);
                                                            }
                                                        }}
                                                        className="text-xs text-red-600 hover:text-red-800 font-semibold"
                                                    >
                                                        {t.fileRemove}
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                             </div>
                             {isMultiple && <p className="text-xs text-gray-400 text-center">Scroll to see more</p>}
                        </div>
                    ) : (
                        <div className="mt-2 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md hover:bg-gray-50 transition-colors">
                            <div className="space-y-1 text-center">
                                <svg className="mx-auto h-12 w-12 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48" aria-hidden="true">
                                    <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                                <div className="flex text-sm text-gray-600 justify-center">
                                    <label htmlFor={`${section.id}-${question.id}`} className="relative cursor-pointer bg-white rounded-md font-medium text-[#FF007A] hover:text-[#E6006D] focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-[#FF007A]">
                                        <span>{t.fileUploadLabel}</span>
                                        <input 
                                            id={`${section.id}-${question.id}`} 
                                            name={`${section.id}-${question.id}`} 
                                            type="file" 
                                            className="sr-only"
                                            multiple
                                            accept={question.accept}
                                            onChange={(e) => handleFileChange(question.id, e.target.files)}
                                        />
                                    </label>
                                    <p className="pl-1">{t.fileUploadOrDrag}</p>
                                </div>
                                <p className="text-xs text-gray-500">
                                    {question.accept?.replace('image/*', t.fileUploadHint)} 
                                </p>
                            </div>
                        </div>
                    )}
                </div>
            );
        } else if (question.type === 'color') {
            const colorAnswers = (Array.isArray(answer) ? answer : []) as ColorEntry[];

            const handleColorChange = (index: number, field: 'hex' | 'meaning', value: string) => {
                const newColors = [...colorAnswers];
                newColors[index] = { ...newColors[index], [field]: value };
                onAnswerChange(section.id, question.id, newColors);
            };

            const addColor = () => {
                const newColors = [...colorAnswers, { hex: '#000000', meaning: '' }];
                onAnswerChange(section.id, question.id, newColors);
            };

            const removeColor = (index: number) => {
                const newColors = colorAnswers.filter((_, i) => i !== index);
                onAnswerChange(section.id, question.id, newColors);
            };

            return (
                <div key={question.id}>
                    <div className="flex items-center gap-2 mb-2">
                        <label className="block text-md font-medium text-gray-700">
                            {question.text}
                        </label>
                        <Tooltip text={tooltipText} />
                    </div>
                    
                    <div className="flex items-center justify-between mb-4 p-3 bg-blue-50 rounded-lg border border-blue-100">
                         <div className="flex items-center gap-2 text-sm text-blue-700">
                             <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                 <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                             </svg>
                             <span>{t.extractColorsLabel}</span>
                         </div>
                         <label className={`cursor-pointer bg-white border border-blue-200 text-blue-600 px-3 py-1.5 rounded-md text-sm font-medium hover:bg-blue-50 transition-colors ${extractingColors ? 'opacity-50 cursor-wait' : ''}`}>
                             {extractingColors ? t.extractingColors : t.extractColorsButton}
                             <input 
                                 type="file" 
                                 accept="image/*" 
                                 className="hidden" 
                                 onChange={(e) => handleColorExtraction(question.id, e.target.files, colorAnswers)}
                                 disabled={extractingColors}
                             />
                         </label>
                    </div>

                    <div className="space-y-4">
                        {colorAnswers.map((color, index) => (
                            <div key={index} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg border animate-fadeIn">
                                <label htmlFor={`${section.id}-${question.id}-${index}-hex`} className="relative cursor-pointer p-1 rounded-md hover:bg-gray-200/50">
                                    <div className="w-8 h-8 rounded-md border shadow-sm" style={{ backgroundColor: color.hex }}></div>
                                    <input
                                        id={`${section.id}-${question.id}-${index}-hex`}
                                        type="color"
                                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                        value={color.hex}
                                        onChange={(e) => handleColorChange(index, 'hex', e.target.value)}
                                    />
                                </label>
                                <div className="flex-1 flex gap-2">
                                    <span className="p-2 text-sm text-gray-500 bg-white border rounded font-mono w-20 flex items-center justify-center uppercase">{color.hex}</span>
                                    <input
                                        type="text"
                                        className="flex-1 p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-[#FF007A] focus:border-transparent"
                                        placeholder={t.colorMeaningPlaceholder}
                                        value={color.meaning}
                                        onChange={(e) => handleColorChange(index, 'meaning', e.target.value)}
                                    />
                                </div>
                                <button
                                    onClick={() => removeColor(index)}
                                    className="p-2 text-gray-500 hover:text-red-600 rounded-full hover:bg-red-100 transition-colors"
                                    aria-label={t.removeColorButtonLabel}
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                    </svg>
                                </button>
                            </div>
                        ))}
                        <button
                            onClick={addColor}
                            type="button"
                            className="w-full flex items-center justify-center gap-2 py-2 px-4 border-2 border-dashed border-gray-300 rounded-lg text-gray-600 hover:bg-gray-100 hover:border-gray-400 transition-colors"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                            </svg>
                            {t.addColorButton}
                        </button>
                    </div>
                </div>
            );
        }

        const isGenerating = generatingQuestionId === question.id;
        
        return (
            <div key={question.id}>
                <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                        <label htmlFor={`${section.id}-${question.id}`} className="block text-md font-medium text-gray-700">
                            {question.text}
                        </label>
                        <Tooltip text={tooltipText} />
                    </div>
                    {brandName && allAnswers && (
                        <button
                            type="button"
                            onClick={() => handleAutoFill(question)}
                            disabled={isGenerating || !brandName}
                            className={`flex items-center gap-1.5 px-3 py-1 text-xs font-semibold rounded-full border transition-all duration-200 
                                ${isGenerating 
                                    ? 'bg-purple-100 border-purple-200 text-purple-700 cursor-wait' 
                                    : 'bg-white border-purple-200 text-purple-600 hover:bg-purple-50 hover:border-purple-300 shadow-sm'
                                }`}
                        >
                            {isGenerating ? (
                                <>
                                    <svg className="animate-spin h-3 w-3 text-purple-700" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    {t.autoFillLoading}
                                </>
                            ) : (
                                <>
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                                    </svg>
                                    {t.autoFillButton}
                                </>
                            )}
                        </button>
                    )}
                </div>
                <div className="relative">
                    <textarea
                        id={`${section.id}-${question.id}`}
                        rows={4}
                        className={`w-full p-3 border rounded-lg focus:ring-2 focus:ring-[#FF007A] focus:border-transparent transition-all duration-200 
                            ${isGenerating ? 'bg-gray-50 text-gray-400' : 'border-gray-300'}`}
                        placeholder={t.textareaPlaceholder}
                        value={typeof answer === 'string' ? answer : ''}
                        onChange={(e) => onAnswerChange(section.id, question.id, e.target.value)}
                        disabled={isGenerating}
                    />
                </div>
            </div>
        );
    };

    return (
        <div className="bg-white rounded-2xl shadow-lg p-6 md:p-8 transition-all duration-300 hover:shadow-xl border border-gray-200/50">
            <h3 className="text-2xl font-bold text-gray-800 mb-2">{section.title}</h3>
            <p className="text-gray-500 mb-6">{section.description}</p>
            <div className="space-y-6">
                {(() => {
                    const elements: React.ReactNode[] = [];
                    let currentGroup: Question[] = [];
                    let currentSubSection: string | undefined = undefined;

                    section.questions.forEach((q, i) => {
                        if (q.subSection) {
                            // If we have a group building up but the subsection changed, push the previous group
                            if (currentSubSection && currentSubSection !== q.subSection) {
                                elements.push(
                                    <div key={`group-${i}-prev`} className="border-2 border-gray-100 rounded-xl p-5 bg-gray-50/50 relative mt-8">
                                        <h4 className="text-[#FF007A] font-bold uppercase tracking-wider mb-4 border-b border-gray-200 pb-2">
                                            {currentSubSection}
                                        </h4>
                                        <div className="space-y-6">
                                            {currentGroup.map(gq => renderQuestion(gq))}
                                        </div>
                                    </div>
                                );
                                currentGroup = [];
                            }
                            
                            currentSubSection = q.subSection;
                            currentGroup.push(q);
                        } else {
                            // If we had a group pending, flush it
                            if (currentGroup.length > 0 && currentSubSection) {
                                elements.push(
                                    <div key={`group-${i}-prev`} className="border-2 border-gray-100 rounded-xl p-5 bg-gray-50/50 relative mt-8">
                                        <h4 className="text-[#FF007A] font-bold uppercase tracking-wider mb-4 border-b border-gray-200 pb-2">
                                            {currentSubSection}
                                        </h4>
                                        <div className="space-y-6">
                                            {currentGroup.map(gq => renderQuestion(gq))}
                                        </div>
                                    </div>
                                );
                                currentGroup = [];
                                currentSubSection = undefined;
                            }
                            
                            // Render standard question
                            elements.push(renderQuestion(q));
                        }
                    });

                    // Flush any remaining group at the end
                    if (currentGroup.length > 0 && currentSubSection) {
                        elements.push(
                            <div key={`group-last`} className="border-2 border-gray-100 rounded-xl p-5 bg-gray-50/50 relative mt-8">
                                <h4 className="text-[#FF007A] font-bold uppercase tracking-wider mb-4 border-b border-gray-200 pb-2">
                                    {currentSubSection}
                                </h4>
                                <div className="space-y-6">
                                    {currentGroup.map(gq => renderQuestion(gq))}
                                </div>
                            </div>
                        );
                    }

                    return elements;
                })()}
            </div>
            
            {croppingState && (
                <ImageCropper
                    imageUrl={croppingState.imageUrl}
                    onCrop={handleCropSave}
                    onCancel={() => setCroppingState(null)}
                    language={language}
                />
            )}
        </div>
    );
};

export default React.memo(SectionCard);
