
import React, { useState, useRef, useEffect } from 'react';
import { Icon } from './icons/Icon';
import type { ChatMessage, LanguageCode } from '../types';
import { useLanguage } from '../contexts/LanguageContext';

interface ChatAssistantPaneProps {
    messages: ChatMessage[];
    onSendMessage: (message: string) => void;
    isThinking: boolean;
    autoSendVoice: boolean;
    onAutoSendVoiceChange: (enabled: boolean) => void;
    isSpeechEnabled: boolean;
    onIsSpeechEnabledChange: (enabled: boolean) => void;
}

const langToSpeechCode: Record<LanguageCode, string> = {
    'fr': 'fr-FR',
    'en': 'en-US',
    'pt-br': 'pt-BR',
    'th': 'th-TH'
};

export const ChatAssistantPane: React.FC<ChatAssistantPaneProps> = ({ messages, onSendMessage, isThinking, autoSendVoice, onAutoSendVoiceChange, isSpeechEnabled, onIsSpeechEnabledChange }) => {
    const [inputValue, setInputValue] = useState('');
    const [isListening, setIsListening] = useState(false);
    const speechTimeoutRef = useRef<number | null>(null);
    const chatBodyRef = useRef<HTMLDivElement>(null);
    const recognitionRef = useRef<any>(null);
    const { t, language } = useLanguage();

    // Resizing logic for the drawer
    const [height, setHeight] = useState(0); // Drawer height in vh, starts closed.
    const [isDragging, setIsDragging] = useState(false);
    const paneRef = useRef<HTMLElement>(null);
    const fixedBarRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
        if (SpeechRecognition) {
            const recognition = new SpeechRecognition();
            recognition.continuous = false;
            recognition.interimResults = false;
            recognitionRef.current = recognition;
        }
    }, []);
    
    // Effect for drag-to-resize (mouse and touch)
    useEffect(() => {
        const fixedBarEl = fixedBarRef.current;
        
        const handleDragMove = (e: MouseEvent | TouchEvent) => {
            if (!isDragging || !fixedBarEl) return;
            
            if ('touches' in e && e.cancelable) {
                e.preventDefault();
            }

            const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
            const fixedBarHeight = fixedBarEl.offsetHeight;

            // Calculate drawer height based on finger/mouse position relative to the fixed bar
            const drawerHeightInPx = window.innerHeight - clientY - fixedBarHeight;
            const newHeightInVh = (drawerHeightInPx / window.innerHeight) * 100;

            const clampedHeight = Math.max(0, Math.min(50, newHeightInVh));
            setHeight(clampedHeight);
        };

        const handleDragEnd = () => {
            setIsDragging(false);
        };
        
        if (isDragging) {
            window.addEventListener('mousemove', handleDragMove);
            window.addEventListener('touchmove', handleDragMove, { passive: false });
            window.addEventListener('mouseup', handleDragEnd);
            window.addEventListener('touchend', handleDragEnd);
        }

        return () => {
            window.removeEventListener('mousemove', handleDragMove);
            window.removeEventListener('touchmove', handleDragMove);
            window.removeEventListener('mouseup', handleDragEnd);
            window.removeEventListener('touchend', handleDragEnd);
        };
    }, [isDragging]);

    useEffect(() => {
        if (recognitionRef.current) {
            recognitionRef.current.lang = langToSpeechCode[language];
        }
    }, [language]);

    useEffect(() => {
        if (chatBodyRef.current) {
            chatBodyRef.current.scrollTop = chatBodyRef.current.scrollHeight;
        }
    }, [messages, height]);

    const handleSendMessage = () => {
        if (inputValue.trim()) {
            onSendMessage(inputValue.trim());
            setInputValue('');
             if (height < 15) {
                setHeight(30); // Auto-open drawer on send
            }
        }
    };
    
    const handleVoiceInput = () => {
        const recognition = recognitionRef.current;
        if (!recognition) return;

        if (isListening) {
            recognition.stop();
            return;
        }
        
        recognition.onstart = () => setIsListening(true);
        recognition.onend = () => setIsListening(false);
        
        recognition.onerror = (event: any) => {
            if (event.error !== 'no-speech') {
                console.error('Speech recognition error', event.error);
            }
            setIsListening(false);
        };

        recognition.onresult = (event: any) => {
            const transcript = event.results[0][0].transcript;
            setInputValue(transcript);
            
            if (speechTimeoutRef.current) {
                clearTimeout(speechTimeoutRef.current);
            }

            speechTimeoutRef.current = window.setTimeout(() => {
                if (autoSendVoice) {
                    onSendMessage(transcript);
                    setInputValue('');
                    if (height < 15) {
                       setHeight(30); // Auto-open drawer on send
                    }
                }
            }, 1500);
        };
        
        recognition.start();
    };

    return (
        <footer 
            ref={paneRef}
            className="bg-[var(--color-surface)] flex flex-col z-20 flex-shrink-0"
        >
            {/* Drawer Part (resizable) - contains chat history */}
            <div 
                style={{ height: `${height}vh` }}
                className="relative flex flex-col overflow-hidden transition-all duration-300 ease-in-out bg-[var(--color-surface)]"
            >
                <div 
                    onMouseDown={() => setIsDragging(true)}
                    onTouchStart={() => setIsDragging(true)}
                    className="absolute top-0 left-0 w-full h-4 cursor-row-resize flex items-center justify-center z-10"
                >
                    <div className="w-10 h-1 bg-[var(--color-border)] rounded-full"></div>
                </div>

                <div className="flex-grow flex flex-col p-4 pt-5 overflow-hidden">
                    <h3 className="text-xs font-semibold text-[var(--color-on-surface)]/80 flex-shrink-0 mb-2">
                        <span>{t('pane.chat.title')}</span>
                    </h3>
                    <div ref={chatBodyRef} className="flex-grow bg-[var(--color-background)] rounded-lg p-3 text-xs overflow-y-auto space-y-4 min-h-0">
                        {messages.map((msg, index) => (
                             <div key={index} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}>
                                <div className={`max-w-[80%] rounded-lg px-3 py-2 ${msg.role === 'user' ? 'bg-[var(--color-primary)] text-[var(--color-on-primary)] rounded-br-none' : 'bg-[var(--color-surface)] text-[var(--color-on-surface)] rounded-bl-none'}`}>
                                   {msg.isThinking ? <div className="flex items-center gap-2"><div className="w-2 h-2 bg-current rounded-full animate-pulse delay-0"></div><div className="w-2 h-2 bg-current rounded-full animate-pulse delay-200"></div><div className="w-2 h-2 bg-current rounded-full animate-pulse delay-400"></div></div> : <p>{msg.text}</p>}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            {/* Fixed Control Bar (NOT resizable) - contains input and all buttons */}
            <div ref={fixedBarRef} className="flex-shrink-0 p-3 border-t border-[var(--color-border)]">
                <div className="flex flex-row items-center gap-2 w-full">
                     <button 
                        onClick={() => onIsSpeechEnabledChange(!isSpeechEnabled)}
                        className="p-2 rounded-full text-[var(--color-on-surface)]/60 hover:bg-white/10 flex-shrink-0"
                        aria-label={isSpeechEnabled ? t('aria.disable_voice_feedback') : t('aria.enable_voice_feedback')}
                    >
                        <Icon iconKey={isSpeechEnabled ? 'volume-2' : 'volume-x'} className="w-5 h-5" />
                    </button>
                     
                     <div className="relative flex-grow">
                        <input
                            type="text"
                            placeholder={t('pane.chat.input_placeholder')}
                            value={inputValue}
                            onChange={(e) => setInputValue(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
                            disabled={isThinking || isListening}
                            className="w-full bg-[var(--color-background)] rounded-lg py-2.5 pl-4 pr-12 focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] text-sm text-[var(--color-on-background)] disabled:opacity-50 border border-[var(--color-border)] focus:border-[var(--color-primary)]"
                        />
                        <button 
                            onClick={handleSendMessage}
                            disabled={!inputValue.trim() || isThinking || isListening}
                            className="absolute right-1 top-1/2 -translate-y-1/2 bg-[var(--color-primary)] text-[var(--color-on-primary)] h-5/6 px-3 rounded-md hover:bg-[var(--color-primary)]/80 transition-colors disabled:bg-gray-500 disabled:opacity-60 disabled:cursor-not-allowed flex items-center"
                            aria-label={t('aria.send_message')}
                        >
                            <Icon iconKey="send" className="w-5 h-5" />
                        </button>
                    </div>

                    <button 
                        onClick={handleVoiceInput}
                        className={`p-2 rounded-full flex items-center justify-center transition-colors bg-[var(--color-primary)] text-[var(--color-on-primary)] hover:bg-[var(--color-primary)]/80 ${isListening ? 'animate-pulse' : ''}`}
                        disabled={!recognitionRef.current || isThinking}
                        aria-label={t('aria.use_voice')}
                    >
                        <Icon iconKey="microphone" className="w-5 h-5" />
                    </button>

                     <div className="flex flex-col items-center flex-shrink-0">
                        <span className="text-[10px] text-[var(--color-on-surface)]/80">Auto</span>
                        <label htmlFor="auto-send-toggle" className="relative inline-flex items-center cursor-pointer">
                            <input 
                                id="auto-send-toggle"
                                type="checkbox" 
                                className="sr-only peer"
                                checked={autoSendVoice}
                                onChange={(e) => onAutoSendVoiceChange(e.target.checked)}
                            />
                            <div className="w-9 h-5 bg-[var(--color-background)] rounded-full peer peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-[var(--color-primary)] peer-checked:bg-[var(--color-primary)] peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-white after:border-transparent after:border after:rounded-full after:h-4 after:w-4 after:transition-all"></div>
                        </label>
                    </div>
                </div>
            </div>
        </footer>
    );
};
