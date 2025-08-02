
import React, { useState, useMemo, useEffect } from 'react';
import { DEFAULT_LLM_PROVIDERS } from '../../constants';
import type { LLMProvider, ApiKeys, ModelConfigs, ModelConfig } from '../../types';
import { useLanguage } from '../../contexts/LanguageContext';
import { Icon } from '../icons/Icon';

interface AiProviderSettingsModalProps {
    isOpen: boolean;
    onClose: () => void;
    activeProviderKey: string;
    onActiveProviderKeyChange: (key: string) => void;
    apiKeys: ApiKeys;
    onApiKeysChange: (keys: ApiKeys) => void;
    customProviders: LLMProvider[];
    onCustomProvidersChange: (providers: LLMProvider[]) => void;
    modelConfigs: ModelConfigs;
    onModelConfigsChange: (configs: ModelConfigs) => void;
}

export const AiProviderSettingsModal: React.FC<AiProviderSettingsModalProps> = ({ 
    isOpen, onClose,
    activeProviderKey, onActiveProviderKeyChange,
    apiKeys, onApiKeysChange,
    customProviders, onCustomProvidersChange,
    modelConfigs, onModelConfigsChange
}) => {
    const { t } = useLanguage();
    
    // Form state for adding a new provider
    const [newProviderName, setNewProviderName] = useState('');
    const [newProviderKey, setNewProviderKey] = useState('');
    const [newProviderModelName, setNewProviderModelName] = useState('');
    const [newProviderBaseURL, setNewProviderBaseURL] = useState('');

    // Form state for configuring a selected provider
    const [selectedProviderToConfig, setSelectedProviderToConfig] = useState<LLMProvider | null>(null);
    const [localApiKey, setLocalApiKey] = useState('');
    const [localModelName, setLocalModelName] = useState('');
    const [localConfig, setLocalConfig] = useState<ModelConfig>({});
    const [localBaseURL, setLocalBaseURL] = useState('');
    const [localHeadersTemplate, setLocalHeadersTemplate] = useState('');
    const [localResponsePath, setLocalResponsePath] = useState('');

    const allProviders = useMemo(() => [...DEFAULT_LLM_PROVIDERS, ...customProviders], [customProviders]);

    useEffect(() => {
        if (isOpen) {
            const providerToEdit = allProviders.find(p => p.key === activeProviderKey) || allProviders[0];
            setSelectedProviderToConfig(providerToEdit);
        }
    }, [isOpen, activeProviderKey, allProviders]);
    
    useEffect(() => {
        if (selectedProviderToConfig) {
            setLocalApiKey(apiKeys[selectedProviderToConfig.key] || '');
            setLocalModelName(selectedProviderToConfig.modelName);
            setLocalConfig(modelConfigs[selectedProviderToConfig.key] || {});
            setLocalBaseURL(selectedProviderToConfig.baseURL || '');
            setLocalHeadersTemplate(selectedProviderToConfig.headersTemplate || '');
            setLocalResponsePath(selectedProviderToConfig.responsePath || '');
        }
    }, [selectedProviderToConfig, apiKeys, modelConfigs]);

    if (!isOpen) return null;

    const handleSaveProviderConfig = () => {
        if (!selectedProviderToConfig) return;
        
        onApiKeysChange({ ...apiKeys, [selectedProviderToConfig.key]: localApiKey });
        onModelConfigsChange({ ...modelConfigs, [selectedProviderToConfig.key]: localConfig });

        if (selectedProviderToConfig.isCustom) {
            onCustomProvidersChange(customProviders.map(p => 
                p.key === selectedProviderToConfig.key ? { 
                    ...p, 
                    name: p.name, // Name is not changed here, but can be
                    modelName: localModelName,
                    baseURL: localBaseURL,
                    headersTemplate: localHeadersTemplate,
                    responsePath: localResponsePath,
                } : p
            ));
        }
    };

    const handleAddCustomProvider = () => {
        const key = newProviderKey.trim().toLowerCase().replace(/\s+/g, '-');
        if (newProviderName.trim() && key && newProviderModelName.trim() && !allProviders.some(p => p.key === key)) {
            const newProvider: LLMProvider = {
                key: key,
                name: newProviderName.trim(),
                modelName: newProviderModelName.trim(),
                baseURL: newProviderBaseURL.trim(),
                isCustom: true,
                headersTemplate: '{"Authorization": "Bearer {apiKey}"}',
                responsePath: 'choices[0].message.content',
            };
            onCustomProvidersChange([...customProviders, newProvider]);
            if (!modelConfigs[newProvider.key]) {
                onModelConfigsChange({ ...modelConfigs, [newProvider.key]: {} });
            }
            setNewProviderName('');
            setNewProviderKey('');
            setNewProviderModelName('');
            setNewProviderBaseURL('');
        }
    };
    
    const handleDeleteCustomProvider = (providerKey: string) => {
        onCustomProvidersChange(customProviders.filter(p => p.key !== providerKey));
        
        const newApiKeys = { ...apiKeys };
        delete newApiKeys[providerKey];
        onApiKeysChange(newApiKeys);
        
        const newModelConfigs = { ...modelConfigs };
        delete newModelConfigs[providerKey];
        onModelConfigsChange(newModelConfigs);
        
        if (activeProviderKey === providerKey) {
            onActiveProviderKeyChange(DEFAULT_LLM_PROVIDERS[0].key);
        }
        if (selectedProviderToConfig?.key === providerKey) {
            setSelectedProviderToConfig(allProviders.find(p => p.key === activeProviderKey) || allProviders[0]);
        }
    };
    
    const handleConfigChange = (field: keyof ModelConfig, value: string) => {
        const numValue = value === '' ? undefined : Number(value);
        setLocalConfig(prev => ({...prev, [field]: numValue }));
    }

    return (
        <div 
            className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-60 backdrop-blur-sm"
            onClick={onClose}
        >
            <div 
                className="bg-[var(--color-surface)] text-[var(--color-on-surface)] rounded-2xl shadow-2xl p-6 w-11/12 max-w-lg transform transition-all max-h-[90vh] overflow-y-auto hide-scrollbar"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-bold text-[var(--color-on-surface)]">{t('modal.ai_settings.title')}</h2>
                    <button 
                        onClick={onClose}
                        className="p-2 rounded-full hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)]"
                        aria-label={t('modal.settings.close')}
                    >
                         <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                </div>

                <div className="space-y-6">
                     {/* Provider Configuration */}
                    <div>
                        <h3 className="text-base font-semibold mb-3 text-center text-[var(--color-on-surface)]/90">{t('modal.settings.provider_config_title')}</h3>
                        <div className="space-y-4 bg-[var(--color-background)] p-4 rounded-lg">
                            <select value={selectedProviderToConfig?.key || ''} onChange={(e) => setSelectedProviderToConfig(allProviders.find(p => p.key === e.target.value) || null)} className="w-full p-2 bg-[var(--color-surface)] rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] border-none">
                                {allProviders.map(p => (<option key={p.key} value={p.key}>{p.name}</option>))}
                            </select>
                            
                            {selectedProviderToConfig && (
                                <div className="space-y-4 p-3 bg-[var(--color-surface)] rounded-lg">
                                    <div>
                                        <label className="block text-xs font-medium mb-1 text-[var(--color-on-surface)]/80">{t('modal.settings.api_key')}</label>
                                        <input type="password" value={localApiKey} onChange={(e) => setLocalApiKey(e.target.value)} placeholder={t('modal.settings.api_key')} className="w-full p-2 bg-[var(--color-background)] rounded-md text-xs focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] border-none" />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-medium mb-1 text-[var(--color-on-surface)]/80">{t('modal.settings.model_name')}</label>
                                        <input type="text" value={localModelName} onChange={(e) => setLocalModelName(e.target.value)} disabled={!selectedProviderToConfig.isCustom} placeholder="e.g. gemini-2.5-flash" className="w-full p-2 bg-[var(--color-background)] rounded-md text-xs focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] border-none disabled:opacity-50" />
                                    </div>
                                    
                                    {selectedProviderToConfig.isCustom && (
                                        <>
                                            <div>
                                                <label className="block text-xs font-medium mb-1 text-[var(--color-on-surface)]/80">{t('modal.settings.base_url')}</label>
                                                <input type="text" value={localBaseURL} onChange={(e) => setLocalBaseURL(e.target.value)} placeholder="https://api.example.com/v1/chat/completions" className="w-full p-2 bg-[var(--color-background)] rounded-md text-xs focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] border-none" />
                                            </div>
                                            <div>
                                                <label className="block text-xs font-medium mb-1 text-[var(--color-on-surface)]/80">{t('modal.settings.headers_template')}</label>
                                                <input type="text" value={localHeadersTemplate} onChange={(e) => setLocalHeadersTemplate(e.target.value)} placeholder={t('modal.settings.headers_template_placeholder')} className="w-full p-2 bg-[var(--color-background)] rounded-md text-xs focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] border-none" />
                                            </div>
                                            <div>
                                                <label className="block text-xs font-medium mb-1 text-[var(--color-on-surface)]/80">{t('modal.settings.response_path')}</label>
                                                <input type="text" value={localResponsePath} onChange={(e) => setLocalResponsePath(e.target.value)} placeholder={t('modal.settings.response_path_placeholder')} className="w-full p-2 bg-[var(--color-background)] rounded-md text-xs focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] border-none" />
                                            </div>
                                        </>
                                    )}

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-xs font-medium text-[var(--color-on-surface)]/80">{t('modal.settings.temperature')}</label>
                                            <span className="text-[10px] text-[var(--color-on-surface)]/60">0 (précis) - 1 (créatif)</span>
                                            <input type="number" step="0.1" min="0" max="1" value={localConfig.temperature ?? ''} onChange={e => handleConfigChange('temperature', e.target.value)} className="w-full mt-1 p-2 bg-[var(--color-background)] rounded-md text-xs focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] border-none" />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-medium text-[var(--color-on-surface)]/80">{t('modal.settings.top_p')}</label>
                                             <span className="text-[10px] text-[var(--color-on-surface)]/60">0 - 1</span>
                                            <input type="number" step="0.05" min="0" max="1" value={localConfig.topP ?? ''} onChange={e => handleConfigChange('topP', e.target.value)} className="w-full mt-1 p-2 bg-[var(--color-background)] rounded-md text-xs focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] border-none" />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-medium text-[var(--color-on-surface)]/80">{t('modal.settings.top_k')}</label>
                                            <input type="number" step="1" min="1" value={localConfig.topK ?? ''} onChange={e => handleConfigChange('topK', e.target.value)} className="w-full mt-1 p-2 bg-[var(--color-background)] rounded-md text-xs focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] border-none" />
                                        </div>
                                         <div>
                                            <label className="block text-xs font-medium text-[var(--color-on-surface)]/80">{t('modal.settings.max_output_tokens')}</label>
                                            <input type="number" step="10" min="1" value={localConfig.maxOutputTokens ?? ''} onChange={e => handleConfigChange('maxOutputTokens', e.target.value)} className="w-full mt-1 p-2 bg-[var(--color-background)] rounded-md text-xs focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] border-none" />
                                        </div>
                                    </div>
                                    <button onClick={handleSaveProviderConfig} className="w-full mt-2 px-4 py-2 rounded-lg bg-[var(--color-primary)] text-[var(--color-on-primary)] transition-colors font-semibold text-sm">{t('modal.button.save')}</button>
                                </div>
                            )}
                        </div>
                    </div>
                    
                    {/* Add/Delete Providers */}
                    <div className="space-y-4 bg-[var(--color-background)] p-4 rounded-lg">
                        <div>
                            <h4 className="text-base font-semibold text-center mb-3 text-[var(--color-on-surface)]/90">{t('modal.settings.add_provider')}</h4>
                             <div className="space-y-2">
                                <input type="text" value={newProviderName} onChange={e => setNewProviderName(e.target.value)} placeholder={t('modal.settings.new_provider_name')} className="w-full p-2 bg-[var(--color-surface)] rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] border-none" />
                                <input type="text" value={newProviderKey} onChange={e => setNewProviderKey(e.target.value)} placeholder={t('modal.settings.new_provider_key')} className="w-full p-2 bg-[var(--color-surface)] rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] border-none" />
                                <input type="text" value={newProviderModelName} onChange={e => setNewProviderModelName(e.target.value)} placeholder={t('modal.settings.new_provider_model_name')} className="w-full p-2 bg-[var(--color-surface)] rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] border-none" />
                                <input type="text" value={newProviderBaseURL} onChange={e => setNewProviderBaseURL(e.target.value)} placeholder={t('modal.settings.new_provider_base_url')} className="w-full p-2 bg-[var(--color-surface)] rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] border-none" />
                                <button onClick={handleAddCustomProvider} className="w-full mt-1 px-4 py-2 rounded-lg bg-[var(--color-secondary)] text-[var(--color-on-secondary)] transition-colors font-semibold text-sm">{t('modal.settings.add_button')}</button>
                            </div>
                        </div>

                        {customProviders.length > 0 && (
                            <div>
                                <div className="border-t border-[var(--color-border)] my-4"></div>
                                <h4 className="text-base font-semibold text-center mb-3 text-[var(--color-on-surface)]/90">{t('modal.settings.custom_providers')}</h4>
                                <div className="space-y-2">
                                    {customProviders.map(p => (
                                        <div key={p.key} className="flex items-center justify-between bg-[var(--color-surface)] p-2 rounded-md">
                                            <span className="text-sm font-medium">{p.name}</span>
                                            <button onClick={() => handleDeleteCustomProvider(p.key)} className="p-1.5 rounded-full text-current/60 hover:text-red-500 hover:bg-red-500/10" aria-label={t('modal.settings.delete_provider')}>
                                                <Icon iconKey="trash" className="w-4 h-4" />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>

                </div>
            </div>
        </div>
    );
};