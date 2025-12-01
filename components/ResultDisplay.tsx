
import React, { useRef, useState, useEffect } from 'react';
import { translations } from '../i18n';
import type { Language, BrandBookData } from '../types';
import * as docx from "docx";

// Add type declarations for CDN libraries to avoid TS errors
declare global {
    interface Window {
        jspdf: any;
        html2canvas: any;
    }
}

interface ResultDisplayProps {
    result: string;
    onReset: () => void;
    brandName: string;
    logoUrl?: string;
    language: Language;
    brandBookStructure: BrandBookData;
}

interface ParsedSection {
    id: string;
    title: string;
    contentHtml: string;
    rawContent: string;
}

const ResultDisplay: React.FC<ResultDisplayProps> = ({ result, onReset, brandName, logoUrl, language, brandBookStructure }) => {
    const t = translations[language];
    const contentToExportRef = useRef<HTMLDivElement>(null);
    const [isExporting, setIsExporting] = useState(false);
    
    // Export Configuration State
    const [parsedSections, setParsedSections] = useState<ParsedSection[]>([]);
    const [selectedSections, setSelectedSections] = useState<Set<string>>(new Set());
    const [paperSize, setPaperSize] = useState<'a4' | 'letter' | 'legal'>('a4');
    const [orientation, setOrientation] = useState<'p' | 'l'>('p'); // p = portrait, l = landscape

    useEffect(() => {
        // Parse the raw markdown result into structured sections
        const sections: ParsedSection[] = [];
        let remainingText = result;

        brandBookStructure.forEach((structSection, index) => {
            const title = structSection.title;
            // Find the start of this section
            const escapedTitle = title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            const titleRegex = new RegExp(`^\\s*(?:##\\s*)?${escapedTitle}.*$`, 'im');
            const match = titleRegex.exec(remainingText);

            if (match) {
                // If there was content BEFORE this title (and it's not the first one), it belongs to the previous section?
                // Actually, logic is easier if we look for the NEXT title to define the end.
                // However, splitting by regex is robust.
            }
        });

        // Simpler parsing approach: Split by the known titles
        // We iterate through structure, find the title in text, extract text until next title.
        
        let cursor = 0;
        const foundSections: { title: string, index: number, id: string }[] = [];

        brandBookStructure.forEach((s, i) => {
             const escapedTitle = s.title.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
             const titleRegex = new RegExp(`(?:##\\s*)?${escapedTitle}`, 'i');
             const match = titleRegex.exec(result);
             if (match) {
                 foundSections.push({ title: s.title, index: match.index, id: `section-${i}` });
             }
        });

        foundSections.sort((a, b) => a.index - b.index);

        foundSections.forEach((fs, i) => {
            const start = fs.index + fs.title.length; // Approximate, we will clean up
            const end = (i < foundSections.length - 1) ? foundSections[i+1].index : result.length;
            
            let rawContent = result.substring(start, end).trim();
            // Remove any leading ## or # characters if they remained from the title line
            rawContent = rawContent.replace(/^[#\s]+/, '');

            // Convert Markdown to HTML for display
            let contentHtml = rawContent;
            contentHtml = contentHtml.replace(/^### (.*$)/gim, '<h3 class="text-xl font-bold text-gray-800 mt-6 mb-3">$1</h3>');
            contentHtml = contentHtml.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
            contentHtml = contentHtml.replace(/\n/g, '<br />');
            contentHtml = contentHtml.replace(/- (.*)/g, '<li class="ml-4 list-disc">$1</li>');

            sections.push({
                id: fs.id,
                title: fs.title,
                contentHtml,
                rawContent
            });
        });

        setParsedSections(sections);
        // Default select all
        setSelectedSections(new Set(sections.map(s => s.id)));
    }, [result, brandBookStructure]);

    const toggleSection = (id: string) => {
        const newSet = new Set(selectedSections);
        if (newSet.has(id)) {
            newSet.delete(id);
        } else {
            newSet.add(id);
        }
        setSelectedSections(newSet);
    };

    const toggleAll = () => {
        if (selectedSections.size === parsedSections.length) {
            setSelectedSections(new Set());
        } else {
            setSelectedSections(new Set(parsedSections.map(s => s.id)));
        }
    };

    const handleExportPdf = async () => {
        if (selectedSections.size === 0) return;
        const input = contentToExportRef.current;
        if (!input) return;
        
        setIsExporting(true);
        document.body.classList.add('exporting-pdf');

        try {
            // We need to capture the visible content. 
            // Because React renders based on selectedSections, the DOM already reflects the selection!
            
            const { jsPDF } = window.jspdf;
            const canvas = await window.html2canvas(input, {
                scale: 2,
                useCORS: true,
                logging: false,
                windowWidth: input.scrollWidth,
                windowHeight: input.scrollHeight,
            });

            const imgData = canvas.toDataURL('image/png');
            
            // Initialize jsPDF with config
            const pdf = new jsPDF(orientation, 'mm', paperSize);
            const pdfWidth = pdf.internal.pageSize.getWidth();
            const pdfHeight = pdf.internal.pageSize.getHeight();
            
            const imgProps = pdf.getImageProperties(imgData);
            const imgWidth = imgProps.width;
            const imgHeight = imgProps.height;
            
            const ratio = imgWidth / pdfWidth;
            const scaledImgHeight = imgHeight / ratio;
            
            let heightLeft = scaledImgHeight;
            let position = 0;

            pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, scaledImgHeight);
            heightLeft -= pdfHeight;

            while (heightLeft > 0) {
                position = position - pdfHeight;
                pdf.addPage();
                pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, scaledImgHeight);
                heightLeft -= pdfHeight;
            }
            pdf.save(`Business-Brand-Book-${brandName}.pdf`);
        } catch (error) {
            console.error("Failed to export PDF:", error);
            alert("An error occurred while exporting to PDF.");
        } finally {
            setIsExporting(false);
            document.body.classList.remove('exporting-pdf');
        }
    };

    const handleExportDocx = async () => {
        if (selectedSections.size === 0) return;
        setIsExporting(true);

        try {
            const { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType } = docx;

            const docChildren: any[] = [];

            // Title
            docChildren.push(
                new Paragraph({
                    text: `${t.resultTitle} ${brandName}`,
                    heading: HeadingLevel.TITLE,
                    alignment: AlignmentType.CENTER,
                    spacing: { after: 400 }
                })
            );

            // Filter sections
            const sectionsToExport = parsedSections.filter(s => selectedSections.has(s.id));

            sectionsToExport.forEach(section => {
                // Section Title
                docChildren.push(
                    new Paragraph({
                        text: section.title,
                        heading: HeadingLevel.HEADING_1,
                        spacing: { before: 400, after: 200 }
                    })
                );

                // Process Content: Split by newlines and handle basic markdown
                const lines = section.rawContent.split('\n');
                
                lines.forEach(line => {
                    const trimmed = line.trim();
                    if (!trimmed) return;

                    if (trimmed.startsWith('### ')) {
                        docChildren.push(
                            new Paragraph({
                                text: trimmed.replace('### ', ''),
                                heading: HeadingLevel.HEADING_2,
                                spacing: { before: 200, after: 100 }
                            })
                        );
                    } else if (trimmed.startsWith('- ')) {
                        // List item
                         docChildren.push(
                            new Paragraph({
                                text: trimmed.replace('- ', ''),
                                bullet: { level: 0 }
                            })
                        );
                    } else {
                        // Body text with Bold support
                        // Simple parser for **bold**
                        const parts = trimmed.split(/(\*\*.*?\*\*)/g);
                        const textRuns = parts.map(part => {
                            if (part.startsWith('**') && part.endsWith('**')) {
                                return new TextRun({
                                    text: part.slice(2, -2),
                                    bold: true
                                });
                            }
                            return new TextRun(part);
                        });

                        docChildren.push(
                            new Paragraph({
                                children: textRuns,
                                spacing: { after: 100 }
                            })
                        );
                    }
                });
            });

            const doc = new Document({
                sections: [{
                    properties: {},
                    children: docChildren,
                }],
            });

            const blob = await Packer.toBlob(doc);
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement("a");
            document.body.appendChild(a);
            a.style.display = "none";
            a.href = url;
            a.download = `Business-Brand-Book-${brandName}.docx`;
            a.click();
            window.URL.revokeObjectURL(url);
            document.body.removeChild(a);

        } catch (error) {
            console.error("Failed to export DOCX:", error);
            alert("An error occurred while exporting to DOCX.");
        } finally {
            setIsExporting(false);
        }
    };

    return (
        <div className="flex flex-col lg:flex-row gap-8">
            {/* Sidebar Controls */}
            <div className="lg:w-1/4 space-y-6">
                <div className="bg-white rounded-xl shadow p-6 border border-gray-200 sticky top-24">
                    <h3 className="font-bold text-gray-800 mb-4 pb-2 border-b">{t.exportOptionsTitle}</h3>
                    
                    {/* Format / Orientation */}
                    <div className="space-y-4 mb-6">
                         <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">{t.paperSize}</label>
                            <select 
                                value={paperSize} 
                                onChange={(e) => setPaperSize(e.target.value as any)}
                                className="w-full p-2 border rounded-md text-sm bg-gray-50"
                            >
                                <option value="a4">A4</option>
                                <option value="letter">Letter</option>
                                <option value="legal">Legal</option>
                            </select>
                         </div>
                         <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">{t.orientation}</label>
                            <select 
                                value={orientation} 
                                onChange={(e) => setOrientation(e.target.value as any)}
                                className="w-full p-2 border rounded-md text-sm bg-gray-50"
                            >
                                <option value="p">{t.portrait}</option>
                                <option value="l">{t.landscape}</option>
                            </select>
                         </div>
                    </div>

                    {/* Section Selector */}
                    <div className="mb-6">
                        <div className="flex justify-between items-center mb-2">
                            <h4 className="text-sm font-bold text-gray-700">{t.selectSectionsTitle}</h4>
                            <button 
                                onClick={toggleAll}
                                className="text-xs text-[#FF007A] hover:underline"
                            >
                                {selectedSections.size === parsedSections.length ? t.deselectAll : t.selectAll}
                            </button>
                        </div>
                        <div className="max-h-60 overflow-y-auto space-y-2 pr-1 custom-scrollbar">
                            {parsedSections.map(section => (
                                <label key={section.id} className="flex items-start gap-2 cursor-pointer hover:bg-gray-50 p-1 rounded">
                                    <input 
                                        type="checkbox"
                                        checked={selectedSections.has(section.id)}
                                        onChange={() => toggleSection(section.id)}
                                        className="mt-1 text-[#FF007A] focus:ring-[#FF007A] rounded"
                                    />
                                    <span className="text-sm text-gray-600 leading-tight">{section.title}</span>
                                </label>
                            ))}
                        </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-col gap-3">
                         <button
                            onClick={handleExportPdf}
                            disabled={isExporting || selectedSections.size === 0}
                            className="w-full bg-gray-800 text-white font-bold py-2 px-4 rounded-lg shadow hover:bg-gray-900 transition-colors disabled:opacity-50 flex justify-center items-center gap-2"
                        >
                            {isExporting ? t.exportingPdfButton : t.exportPdfButton}
                        </button>
                         <button
                            onClick={handleExportDocx}
                            disabled={isExporting || selectedSections.size === 0}
                            className="w-full bg-blue-600 text-white font-bold py-2 px-4 rounded-lg shadow hover:bg-blue-700 transition-colors disabled:opacity-50 flex justify-center items-center gap-2"
                        >
                            {t.exportDocxButton}
                        </button>
                        <button
                            onClick={onReset}
                            disabled={isExporting}
                            className="w-full border-2 border-[#FF007A] text-[#FF007A] font-bold py-2 px-4 rounded-lg hover:bg-pink-50 transition-colors disabled:opacity-50 mt-2"
                        >
                            {t.newBookButton}
                        </button>
                    </div>
                </div>
            </div>

            {/* Main Preview Area */}
            <div className="lg:w-3/4">
                <div className="bg-white rounded-2xl shadow-lg p-6 md:p-10 border border-gray-200/50">
                    {/* This div is what will be captured for the PDF */}
                    <div ref={contentToExportRef} className="bg-white px-4 py-4 min-h-[800px]">
                        <div className="text-center mb-12">
                             {logoUrl && <img src={logoUrl} alt={`${brandName} Logo`} className="max-h-24 mx-auto mb-6" />}
                            <h2 className="text-4xl font-bold text-gray-900">{t.resultTitle} {brandName}</h2>
                            <p className="mt-2 text-lg text-gray-600">{t.resultSubtitle}</p>
                        </div>
                        
                        {/* Render Selected Sections */}
                        {parsedSections.map((section, index) => {
                            if (!selectedSections.has(section.id)) return null;

                            return (
                                <div key={section.id} className="mb-12 animate-fadeIn">
                                    <h2 id={section.id} className="text-3xl font-bold text-gray-900 mt-8 mb-4 pb-2 border-b-2 border-gray-100">
                                        {section.title}
                                    </h2>
                                    <div 
                                        className="prose max-w-none text-gray-700 leading-relaxed"
                                        dangerouslySetInnerHTML={{ __html: section.contentHtml }}
                                    />
                                </div>
                            );
                        })}
                        
                        {selectedSections.size === 0 && (
                            <div className="text-center py-20 text-gray-400 italic border-2 border-dashed border-gray-200 rounded-xl">
                                {t.selectSectionsTitle}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ResultDisplay;
