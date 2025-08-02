import React, { useState } from 'react';
import { useLanguage } from '../../contexts/LanguageContext';
import { OrgaMindLogo } from '../icons/OrgaMindLogo';
import type { LLMProvider } from '../../types';
import { DEFAULT_LLM_PROVIDERS } from '../../constants';

interface ApiKeySetupModalProps {
    onSave: (provider: LLMProvider, apiKey: string) => void;
    isVisible: boolean;
}

export const ApiKeySetupModal: React.FC<ApiKeySetupModalProps> = ({ onSave, isVisible }) => {
    const [apiKey, setApiKey] = useState('');
    const [provider, setProvider] = useState<LLMProvider>(DEFAULT_LLM_PROVIDERS[0]);
    const { t } = useLanguage();

    if (!isVisible) {
        return null;
    }

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (apiKey.trim()) {
            onSave(provider, apiKey.trim());
        }
    };
    
    const handleProviderChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const selectedProvider = DEFAULT_LLM_PROVIDERS.find(p => p.key === e.target.value);
        if (selectedProvider) {
            setProvider(selectedProvider);
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-80 backdrop-blur-sm">
            <form 
                onSubmit={handleSubmit}
                className="bg-slate-800 text-slate-100 rounded-2xl shadow-2xl p-8 w-11/12 max-w-md flex flex-col items-center text-center gap-4"
            >
                <OrgaMindLogo className="w-16 h-16 text-cyan-400 mb-2" />
                <h2 className="text-xl font-bold text-white">{t('modal.apikey.title')}</h2>
                <p className="text-slate-300 mb-4 text-xs">{t('modal.apikey.description')}</p>
                
                <select
                    value={provider.key}
                    onChange={handleProviderChange}
                    className="w-full bg-slate-900 rounded-lg py-2.5 px-4 mb-2 focus:outline-none focus:ring-2 focus:ring-cyan-400 text-sm text-slate-100"
                    aria-label={t('modal.apikey.provider_select')}
                >
                    {DEFAULT_LLM_PROVIDERS.map(p => (
                        <option key={p.key} value={p.key}>{p.name}</option>
                    ))}
                </select>

                <input
                    type="password"
                    value={apiKey}
                    onChange={(e) => setApiKey(e.target.value)}
                    placeholder={t('modal.apikey.placeholder')}
                    className="w-full bg-slate-900 rounded-lg py-2.5 px-4 mb-2 focus:outline-none focus:ring-2 focus:ring-cyan-400 text-sm text-slate-100"
                    autoFocus
                />
                <button
                    type="submit"
                    disabled={!apiKey.trim()}
                    className="w-full px-4 py-2.5 rounded-lg bg-cyan-500 text-slate-900 transition-colors font-semibold disabled:bg-slate-600 disabled:cursor-not-allowed text-sm hover:bg-cyan-400"
                >
                    {t('modal.apikey.save')}
                </button>
            </form>
        </div>
    );
};