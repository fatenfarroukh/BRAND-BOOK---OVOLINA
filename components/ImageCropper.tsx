import React, { useState, useRef, useEffect } from 'react';
import { translations } from '../i18n';
import type { Language } from '../types';

interface ImageCropperProps {
    imageUrl: string;
    onCrop: (croppedUrl: string) => void;
    onCancel: () => void;
    language: Language;
}

const ImageCropper: React.FC<ImageCropperProps> = ({ imageUrl, onCrop, onCancel, language }) => {
    const t = translations[language];
    const [crop, setCrop] = useState({ x: 10, y: 10, width: 80, height: 80 }); // Percentages
    const [isDragging, setIsDragging] = useState(false);
    const [dragAction, setDragAction] = useState<'move' | 'resize' | null>(null);
    const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
    const [startCrop, setStartCrop] = useState({ ...crop });

    const imageRef = useRef<HTMLImageElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);

    // Initial load
    useEffect(() => {
        document.body.style.overflow = 'hidden';
        return () => {
            document.body.style.overflow = '';
        };
    }, []);

    const handleMouseDown = (e: React.MouseEvent | React.TouchEvent, action: 'move' | 'resize') => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(true);
        setDragAction(action);
        
        const clientX = 'touches' in e ? e.touches[0].clientX : (e as React.MouseEvent).clientX;
        const clientY = 'touches' in e ? e.touches[0].clientY : (e as React.MouseEvent).clientY;

        setDragStart({ x: clientX, y: clientY });
        setStartCrop({ ...crop });
    };

    useEffect(() => {
        const handleMouseMove = (e: MouseEvent | TouchEvent) => {
            if (!isDragging || !containerRef.current) return;

            const clientX = 'touches' in e ? e.touches[0].clientX : (e as MouseEvent).clientX;
            const clientY = 'touches' in e ? e.touches[0].clientY : (e as MouseEvent).clientY;

            const container = containerRef.current.getBoundingClientRect();
            const deltaX = ((clientX - dragStart.x) / container.width) * 100;
            const deltaY = ((clientY - dragStart.y) / container.height) * 100;

            if (dragAction === 'move') {
                let newX = startCrop.x + deltaX;
                let newY = startCrop.y + deltaY;

                // Clamp
                newX = Math.max(0, Math.min(newX, 100 - startCrop.width));
                newY = Math.max(0, Math.min(newY, 100 - startCrop.height));

                setCrop(prev => ({ ...prev, x: newX, y: newY }));
            } else if (dragAction === 'resize') {
                let newWidth = startCrop.width + deltaX;
                let newHeight = startCrop.height + deltaY;

                // Min size 10%
                newWidth = Math.max(10, Math.min(newWidth, 100 - startCrop.x));
                newHeight = Math.max(10, Math.min(newHeight, 100 - startCrop.y));

                setCrop(prev => ({ ...prev, width: newWidth, height: newHeight }));
            }
        };

        const handleMouseUp = () => {
            setIsDragging(false);
            setDragAction(null);
        };

        if (isDragging) {
            window.addEventListener('mousemove', handleMouseMove);
            window.addEventListener('mouseup', handleMouseUp);
            window.addEventListener('touchmove', handleMouseMove, { passive: false });
            window.addEventListener('touchend', handleMouseUp);
        }

        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
            window.removeEventListener('touchmove', handleMouseMove);
            window.removeEventListener('touchend', handleMouseUp);
        };
    }, [isDragging, dragAction, dragStart, startCrop]);

    const performCrop = () => {
        const image = imageRef.current;
        if (!image) return;

        const canvas = document.createElement('canvas');
        const scaleX = image.naturalWidth / image.width;
        const scaleY = image.naturalHeight / image.height;

        const pixelX = (crop.x / 100) * image.width * scaleX;
        const pixelY = (crop.y / 100) * image.height * scaleY;
        const pixelWidth = (crop.width / 100) * image.width * scaleX;
        const pixelHeight = (crop.height / 100) * image.height * scaleY;

        canvas.width = pixelWidth;
        canvas.height = pixelHeight;
        const ctx = canvas.getContext('2d');

        if (ctx) {
            ctx.drawImage(
                image,
                pixelX,
                pixelY,
                pixelWidth,
                pixelHeight,
                0,
                0,
                pixelWidth,
                pixelHeight
            );
            const croppedUrl = canvas.toDataURL('image/png');
            onCrop(croppedUrl);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm">
            <div className="bg-white rounded-xl overflow-hidden shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col">
                <div className="p-4 border-b flex justify-between items-center bg-gray-50">
                    <h3 className="font-bold text-gray-800 text-lg">{t.cropModalTitle || "Edit Image"}</h3>
                    <button onClick={onCancel} className="text-gray-500 hover:text-gray-700">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>
                
                <div className="flex-1 overflow-auto bg-gray-900 flex items-center justify-center p-6 relative select-none">
                    <div className="relative inline-block" ref={containerRef}>
                        <img 
                            ref={imageRef}
                            src={imageUrl} 
                            alt="Crop target" 
                            className="max-w-full max-h-[60vh] object-contain block pointer-events-none select-none"
                            draggable={false}
                        />
                        
                        {/* Overlay - Darken areas outside selection */}
                        <div className="absolute inset-0 bg-black/50">
                             {/* The "hole" or clear area is simulated by div placement or just using a clear div on top with borders. 
                                A simpler way for a custom cropper without complex clip-paths is just rendering the box on top. 
                             */}
                        </div>

                        {/* Crop Box */}
                        <div 
                            className="absolute border-2 border-white shadow-[0_0_0_9999px_rgba(0,0,0,0.5)] cursor-move touch-none"
                            style={{
                                left: `${crop.x}%`,
                                top: `${crop.y}%`,
                                width: `${crop.width}%`,
                                height: `${crop.height}%`,
                            }}
                            onMouseDown={(e) => handleMouseDown(e, 'move')}
                            onTouchStart={(e) => handleMouseDown(e, 'move')}
                        >
                            {/* Grid lines */}
                            <div className="absolute inset-0 grid grid-cols-3 grid-rows-3 pointer-events-none opacity-50">
                                <div className="border-r border-white/50 col-span-1 h-full"></div>
                                <div className="border-r border-white/50 col-span-1 h-full"></div>
                                <div className="absolute inset-0 grid grid-rows-3 pointer-events-none">
                                     <div className="border-b border-white/50 row-span-1 w-full"></div>
                                     <div className="border-b border-white/50 row-span-1 w-full"></div>
                                </div>
                            </div>

                            {/* Resize Handle */}
                            <div 
                                className="absolute bottom-[-6px] right-[-6px] w-5 h-5 bg-[#FF007A] border-2 border-white rounded-full cursor-se-resize z-10 touch-none shadow-sm"
                                onMouseDown={(e) => handleMouseDown(e, 'resize')}
                                onTouchStart={(e) => handleMouseDown(e, 'resize')}
                            ></div>
                        </div>
                    </div>
                </div>

                <div className="p-4 border-t bg-gray-50 flex justify-end gap-3">
                    <button 
                        onClick={onCancel}
                        className="px-5 py-2.5 rounded-lg text-gray-700 font-medium hover:bg-gray-200 transition-colors"
                    >
                        {t.cancelButton || "Cancel"}
                    </button>
                    <button 
                        onClick={performCrop}
                        className="px-5 py-2.5 rounded-lg bg-[#FF007A] text-white font-bold shadow-lg hover:bg-[#E6006D] transition-all transform active:scale-95"
                    >
                        {t.saveCropButton || "Save Crop"}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ImageCropper;