

import React, { useContext, useMemo } from 'react';
import { ThemeContext } from '../contexts/AppContext';
import { THEMES, DEFAULT_LLM_PROVIDERS } from '../constants';
import type { ColorTheme, LLMProvider, ApiKeys } from '../types';
import { useLanguage } from '../contexts/LanguageContext';

interface SettingsModalProps {
    isOpen: boolean;
    onClose: () => void;
    autoSendVoice: boolean;
    onAutoSendVoiceChange: (enabled: boolean) => void;
    isSpeechEnabled: boolean;
    onIsSpeechEnabledChange: (enabled: boolean) => void;
    voices: SpeechSynthesisVoice[];
    selectedVoice: SpeechSynthesisVoice | null;
    onSelectVoice: (voice: SpeechSynthesisVoice) => void;
    
    // AI Settings
    activeProviderKey: string;
    onActiveProviderKeyChange: (key: string) => void;
    apiKeys: ApiKeys;
    onApiKeysChange: (keys: ApiKeys) => void;
    customProviders: LLMProvider[];
    onOpenAiSettings: () => void; // Opens the new AiProviderSettingsModal
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ 
    isOpen, onClose, autoSendVoice, onAutoSendVoiceChange,
    isSpeechEnabled, onIsSpeechEnabledChange,
    voices, selectedVoice, onSelectVoice,
    activeProviderKey, onActiveProviderKeyChange,
    apiKeys, onApiKeysChange,
    customProviders, onOpenAiSettings
}) => {
    const { theme, setTheme } = useContext(ThemeContext);
    const { t } = useLanguage();
    
    const allProviders = useMemo(() => [...DEFAULT_LLM_PROVIDERS, ...customProviders], [customProviders]);

    if (!isOpen) {
        return null;
    }
    
    const handleVoiceChange = (event: React.ChangeEvent<HTMLSelectElement>) => {
        const selectedVoice = voices.find(v => v.voiceURI === event.target.value);
        if (selectedVoice) {
            onSelectVoice(selectedVoice);
        }
    };

    const themeGroups = {
        dark: THEMES.filter(t => t.group === 'dark'),
        bicolore: THEMES.filter(t => t.group === 'bicolore'),
        light: THEMES.filter(t => t.group === 'light'),
    };
    
    const groupOrder: (keyof typeof themeGroups)[] = ['dark', 'bicolore', 'light'];

    return (
        <div 
            className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-60 backdrop-blur-sm"
            onClick={onClose}
        >
            <div 
                className="bg-[var(--color-surface)] text-[var(--color-on-surface)] rounded-2xl shadow-2xl p-6 w-11/12 max-w-sm transform transition-all max-h-[90vh] overflow-y-auto hide-scrollbar"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-bold text-[var(--color-on-surface)]">{t('modal.settings.title')}</h2>
                    <button 
                        onClick={onClose}
                        className="p-2 rounded-full hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
                        aria-label={t('modal.settings.close')}
                    >
                         <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                </div>

                <div className="space-y-8">
                    {/* Theme Settings */}
                    <div>
                        <h3 className="text-base font-semibold mb-3 text-center text-[var(--color-on-surface)]/90">{t('modal.settings.themes')}</h3>
                        <div className="space-y-4">
                            {groupOrder.map((groupKey) => (
                                themeGroups[groupKey].length > 0 && (
                                    <div key={groupKey}>
                                        <h4 className="text-xs font-bold uppercase tracking-wider text-[var(--color-on-surface)]/60 mb-2">{t(`modal.settings.theme_group_${groupKey}`)}</h4>
                                        <div className="flex justify-start items-center gap-4 flex-wrap">
                                            {themeGroups[groupKey].map((th) => (
                                                <button
                                                    key={th.key}
                                                    onClick={() => setTheme(th)}
                                                    className={`w-10 h-10 rounded-full focus:outline-none transition-transform transform hover:scale-110 ${
                                                        theme.key === th.key 
                                                        ? 'ring-2 ring-offset-2 ring-[var(--color-primary)] ring-offset-[var(--color-surface)]' 
                                                        : ''
                                                    }`}
                                                    style={{ backgroundColor: th.colors['--color-primary'] }}
                                                    aria-label={`Thème ${th.name}`}
                                                />
                                            ))}
                                        </div>
                                    </div>
                                )
                            ))}
                        </div>
                    </div>

                    {/* AI Settings */}
                    <div>
                        <h3 className="text-base font-semibold mb-3 text-center text-[var(--color-on-surface)]/90">{t('modal.settings.ai_assistant')}</h3>
                        <div className="space-y-4 bg-[var(--color-background)] p-3 rounded-lg">
                            <div>
                                <label htmlFor="active-provider" className="block text-xs font-medium mb-1 text-[var(--color-on-surface)]/80">{t('modal.settings.active_provider')}</label>
                                <select id="active-provider" value={activeProviderKey} onChange={(e) => onActiveProviderKeyChange(e.target.value)} className="w-full p-2 bg-[var(--color-surface)] rounded-md text-xs focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] border-none">
                                    {allProviders.map(p => (<option key={p.key} value={p.key}>{p.name}</option>))}
                                </select>
                            </div>
                           <div>
                                <label className="block text-xs font-medium mb-1 text-[var(--color-on-surface)]/80">{t('modal.settings.api_key')}</label>
                                <input 
                                    type="password" 
                                    value={apiKeys[activeProviderKey] || ''} 
                                    onChange={(e) => onApiKeysChange({ ...apiKeys, [activeProviderKey]: e.target.value })}
                                    placeholder={t('modal.settings.api_key')} 
                                    className="w-full p-2 bg-[var(--color-surface)] rounded-md text-xs focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] border-none" />
                            </div>
                            <button 
                                onClick={onOpenAiSettings} 
                                className="w-full mt-2 px-4 py-2 rounded-lg bg-[var(--color-secondary)] text-[var(--color-on-secondary)] transition-colors font-semibold text-xs hover:bg-[var(--color-secondary)]/80">
                                {t('modal.settings.edit_button')}
                            </button>
                        </div>
                    </div>

                    {/* Voice Settings */}
                    <div>
                        <h3 className="text-base font-semibold mb-3 text-center text-[var(--color-on-surface)]/90">{t('modal.settings.assistant_voice')}</h3>
                        <div className="space-y-3 bg-[var(--color-background)] p-3 rounded-lg">
                            <div className="flex items-center justify-between">
                                <label htmlFor="enable-speech" className="text-xs cursor-pointer">{t('modal.settings.enable_speech')}</label>
                                <label className="relative inline-flex items-center cursor-pointer">
                                    <input type="checkbox" id="enable-speech" className="sr-only peer" checked={isSpeechEnabled} onChange={(e) => onIsSpeechEnabledChange(e.target.checked)} />
                                    <div className="w-11 h-6 bg-gray-500 rounded-full peer peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-[var(--color-primary)] peer-checked:bg-[var(--color-primary)] peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all"></div>
                                </label>
                            </div>

                            <div className={`transition-opacity ${!isSpeechEnabled ? 'opacity-50' : ''}`}>
                                <label htmlFor="voice-select" className="block text-xs font-medium mb-1 text-[var(--color-on-surface)]/80">{t('modal.settings.assistant_voice')}</label>
                                <select id="voice-select" value={selectedVoice?.voiceURI || ''} onChange={handleVoiceChange} className="w-full p-2 bg-[var(--color-surface)] rounded-md text-xs focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] border-none disabled:cursor-not-allowed" disabled={voices.length === 0 || !isSpeechEnabled}>
                                    {voices.length > 0 ? (
                                        voices.map(voice => (
                                            <option key={voice.voiceURI} value={voice.voiceURI}>
                                                {voice.name} ({voice.lang})
                                            </option>
                                        ))
                                    ) : (
                                        <option>{t('modal.settings.coming_soon')}</option>
                                    )}
                                </select>
                            </div>

                            <div className={`flex items-center justify-between transition-opacity ${!isSpeechEnabled ? 'opacity-50' : ''}`}>
                                <label htmlFor="auto-send-voice" className="text-xs cursor-pointer">{t('modal.settings.auto_send')}</label>
                                <label className="relative inline-flex items-center cursor-pointer">
                                    <input type="checkbox" id="auto-send-voice" className="sr-only peer" checked={autoSendVoice} onChange={(e) => onAutoSendVoiceChange(e.target.checked)} disabled={!isSpeechEnabled}/>
                                    <div className="w-11 h-6 bg-gray-500 rounded-full peer peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-[var(--color-primary)] peer-checked:bg-[var(--color-primary)] peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all"></div>
                                </label>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};