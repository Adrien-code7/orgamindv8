



import React, { useState, useMemo, useEffect, useCallback, useRef } from 'react';
import { GoogleGenAI, Type, FunctionDeclaration, Content, FunctionResponse } from "@google/genai";
import { CategoryPane } from './components/CategoryPane';
import { ItemPane } from './components/ItemPane';
import { ChatAssistantPane } from './components/ChatAssistantPane';
import { SettingsModal } from './components/SettingsModal';
import { AiProviderSettingsModal } from './components/modals/AiProviderSettingsModal';
import { ItemModal } from './components/modals/ItemModal';
import { ConfirmDeleteModal } from './components/modals/ConfirmDeleteModal';
import { CategoryEditModal } from './components/modals/CategoryEditModal';
import { ApiKeySetupModal } from './components/modals/ApiKeySetupModal';
import { OrgaMindLogo } from './components/icons/OrgaMindLogo';
import { Icon } from './components/icons/Icon';
import { LanguageFlagIcon } from './components/icons/LanguageFlagIcon';
import { CATEGORIES as INITIAL_CATEGORIES, ITEMS as INITIAL_ITEMS, THEMES, ICONS, DEFAULT_LLM_PROVIDERS } from './constants';
import type { ColorTheme, Item, Category, ChatMessage, LanguageCode, LLMProvider, SettingName, ApiKeys, ModelConfigs } from './types';
import { ThemeContext } from './contexts/AppContext';
import { useLanguage } from './contexts/LanguageContext';

type ModalState = 'none' | 'settings' | 'category' | 'item' | 'confirmDelete';
type UndoAction = () => void;
type ExtendedSettingName = SettingName | 'isSpeechEnabled';

const languages: { code: LanguageCode; name: string }[] = [
    { code: 'fr', name: 'Français' },
    { code: 'en', name: 'English' },
    { code: 'pt-br', name: 'Português (BR)' },
    { code: 'th', name: 'ไทย' },
];

const CHAT_HISTORY_LIMIT = 40; // 20 exchanges (user + model)

const getNewId = <T extends { id: number }>(collection: T[], startId?: number): number => {
    let maxId = startId !== undefined ? startId - 1 : 0;
    if (collection.length > 0) {
        maxId = Math.max(maxId, ...collection.map(item => item.id));
    }
    return maxId + 1;
};

const findCategoryFuzzy = (query: string, categories: Category[]): Category | undefined => {
    const normalizedQuery = query.toLowerCase().replace(/[\(\)\[\].,-]/g, '').trim();
    if (!normalizedQuery) return undefined;

    const normalizedCategories = categories.map(c => ({
        ...c,
        normalizedName: c.name.toLowerCase().replace(/[\(\)\[\].,-]/g, '').trim()
    }));

    // Exact match first
    const exactMatch = normalizedCategories.find(c => c.normalizedName === normalizedQuery);
    if (exactMatch) return exactMatch;

    // Then find the best partial match
    const matches = normalizedCategories.filter(c => 
        c.normalizedName.includes(normalizedQuery) || 
        normalizedQuery.includes(c.normalizedName)
    );
    
    // Return the longest match to prioritize more specific names e.g. "achats" over "achats (courses)"
    if (matches.length > 0) {
        return matches.sort((a, b) => b.normalizedName.length - a.normalizedName.length)[0];
    }
    
    return undefined;
};

const getValueFromPath = (obj: any, path: string): any => {
  if (!path) return undefined;
  try {
    return path.replace(/\[(\w+)\]/g, '.$1')
               .replace(/^\./, '')
               .split('.')
               .reduce((acc, part) => acc && acc[part], obj);
  } catch (e) {
    console.error(`Error getting value from path "${path}":`, e);
    return undefined;
  }
};

const App: React.FC = () => {
    const { language, setLanguage, t } = useLanguage();
    
    // API and AI State
    const [apiKeys, setApiKeys] = useState<ApiKeys>(() => {
        const saved = localStorage.getItem('orgaMindApiKeys');
        return saved ? JSON.parse(saved) : {};
    });
    const [customProviders, setCustomProviders] = useState<LLMProvider[]>(() => {
        const saved = localStorage.getItem('orgaMindCustomProviders');
        return saved ? JSON.parse(saved) : [];
    });
     const [modelConfigs, setModelConfigs] = useState<ModelConfigs>(() => {
        const saved = localStorage.getItem('orgaMindModelConfigs');
        return saved ? JSON.parse(saved) : {};
    });
    const [activeProviderKey, setActiveProviderKey] = useState<string>(() => {
        const saved = localStorage.getItem('orgaMindActiveProviderKey');
        return saved || DEFAULT_LLM_PROVIDERS[0].key;
    });
    const [showApiKeyModal, setShowApiKeyModal] = useState<boolean>(() => {
        const saved = localStorage.getItem('orgaMindApiKeys');
        return !saved || Object.keys(JSON.parse(saved)).length === 0;
    });
    
    // UI State - Initialized from localStorage
    const [theme, setTheme] = useState<ColorTheme>(() => {
        const savedThemeKey = localStorage.getItem('orgaMindThemeKey');
        return THEMES.find(t => t.key === savedThemeKey) || THEMES[0];
    });
    const [activeModal, setActiveModal] = useState<ModalState>('none');
    const [isAiSettingsModalOpen, setIsAiSettingsModalOpen] = useState(false);
    const [isLangMenuOpen, setIsLangMenuOpen] = useState(false);
    
    // Data State - Initialized from localStorage
    const [categories, setCategories] = useState<Category[]>(() => {
        const saved = localStorage.getItem('orgaMindCategories');
        return saved ? JSON.parse(saved) : INITIAL_CATEGORIES;
    });
    const [items, setItems] = useState<Item[]>(() => {
        const saved = localStorage.getItem('orgaMindItems');
        return saved ? JSON.parse(saved) : INITIAL_ITEMS;
    });
     const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(() => {
        const savedId = localStorage.getItem('orgaMindSelectedCategoryId');
        const initialCats = JSON.parse(localStorage.getItem('orgaMindCategories') || 'null') || INITIAL_CATEGORIES;
        if (savedId) {
            const parsedId = JSON.parse(savedId);
            if (initialCats.some((c: Category) => c.id === parsedId)) {
                return parsedId;
            }
        }
        return initialCats[0]?.id ?? null;
    });
    const [selectedItemId, setSelectedItemId] = useState<number | null>(null);
    
    // System State
    const [lastAction, setLastAction] = useState<UndoAction | null>(null);
    const notificationTimeouts = useRef(new Map<number, number>());
    
    // AI Chat & Voice State - Initialized from localStorage
    const [chatHistory, setChatHistory] = useState<ChatMessage[]>(() => {
        const saved = localStorage.getItem('orgaMindChatHistory');
        return saved ? JSON.parse(saved) : [];
    });
    const [isAiThinking, setIsAiThinking] = useState(false);
    const [autoSendVoice, setAutoSendVoice] = useState<boolean>(() => {
        const saved = localStorage.getItem('orgaMindAutoSendVoice');
        return saved !== null ? JSON.parse(saved) : true;
    });
    const [isSpeechEnabled, setIsSpeechEnabled] = useState<boolean>(() => {
        const saved = localStorage.getItem('orgaMindSpeechEnabled');
        return saved !== null ? JSON.parse(saved) : true;
    });
    const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
    const [selectedVoice, setSelectedVoice] = useState<SpeechSynthesisVoice | null>(null);

    // Persist all settings to localStorage on change
    useEffect(() => { localStorage.setItem('orgaMindThemeKey', theme.key); }, [theme]);
    useEffect(() => { localStorage.setItem('orgaMindApiKeys', JSON.stringify(apiKeys)); }, [apiKeys]);
    useEffect(() => { localStorage.setItem('orgaMindCustomProviders', JSON.stringify(customProviders)); }, [customProviders]);
    useEffect(() => { localStorage.setItem('orgaMindModelConfigs', JSON.stringify(modelConfigs)); }, [modelConfigs]);
    useEffect(() => { localStorage.setItem('orgaMindActiveProviderKey', activeProviderKey); }, [activeProviderKey]);
    useEffect(() => { localStorage.setItem('orgaMindAutoSendVoice', JSON.stringify(autoSendVoice)); }, [autoSendVoice]);
    useEffect(() => { localStorage.setItem('orgaMindSpeechEnabled', JSON.stringify(isSpeechEnabled)); }, [isSpeechEnabled]);
    useEffect(() => { if (selectedVoice) { localStorage.setItem('orgaMindSelectedVoiceURI', selectedVoice.voiceURI); } }, [selectedVoice]);
    useEffect(() => { localStorage.setItem('orgaMindCategories', JSON.stringify(categories)); }, [categories]);
    useEffect(() => { localStorage.setItem('orgaMindItems', JSON.stringify(items)); }, [items]);
    useEffect(() => { localStorage.setItem('orgaMindChatHistory', JSON.stringify(chatHistory)); }, [chatHistory]);
    useEffect(() => { localStorage.setItem('orgaMindSelectedCategoryId', JSON.stringify(selectedCategoryId)); }, [selectedCategoryId]);

    // Reset selected item when category changes
    useEffect(() => {
        setSelectedItemId(null);
    }, [selectedCategoryId]);

    // Get system voices and load saved preference
    useEffect(() => {
        const loadVoices = () => {
            const systemVoices = window.speechSynthesis.getVoices();
            if (systemVoices.length > 0) {
                const voicesForLang = systemVoices.filter(v => v.lang.startsWith(language));
                setVoices(voicesForLang.length > 0 ? voicesForLang : systemVoices);
                
                const savedVoiceURI = localStorage.getItem('orgaMindSelectedVoiceURI');
                const savedVoice = voicesForLang.find(v => v.voiceURI === savedVoiceURI);
                
                setSelectedVoice(savedVoice || voicesForLang.find(v => v.default) || systemVoices.find(v => v.default) || systemVoices[0]);
            }
        };
        loadVoices(); // Try immediately
        window.speechSynthesis.onvoiceschanged = loadVoices; // And set listener for async loading
    }, [language]);


    useEffect(() => {
        if (chatHistory.length === 0 && Object.keys(apiKeys).length > 0) {
            setChatHistory([{ role: 'model', text: t('ai.greeting') }]);
        }
    }, [apiKeys, chatHistory.length, t]);

    const handleInitialApiKeySave = (provider: LLMProvider, newApiKey: string) => {
        const newKeys = { [provider.key]: newApiKey };
        setApiKeys(newKeys);
        setActiveProviderKey(provider.key);
        setShowApiKeyModal(false);
    };

    // State for modal data
    const [itemToEdit, setItemToEdit] = useState<Item | null>(null);
    const [categoryToEdit, setCategoryToEdit] = useState<Category | null>(null);
    const [deleteAction, setDeleteAction] = useState<{ type: 'category' | 'item' | 'multiple_items', ids: number[], message: string } | null>(null);

    const themeContextValue = useMemo(() => ({ theme, setTheme }), [theme]);

    const selectedCategory = useMemo(() =>
        categories.find(c => c.id === selectedCategoryId),
        [categories, selectedCategoryId]
    );

    const filteredItems = useMemo(() => {
        if (!selectedCategoryId) return [];
        return items.filter(item => item.category_id === selectedCategoryId);
    }, [selectedCategoryId, items]);

    const scheduleNotification = useCallback((item: Item) => {
        if (notificationTimeouts.current.has(item.id)) {
            clearTimeout(notificationTimeouts.current.get(item.id));
            notificationTimeouts.current.delete(item.id);
        }
        if (item.due_date && item.due_date > Date.now() && !item.is_completed) {
            const delay = item.due_date - Date.now();
            const timeoutId = window.setTimeout(() => {
                new Notification(t('notification.title'), { body: item.title, tag: `item-${item.id}` });
                notificationTimeouts.current.delete(item.id);
            }, delay);
            notificationTimeouts.current.set(item.id, timeoutId);
        }
    }, [t]);

    useEffect(() => {
        if (Notification.permission !== 'granted') {
            Notification.requestPermission().then(permission => {
                if (permission === 'granted') {
                    items.forEach(scheduleNotification);
                }
            });
        } else {
            items.forEach(scheduleNotification);
        }
        return () => { // Cleanup on unmount
            notificationTimeouts.current.forEach(timeoutId => clearTimeout(timeoutId));
        };
    }, [items, scheduleNotification]);

    const handleUndo = () => {
        if (lastAction) {
            lastAction();
            setLastAction(null);
        }
    };
    
    const speak = (text: string) => {
        if (!selectedVoice || !isSpeechEnabled) return;
        window.speechSynthesis.cancel(); // Cancel any previous speech
        const cleanedText = text.replace(/\*/g, ''); // Remove asterisks for natural speech
        const utterance = new SpeechSynthesisUtterance(cleanedText);
        utterance.voice = selectedVoice;
        utterance.lang = selectedVoice.lang;
        window.speechSynthesis.speak(utterance);
    };

    const handleIsSpeechEnabledChange = (enabled: boolean) => {
        setIsSpeechEnabled(enabled);
        if (!enabled) {
            window.speechSynthesis.cancel(); // Instantly stop any ongoing speech
        }
    };
    
    const aiFunctions = useMemo(() => ({
        create_category: ({name, icon}: {name: string, icon?: string}) => {
            if (categories.some(c => c.name.toLowerCase() === name.toLowerCase())) {
                return { success: false, message: t('ai.fn.error.category_exists', { name }) };
            }
            const newCategory: Category = { id: getNewId(categories), name, icon_id: icon || 'home' };
            setCategories(current => [...current, newCategory]);
            return { success: true, message: t('ai.fn.success.category_created', { name }) };
        },
        update_category: ({currentName, newName, newIcon}: {currentName: string, newName?: string, newIcon?:string}) => {
            const categoryToUpdate = findCategoryFuzzy(currentName, categories);
            if(!categoryToUpdate) return { success: false, message: t('ai.fn.error.category_not_found', { name: currentName })};
            
            setCategories(current => current.map(c => 
                c.id === categoryToUpdate.id ? { ...c, name: newName || c.name, icon_id: newIcon || c.icon_id } : c
            ));
            return { success: true, message: t('ai.fn.success.category_updated', { name: currentName }) };
        },
        delete_category: ({name}: {name: string}) => {
             const categoryToDelete = findCategoryFuzzy(name, categories);
             if(!categoryToDelete) return { success: false, message: t('ai.fn.error.category_not_found', { name })};
             handleDeleteCategoryRequest(categoryToDelete);
             return { success: true, message: t('ai.fn.success.delete_initiated', { name }) };
        },
        create_item: ({categoryName, title, dueDate, comment}: {categoryName: string, title: string, dueDate?: string, comment?: string}) => {
            const category = findCategoryFuzzy(categoryName, categories);
            if (!category) return { success: false, message: t('ai.fn.error.category_not_found', { name: categoryName }) };

            if (items.some(i => i.category_id === category.id && i.title.toLowerCase() === title.toLowerCase())) {
                 return { success: false, message: t('ai.fn.error.item_exists', { title, categoryName: category.name }) };
            }

            const newItem: Item = { id: getNewId(items), title, category_id: category.id, is_completed: false, due_date: dueDate ? new Date(dueDate).getTime() : undefined, comment };
            setItems(current => [...current, newItem]);
            scheduleNotification(newItem);
            return { success: true, message: t('ai.fn.success.item_created_single', { title, categoryName: category.name })};
        },
        create_multiple_items: ({ categoryName, items: itemsFromArg }: { categoryName: string, items: {title: string, comment?: string}[] }) => {
            const category = findCategoryFuzzy(categoryName, categories);
            if (!category) {
                return { success: false, message: t('ai.fn.error.category_not_found', { name: categoryName }) };
            }
            
            const existingItemTitles = new Set(items
                .filter(i => i.category_id === category.id)
                .map(i => i.title.toLowerCase()));
                
            const itemsToAdd = itemsFromArg.filter(item => !existingItemTitles.has(item.title.toLowerCase()));
    
            if (itemsToAdd.length === 0) {
                return { success: true, message: t('ai.fn.success.items_all_exist', { categoryName: category.name }) };
            }
            
            setItems(currentItems => {
                let nextId = getNewId(currentItems);
                const newItems: Item[] = itemsToAdd.map(item => ({
                    id: nextId++,
                    title: item.title,
                    comment: item.comment,
                    category_id: category.id,
                    is_completed: false,
                }));
                return [...currentItems, ...newItems];
            });
            
            return { success: true, message: t('ai.fn.success.items_created_multiple', { count: itemsToAdd.length.toString(), categoryName: category.name }) };
        },
        re_add_or_uncheck_item: ({ title, categoryName }: { title: string, categoryName: string }) => {
            const category = findCategoryFuzzy(categoryName, categories);
            if (!category) {
                return { success: false, message: t('ai.fn.error.category_not_found', { name: categoryName }) };
            }
    
            const itemToReAdd = items.find(i => 
                i.category_id === category.id &&
                i.title.toLowerCase() === title.toLowerCase() &&
                i.is_completed
            );
    
            if (itemToReAdd) {
                handleToggleItem(itemToReAdd.id);
                return { success: true, message: t('ai.fn.success.item_re_added', { title: itemToReAdd.title }) };
            }
            
            // If item doesn't exist or is not completed, create a new one.
            const newItem: Item = { id: getNewId(items), title, category_id: category.id, is_completed: false };
            setItems(current => [...current, newItem]);
            scheduleNotification(newItem);
            return { success: true, message: t('ai.fn.success.item_created_single', { title, categoryName: category.name })};
        },
        delete_completed_items_in_category: ({ categoryName }: { categoryName: string }) => {
            const category = findCategoryFuzzy(categoryName, categories);
            if (!category) {
                return { success: false, message: t('ai.fn.error.category_not_found', { name: categoryName }) };
            }
    
            const completedItemIds = items
                .filter(i => i.category_id === category.id && i.is_completed)
                .map(i => i.id);
    
            if (completedItemIds.length === 0) {
                return { success: true, message: t('ai.fn.success.no_completed_items', { categoryName: category.name }) };
            }
    
            const oldItems = [...items];
            setItems(current => current.filter(i => !completedItemIds.includes(i.id)));
            setLastAction(() => () => setItems(oldItems));
            
            return { success: true, message: t('ai.fn.success.completed_items_deleted', { count: completedItemIds.length.toString(), categoryName: category.name }) };
        },
        update_item: ({currentTitle, newTitle, newDueDate, newComment, newCategoryName}: {currentTitle:string, newTitle?: string, newDueDate?: string, newComment?: string, newCategoryName?: string}) => {
            const itemToUpdate = items.find(i => i.title.toLowerCase().includes(currentTitle.toLowerCase()));
            if(!itemToUpdate) return { success: false, message: t('ai.fn.error.item_not_found', { title: currentTitle })};
            
            setItems(current => current.map(i => {
                if(i.id === itemToUpdate.id) {
                    let newCatId = i.category_id;
                    if (newCategoryName) {
                        const targetCategory = findCategoryFuzzy(newCategoryName, categories);
                        if (targetCategory) newCatId = targetCategory.id;
                    }

                    const updatedItem = {
                        ...i,
                        title: newTitle || i.title,
                        due_date: newDueDate ? new Date(newDueDate).getTime() : i.due_date,
                        comment: newComment !== undefined ? newComment : i.comment,
                        category_id: newCatId
                    };
                    scheduleNotification(updatedItem);
                    return updatedItem;
                }
                return i;
            }));
             return { success: true, message: t('ai.fn.success.item_updated', { title: currentTitle }) };
        },
        delete_item: ({title, categoryName}: {title: string, categoryName?:string}) => {
            let itemToDelete: Item | undefined;
            if (categoryName) {
                const category = findCategoryFuzzy(categoryName, categories);
                if (category) {
                    itemToDelete = items.find(i => i.category_id === category.id && i.title.toLowerCase() === title.toLowerCase());
                }
            } else {
                itemToDelete = items.find(i => i.title.toLowerCase() === title.toLowerCase());
            }

            if(!itemToDelete) return { success: false, message: t('ai.fn.error.item_not_found', { title })};
            handleDeleteItemRequest(itemToDelete.id);
            return { success: true, message: t('ai.fn.success.delete_initiated', { name: title }) };
        },
        delete_multiple_items: ({ itemTitles, categoryName }: { itemTitles: string[], categoryName?: string }) => {
            const itemsToDelete: Item[] = [];
            const searchScope = categoryName 
                ? items.filter(i => i.category_id === findCategoryFuzzy(categoryName, categories)?.id)
                : selectedCategoryId ? items.filter(i => i.category_id === selectedCategoryId) : items;

            itemTitles.forEach(title => {
                const item = searchScope.find(i => i.title.toLowerCase().includes(title.toLowerCase()));
                if(item && !itemsToDelete.some(itd => itd.id === item.id)) {
                    itemsToDelete.push(item);
                }
            });

            if (itemsToDelete.length === 0) return { success: false, message: t('ai.fn.error.items_not_found')};

            const itemNames = itemsToDelete.map(i => i.title).join(', ');
            const message = t('modal.delete.multiple_items_confirm_message', { count: itemsToDelete.length.toString(), itemNames });
            setDeleteAction({type: 'multiple_items', ids: itemsToDelete.map(i => i.id), message });
            setActiveModal('confirmDelete');
            
            return { success: true, message: t('ai.fn.success.delete_initiated_multiple', { count: itemsToDelete.length.toString() })};
        },
        mark_item_as_completed: ({title, categoryName}: {title: string, categoryName?:string}) => {
            let itemToComplete: Item | undefined;
            if (categoryName) {
                const category = findCategoryFuzzy(categoryName, categories);
                if(category) itemToComplete = items.find(i => i.category_id === category.id && i.title.toLowerCase() === title.toLowerCase());
            } else {
                itemToComplete = items.find(i => i.title.toLowerCase() === title.toLowerCase());
            }
            if(!itemToComplete) return { success: false, message: t('ai.fn.error.item_not_found', { title })};
            if(itemToComplete.is_completed) return { success: false, message: t('ai.fn.error.item_already_completed', { title })};
            
            handleToggleItem(itemToComplete.id);
            return { success: true, message: t('ai.fn.success.item_completed', { title })};
        },
        adjust_item_quantity: ({title, quantityChange}: {title: string, quantityChange: number}) => {
            const itemToAdjust = items.find(i => i.title.toLowerCase().includes(title.toLowerCase()));
            if (!itemToAdjust) return { success: false, message: t('ai.fn.error.item_not_found', { title }) };
            
            const regex = /(\d+)/;
            const match = itemToAdjust.title.match(regex);
            if (!match) return { success: false, message: t('ai.fn.error.no_quantity', { title }) };
            
            const currentQuantity = parseInt(match[1], 10);
            const newQuantity = currentQuantity + quantityChange;
            
            if (newQuantity > 0) {
                const newTitle = itemToAdjust.title.replace(regex, newQuantity.toString());
                setItems(current => current.map(i => i.id === itemToAdjust.id ? {...i, title: newTitle} : i));
                return { success: true, message: t('ai.fn.success.quantity_adjusted', { title: itemToAdjust.title, newTitle }) };
            } else {
                handleToggleItem(itemToAdjust.id);
                return { success: true, message: t('ai.fn.success.quantity_zero', { title: itemToAdjust.title }) };
            }
        },
        get_due_items: ({timeframeDays}: {timeframeDays: number}) => {
            const now = new Date();
            const futureDate = new Date();
            futureDate.setDate(now.getDate() + timeframeDays);
            
            const dueItems = items.filter(i => 
                !i.is_completed && i.due_date && i.due_date > now.getTime() && i.due_date <= futureDate.getTime()
            );
            
            if (dueItems.length === 0) return { message: t('ai.fn.success.no_due_items', { days: timeframeDays.toString() }) };
            
            const itemList = dueItems.map(i => i.title).join(', ');
            return { message: t('ai.fn.success.due_items_found', { count: dueItems.length.toString(), days: timeframeDays.toString(), itemList }) };
        },
        change_setting: ({setting, value}: {setting: ExtendedSettingName, value: string}) => {
            const boolValue = value.toLowerCase() === 'true' || value.toLowerCase() === 'on';
            switch(setting) {
                case 'theme':
                    const newTheme = THEMES.find(th => th.name.toLowerCase() === value.toLowerCase());
                    if (newTheme) { setTheme(newTheme); return { success: true, message: t('ai.fn.success.setting_changed', { setting: 'theme', value }) }; }
                    break;
                case 'autoSendVoice':
                     setAutoSendVoice(boolValue);
                     return { success: true, message: t('ai.fn.success.setting_changed', { setting: 'auto-send voice', value: boolValue.toString() }) };
                case 'isSpeechEnabled':
                    handleIsSpeechEnabledChange(boolValue);
                    return { success: true, message: t('ai.fn.success.setting_changed', { setting: 'assistant voice enabled', value: boolValue.toString() }) };
                case 'voice':
                     const newVoice = voices.find(v => v.name.toLowerCase().includes(value.toLowerCase()));
                     if(newVoice) { setSelectedVoice(newVoice); return { success: true, message: t('ai.fn.success.setting_changed', { setting: 'voice', value }) }; }
                     break;
            }
            return { success: false, message: t('ai.fn.error.setting_change_failed', { setting, value }) };
        }
    }), [categories, items, t, voices, theme, autoSendVoice, selectedVoice, isSpeechEnabled, selectedCategoryId]);

    const functionSchemas = useMemo((): FunctionDeclaration[] => [
        { name: 'create_category', description: t('ai.fn.create_category.desc'), parameters: { type: Type.OBJECT, properties: { name: { type: Type.STRING, description: t('ai.fn.create_category.p_name') }, icon: { type: Type.STRING, description: t('ai.fn.create_category.p_icon') } }, required: ['name'] } },
        { name: 'update_category', description: t('ai.fn.update_category.desc'), parameters: { type: Type.OBJECT, properties: { currentName: { type: Type.STRING, description: t('ai.fn.update_category.p_currentName') }, newName: { type: Type.STRING, description: t('ai.fn.update_category.p_newName') }, newIcon: { type: Type.STRING, description: t('ai.fn.update_category.p_newIcon') } }, required: ['currentName'] } },
        { name: 'delete_category', description: t('ai.fn.delete_category.desc'), parameters: { type: Type.OBJECT, properties: { name: { type: Type.STRING, description: t('ai.fn.delete_category.p_name') } }, required: ['name'] } },
        { name: 'create_item', description: t('ai.fn.create_item.desc'), parameters: { type: Type.OBJECT, properties: { categoryName: { type: Type.STRING, description: t('ai.fn.create_item.p_categoryName') }, title: { type: Type.STRING, description: t('ai.fn.create_item.p_title') }, dueDate: { type: Type.STRING, description: t('ai.fn.create_item.p_dueDate') }, comment: { type: Type.STRING, description: t('ai.fn.create_item.p_comment') } }, required: ['categoryName', 'title'] } },
        {
            name: 'create_multiple_items',
            description: t('ai.fn.create_multiple_items.desc'),
            parameters: {
                type: Type.OBJECT,
                properties: {
                    categoryName: { type: Type.STRING, description: t('ai.fn.create_multiple_items.p_categoryName') },
                    items: {
                        type: Type.ARRAY,
                        description: t('ai.fn.create_multiple_items.p_items'),
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                title: { type: Type.STRING, description: t('ai.fn.create_item.p_title') },
                                comment: { type: Type.STRING, description: t('ai.fn.create_item.p_comment') }
                            },
                            required: ['title']
                        }
                    }
                },
                required: ['categoryName', 'items']
            }
        },
        { name: 're_add_or_uncheck_item', description: t('ai.fn.re_add_or_uncheck_item.desc'), parameters: { type: Type.OBJECT, properties: { title: { type: Type.STRING, description: t('ai.fn.re_add_or_uncheck_item.p_title') }, categoryName: { type: Type.STRING, description: t('ai.fn.re_add_or_uncheck_item.p_categoryName') } }, required: ['title', 'categoryName'] } },
        { name: 'delete_completed_items_in_category', description: t('ai.fn.delete_completed_items_in_category.desc'), parameters: { type: Type.OBJECT, properties: { categoryName: { type: Type.STRING, description: t('ai.fn.delete_completed_items_in_category.p_categoryName') } }, required: ['categoryName'] } },
        { name: 'update_item', description: t('ai.fn.update_item.desc'), parameters: { type: Type.OBJECT, properties: { currentTitle: { type: Type.STRING, description: t('ai.fn.update_item.p_currentTitle') }, newTitle: { type: Type.STRING, description: t('ai.fn.update_item.p_newTitle') }, newDueDate: { type: Type.STRING, description: t('ai.fn.update_item.p_newDueDate') }, newComment: { type: Type.STRING, description: t('ai.fn.update_item.p_newComment') }, newCategoryName: { type: Type.STRING, description: t('ai.fn.update_item.p_newCategoryName') } }, required: ['currentTitle'] } },
        { name: 'delete_item', description: t('ai.fn.delete_item.desc'), parameters: { type: Type.OBJECT, properties: { title: { type: Type.STRING, description: t('ai.fn.delete_item.p_title') }, categoryName: { type: Type.STRING, description: t('ai.fn.delete_item.p_categoryName') } }, required: ['title'] } },
        { name: 'delete_multiple_items', description: t('ai.fn.delete_multiple_items.desc'), parameters: { type: Type.OBJECT, properties: { itemTitles: { type: Type.ARRAY, items: { type: Type.STRING }, description: t('ai.fn.delete_multiple_items.p_itemTitles') }, categoryName: { type: Type.STRING, description: t('ai.fn.delete_multiple_items.p_categoryName') } }, required: ['itemTitles'] } },
        { name: 'mark_item_as_completed', description: t('ai.fn.mark_item_as_completed.desc'), parameters: { type: Type.OBJECT, properties: { title: { type: Type.STRING, description: t('ai.fn.mark_item_as_completed.p_title') }, categoryName: { type: Type.STRING, description: t('ai.fn.mark_item_as_completed.p_categoryName') } }, required: ['title'] } },
        { name: 'adjust_item_quantity', description: t('ai.fn.adjust_item_quantity.desc'), parameters: { type: Type.OBJECT, properties: { title: { type: Type.STRING, description: t('ai.fn.adjust_item_quantity.p_title') }, quantityChange: { type: Type.NUMBER, description: t('ai.fn.adjust_item_quantity.p_quantityChange') } }, required: ['title', 'quantityChange'] } },
        { name: 'get_due_items', description: t('ai.fn.get_due_items.desc'), parameters: { type: Type.OBJECT, properties: { timeframeDays: { type: Type.NUMBER, description: t('ai.fn.get_due_items.p_timeframeDays') } }, required: ['timeframeDays'] } },
        { name: 'change_setting', description: t('ai.fn.change_setting.desc'), parameters: { type: Type.OBJECT, properties: { setting: { type: Type.STRING, description: t('ai.fn.change_setting.p_setting') }, value: { type: Type.STRING, description: t('ai.fn.change_setting.p_value') } }, required: ['setting', 'value'] } },
    ], [t]);

    const getSystemInstruction = useCallback((
        lang: LanguageCode,
        currentCategories: Category[],
        currentSelectedCategory: Category | undefined,
        currentFilteredItems: Item[]
    ) => {
        const langMap = { fr: 'français', en: 'English', 'pt-br': 'Brazilian Portuguese', th: 'Thai' };
        const categoryList = currentCategories.map(c => c.name).join(', ') || 'None';
        const themeList = THEMES.map(t => t.name).join(', ');
        const today = new Date().toISOString().split('T')[0];
        const currentCategoryName = currentSelectedCategory?.name || 'None';
        const currentItemsList = currentFilteredItems.map(i => `${i.title} (${i.is_completed ? 'completed' : 'pending'})`).join('; ') || 'None';

        return t('ai.system_prompt', {
            language: langMap[lang],
            category_list: categoryList,
            theme_list: themeList,
            icon_set_list: "Contour", // Kept for prompt stability, hardcoded
            current_date: today,
            current_category: currentCategoryName,
            current_items: currentItemsList
        });
    }, [t]);

    const systemInstruction = useMemo(() => {
        return getSystemInstruction(language, categories, selectedCategory, filteredItems);
    }, [language, categories, selectedCategory, filteredItems, getSystemInstruction]);

    const handleSendMessageToGemini = async (message: string, apiKey: string) => {
        const userMessage: ChatMessage = { role: 'user', text: message };
        const thinkingMessage: ChatMessage = { role: 'model', text: '', isThinking: true };
        setChatHistory(prev => [...prev, userMessage, thinkingMessage].slice(-CHAT_HISTORY_LIMIT));
        setIsAiThinking(true);

        try {
            const allProviders = [...DEFAULT_LLM_PROVIDERS, ...customProviders];
            const provider = allProviders.find(p => p.key === activeProviderKey);
            const modelName = provider?.modelName || 'gemini-2.5-flash';
            const modelConfig = modelConfigs[activeProviderKey] || {};

            const ai = new GoogleGenAI({ apiKey });
            const localApiHistory: Content[] = chatHistory.map(m => ({ role: m.role, parts: [{ text: m.text }] } as Content));
            localApiHistory.push({ role: 'user', parts: [{ text: message }] });
            
            let response = await ai.models.generateContent({
                model: modelName,
                contents: localApiHistory,
                config: { systemInstruction, tools: [{ functionDeclarations: functionSchemas }], ...modelConfig }
            });

            const functionCalls = response.functionCalls;
            const modelResponseContent = response.candidates?.[0]?.content;
            
            if (functionCalls && functionCalls.length > 0 && modelResponseContent) {
                localApiHistory.push(modelResponseContent);

                // --- ROBUSTNESS REFACTOR ---
                // Turn-specific mutable state to handle sequential function calls correctly
                let turnItems = [...items];
                let turnCategories = [...categories];
                const turnUndoActions: UndoAction[] = [];

                const callResponses: { functionResponse: FunctionResponse }[] = [];
                for (const call of functionCalls) {
                    const funcName = call.name as keyof typeof aiFunctions;
                    const args = call.args as any;
                    let result: any;

                    // Re-implement state-modifying functions to operate on turn-local state.
                    // This ensures subsequent calls in the same turn see the changes from previous calls.
                    switch (funcName) {
                        case 'create_category': {
                            const { name, icon } = args;
                            if (turnCategories.some(c => c.name.toLowerCase() === name.toLowerCase())) {
                                result = { success: false, message: t('ai.fn.error.category_exists', { name }) };
                            } else {
                                const newCategory: Category = { id: getNewId(turnCategories), name, icon_id: icon || 'home' };
                                turnCategories = [...turnCategories, newCategory];
                                result = { success: true, message: t('ai.fn.success.category_created', { name }) };
                            }
                            break;
                        }
                        case 'update_category': {
                            const { currentName, newName, newIcon } = args;
                            const categoryToUpdate = findCategoryFuzzy(currentName, turnCategories);
                            if (!categoryToUpdate) {
                                result = { success: false, message: t('ai.fn.error.category_not_found', { name: currentName }) };
                            } else {
                                turnCategories = turnCategories.map(c =>
                                    c.id === categoryToUpdate.id ? { ...c, name: newName || c.name, icon_id: newIcon || c.icon_id } : c
                                );
                                result = { success: true, message: t('ai.fn.success.category_updated', { name: currentName }) };
                            }
                            break;
                        }
                        case 'create_item': {
                            const { categoryName, title, dueDate, comment } = args;
                            const category = findCategoryFuzzy(categoryName, turnCategories);
                            if (!category) {
                                result = { success: false, message: t('ai.fn.error.category_not_found', { name: categoryName }) };
                            } else if (turnItems.some(i => i.category_id === category.id && i.title.toLowerCase() === title.toLowerCase())) {
                                result = { success: false, message: t('ai.fn.error.item_exists', { title, categoryName: category.name }) };
                            } else {
                                const newItem: Item = { id: getNewId(turnItems), title, category_id: category.id, is_completed: false, due_date: dueDate ? new Date(dueDate).getTime() : undefined, comment };
                                turnItems = [...turnItems, newItem];
                                scheduleNotification(newItem);
                                result = { success: true, message: t('ai.fn.success.item_created_single', { title, categoryName: category.name }) };
                            }
                            break;
                        }
                        case 'create_multiple_items': {
                            const { categoryName, items: itemsFromArg } = args as { categoryName: string, items: {title: string, comment?: string}[] };
                            const category = findCategoryFuzzy(categoryName, turnCategories);
                            if (!category) {
                                result = { success: false, message: t('ai.fn.error.category_not_found', { name: categoryName }) };
                            } else {
                                const existingItemTitles = new Set(turnItems.filter(i => i.category_id === category.id).map(i => i.title.toLowerCase()));
                                const itemsToAdd = itemsFromArg.filter((item: {title: string}) => !existingItemTitles.has(item.title.toLowerCase()));

                                if (itemsToAdd.length === 0) {
                                    result = { success: true, message: t('ai.fn.success.items_all_exist', { categoryName: category.name }) };
                                } else {
                                    let nextId = getNewId(turnItems);
                                    const newItems: Item[] = itemsToAdd.map((item: {title: string, comment?: string}) => ({
                                        id: nextId++,
                                        title: item.title,
                                        comment: item.comment,
                                        category_id: category.id,
                                        is_completed: false,
                                    }));
                                    turnItems = [...turnItems, ...newItems];
                                    result = { success: true, message: t('ai.fn.success.items_created_multiple', { count: itemsToAdd.length.toString(), categoryName: category.name }) };
                                }
                            }
                            break;
                        }
                         case 're_add_or_uncheck_item': {
                            const { title, categoryName } = args;
                            const category = findCategoryFuzzy(categoryName, turnCategories);
                            if (!category) {
                                result = { success: false, message: t('ai.fn.error.category_not_found', { name: categoryName }) };
                            } else {
                                const itemToReAdd = turnItems.find(i => i.category_id === category.id && i.title.toLowerCase() === title.toLowerCase() && i.is_completed);
                                if (itemToReAdd) {
                                    const originalItems = [...turnItems];
                                    turnUndoActions.push(() => setItems(originalItems));
                                    turnItems = turnItems.map(i => i.id === itemToReAdd.id ? { ...i, is_completed: false } : i);
                                    result = { success: true, message: t('ai.fn.success.item_re_added', { title: itemToReAdd.title }) };
                                } else {
                                    const newItem: Item = { id: getNewId(turnItems), title, category_id: category.id, is_completed: false };
                                    const originalItems = [...turnItems];
                                    turnUndoActions.push(() => setItems(originalItems));
                                    turnItems = [...turnItems, newItem];
                                    scheduleNotification(newItem);
                                    result = { success: true, message: t('ai.fn.success.item_created_single', { title, categoryName: category.name }) };
                                }
                            }
                            break;
                        }
                        case 'delete_completed_items_in_category': {
                            const { categoryName } = args;
                            const category = findCategoryFuzzy(categoryName, turnCategories);
                            if (!category) {
                                result = { success: false, message: t('ai.fn.error.category_not_found', { name: categoryName }) };
                            } else {
                                const completedItemIds = turnItems.filter(i => i.category_id === category.id && i.is_completed).map(i => i.id);
                                if (completedItemIds.length === 0) {
                                    result = { success: true, message: t('ai.fn.success.no_completed_items', { categoryName: category.name }) };
                                } else {
                                    const originalItems = [...turnItems];
                                    turnUndoActions.push(() => setItems(originalItems));
                                    turnItems = turnItems.filter(i => !completedItemIds.includes(i.id));
                                    result = { success: true, message: t('ai.fn.success.completed_items_deleted', { count: completedItemIds.length.toString(), categoryName: category.name }) };
                                }
                            }
                            break;
                        }
                        case 'update_item': {
                            const { currentTitle, newTitle, newDueDate, newComment, newCategoryName } = args;
                            const itemToUpdate = turnItems.find(i => i.title.toLowerCase().includes(currentTitle.toLowerCase()));
                            if (!itemToUpdate) {
                                result = { success: false, message: t('ai.fn.error.item_not_found', { title: currentTitle }) };
                            } else {
                                const originalItems = [...turnItems];
                                turnUndoActions.push(() => setItems(originalItems));
                                turnItems = turnItems.map(i => {
                                    if (i.id === itemToUpdate.id) {
                                        let newCatId = i.category_id;
                                        if (newCategoryName) {
                                            const targetCategory = findCategoryFuzzy(newCategoryName, turnCategories);
                                            if (targetCategory) newCatId = targetCategory.id;
                                        }
                                        const updatedItem = {
                                            ...i,
                                            title: newTitle || i.title,
                                            due_date: newDueDate ? new Date(newDueDate).getTime() : i.due_date,
                                            comment: newComment !== undefined ? newComment : i.comment,
                                            category_id: newCatId
                                        };
                                        scheduleNotification(updatedItem);
                                        return updatedItem;
                                    }
                                    return i;
                                });
                                result = { success: true, message: t('ai.fn.success.item_updated', { title: currentTitle }) };
                            }
                            break;
                        }
                        case 'mark_item_as_completed': {
                            const { title, categoryName } = args;
                            let itemToComplete: Item | undefined;
                            if (categoryName) {
                                const category = findCategoryFuzzy(categoryName, turnCategories);
                                if(category) itemToComplete = turnItems.find(i => i.category_id === category.id && i.title.toLowerCase() === title.toLowerCase());
                            } else {
                                itemToComplete = turnItems.find(i => i.title.toLowerCase() === title.toLowerCase());
                            }
                            if(!itemToComplete) {
                                result = { success: false, message: t('ai.fn.error.item_not_found', { title }) };
                            } else if(itemToComplete.is_completed) {
                                result = { success: false, message: t('ai.fn.error.item_already_completed', { title }) };
                            } else {
                                const originalItems = [...turnItems];
                                turnUndoActions.push(() => setItems(originalItems));
                                turnItems = turnItems.map(i => i.id === itemToComplete!.id ? { ...i, is_completed: true } : i);
                                result = { success: true, message: t('ai.fn.success.item_completed', { title }) };
                            }
                            break;
                        }
                        case 'adjust_item_quantity': {
                            const { title, quantityChange } = args;
                            const itemToAdjust = turnItems.find(i => i.title.toLowerCase().includes(title.toLowerCase()));
                            if (!itemToAdjust) {
                                result = { success: false, message: t('ai.fn.error.item_not_found', { title }) };
                            } else {
                                const regex = /(\d+)/;
                                const match = itemToAdjust.title.match(regex);
                                if (!match) {
                                    result = { success: false, message: t('ai.fn.error.no_quantity', { title }) };
                                } else {
                                    const originalItems = [...turnItems];
                                    const currentQuantity = parseInt(match[1], 10);
                                    const newQuantity = currentQuantity + quantityChange;

                                    if (newQuantity > 0) {
                                        const newTitle = itemToAdjust.title.replace(regex, newQuantity.toString());
                                        turnUndoActions.push(() => setItems(originalItems));
                                        turnItems = turnItems.map(i => i.id === itemToAdjust.id ? {...i, title: newTitle} : i);
                                        result = { success: true, message: t('ai.fn.success.quantity_adjusted', { title: itemToAdjust.title, newTitle }) };
                                    } else {
                                        turnUndoActions.push(() => setItems(originalItems));
                                        turnItems = turnItems.map(i => i.id === itemToAdjust.id ? { ...i, is_completed: true } : i);
                                        result = { success: true, message: t('ai.fn.success.quantity_zero', { title: itemToAdjust.title }) };
                                    }
                                }
                            }
                            break;
                        }
                        default:
                            // For functions that don't modify state or use modals, call the original
                            const func = aiFunctions[funcName];
                            if (func) {
                                result = await func(args);
                            } else {
                                result = { success: false, error: `Function ${funcName} not found.` };
                            }
                    }
                    callResponses.push({ functionResponse: { name: funcName, response: result } });
                }

                // Commit the turn's state changes
                setCategories(turnCategories);
                setItems(turnItems);
                
                // If any undo actions were created, set the last one.
                if (turnUndoActions.length > 0) {
                    setLastAction(() => () => {
                        turnUndoActions.reverse().forEach(undo => undo());
                    });
                }
                // --- END REFACTOR ---

                localApiHistory.push({ role: 'function', parts: callResponses });

                // Recalculate system instruction with the new state for the final response
                const finalSystemInstruction = getSystemInstruction(
                    language,
                    turnCategories,
                    turnCategories.find(c => c.id === selectedCategoryId),
                    turnItems.filter(i => i.category_id === selectedCategoryId)
                );
                
                response = await ai.models.generateContent({
                    model: modelName,
                    contents: localApiHistory,
                    config: { systemInstruction: finalSystemInstruction, tools: [{ functionDeclarations: functionSchemas }], ...modelConfig }
                });
            }
            
            const finalText = response.text;
            const finalModelMessage: ChatMessage = { role: 'model', text: finalText };
            setChatHistory(prev => [...prev.slice(0, -1), finalModelMessage].slice(-CHAT_HISTORY_LIMIT));
            speak(finalText);

        } catch (error: any) {
            console.error("AI Error:", error.response ? JSON.stringify(error.response) : error);
            const errorMessageText = (error.message && error.message.includes('RESOURCE_EXHAUSTED'))
                ? t('ai.error_quota')
                : t('ai.error');
            const errorMessage: ChatMessage = { role: 'model', text: errorMessageText };
            setChatHistory(prev => [...prev.slice(0, -1), errorMessage].slice(-CHAT_HISTORY_LIMIT));
        } finally {
            setIsAiThinking(false);
        }
    };
    
    const handleSendMessageToCustomLLM = async (message: string, provider: LLMProvider, apiKey: string) => {
        const userMessage: ChatMessage = { role: 'user', text: message };
        const thinkingMessage: ChatMessage = { role: 'model', text: '', isThinking: true };
        setChatHistory(prev => [...prev, userMessage, thinkingMessage].slice(-CHAT_HISTORY_LIMIT));
        setIsAiThinking(true);
        
        try {
            if (!provider.baseURL) {
                throw new Error("Base URL is not configured for this custom provider.");
            }

            const modelConfig = modelConfigs[provider.key] || {};
            
            const headers: Record<string, string> = { 'Content-Type': 'application/json' };
            if (provider.headersTemplate) {
                const parsedHeaders = JSON.parse(provider.headersTemplate.replace('{apiKey}', apiKey));
                Object.assign(headers, parsedHeaders);
            }

            const body = {
                model: provider.modelName,
                messages: [...chatHistory, userMessage].map(m => ({ role: m.role, content: m.text })),
                temperature: modelConfig.temperature,
                top_p: modelConfig.topP,
                max_tokens: modelConfig.maxOutputTokens
            };

            const response = await fetch(provider.baseURL, {
                method: 'POST',
                headers: headers,
                body: JSON.stringify(body),
            });

            if (!response.ok) {
                const errorData = await response.text();
                throw new Error(`API Error: ${response.status} ${response.statusText} - ${errorData}`);
            }

            const responseData = await response.json();
            const responseText = getValueFromPath(responseData, provider.responsePath || '');
            
            if (typeof responseText !== 'string') {
                 throw new Error("Could not find a valid text response from the API. Check the 'Response Text Path' in settings.");
            }
            
            const finalModelMessage: ChatMessage = { role: 'model', text: responseText };
            setChatHistory(prev => [...prev.slice(0, -1), finalModelMessage].slice(-CHAT_HISTORY_LIMIT));
            speak(responseText);

        } catch (error: any) {
            console.error("Custom AI Error:", error);
            const errorMessage: ChatMessage = { role: 'model', text: t('ai.error_custom_provider_call_failed') };
            setChatHistory(prev => [...prev.slice(0, -1), errorMessage].slice(-CHAT_HISTORY_LIMIT));
        } finally {
            setIsAiThinking(false);
        }
    };

    const handleSendMessageToAI = async (message: string) => {
        const currentApiKey = apiKeys[activeProviderKey];
        const userMessage: ChatMessage = { role: 'user', text: message };
        const allProviders = [...DEFAULT_LLM_PROVIDERS, ...customProviders];
        const provider = allProviders.find(p => p.key === activeProviderKey);

        if (!currentApiKey) {
            const errorMessage: ChatMessage = { role: 'model', text: t('ai.error_no_key') };
            setChatHistory(prev => [...prev, userMessage, errorMessage].slice(-CHAT_HISTORY_LIMIT));
            return;
        }
        
        if (!provider) {
             const errorMessage: ChatMessage = { role: 'model', text: t('ai.error') };
             setChatHistory(prev => [...prev, userMessage, errorMessage].slice(-CHAT_HISTORY_LIMIT));
             return;
        }

        if (provider.isCustom) {
            await handleSendMessageToCustomLLM(message, provider, currentApiKey);
        } else if (activeProviderKey === 'google-gemini') {
            await handleSendMessageToGemini(message, currentApiKey);
        } else {
            const errorMessageText = t('ai.error_provider_not_implemented', { providerName: provider?.name || activeProviderKey });
            const errorMessage: ChatMessage = { role: 'model', text: errorMessageText };
            setChatHistory(prev => [...prev, userMessage, errorMessage].slice(-CHAT_HISTORY_LIMIT));
        }
    };
    
    const handleOpenCategoryModal = (category: Category | null) => {
        setCategoryToEdit(category);
        setActiveModal('category');
    };

    const handleSaveCategory = (data: { id?: number; name: string; icon_id: string }) => {
        if (data.id) { // Update existing category
            const oldCategories = [...categories];
            setCategories(current => current.map(c => c.id === data.id ? { ...c, ...data } : c));
            setLastAction(() => () => setCategories(oldCategories));
        } else { // Add new category
            const oldCategories = [...categories];
            const newCategory: Category = { id: getNewId(categories), name: data.name, icon_id: data.icon_id };
            setCategories([...categories, newCategory]);
            setLastAction(() => () => setCategories(oldCategories));
        }
    };

    const handleDeleteCategoryRequest = (category: Category) => {
        const itemCount = items.filter(item => item.category_id === category.id).length;
        const message = t('modal.delete.category_confirm_message', { categoryName: category.name, itemCount: itemCount.toString() });
        setDeleteAction({ type: 'category', ids: [category.id], message });
        setActiveModal('confirmDelete');
    };
    
    const handleItemModalOpen = (item?: Item | null) => {
        setItemToEdit(item || null);
        setActiveModal('item');
    };
    
    const handleSaveItem = (itemData: Omit<Item, 'id' | 'category_id'> & { id?: number }) => {
        if (itemData.id) {
            const oldItems = [...items];
            const updatedItems = items.map(i => i.id === itemData.id ? { ...i, ...itemData } : i);
            setItems(updatedItems);
            setLastAction(() => () => setItems(oldItems));
            const updatedItem = updatedItems.find(i => i.id === itemData.id);
            if (updatedItem) scheduleNotification(updatedItem);
        } else {
            if (selectedCategoryId === null) return;
            const oldItems = [...items];
            const newItem: Item = { ...itemData, id: getNewId(items), category_id: selectedCategoryId };
            setItems([...items, newItem]);
            setLastAction(() => () => setItems(oldItems));
            scheduleNotification(newItem);
        }
    };
    
    const handleDeleteItemRequest = (itemId: number) => {
        const item = items.find(i => i.id === itemId);
        if(!item) return;
        const message = t('modal.delete.item_confirm_message', { itemName: item.title });
        setDeleteAction({ type: 'item', ids: [itemId], message });
        setActiveModal('confirmDelete');
    };
    
    const handleToggleItem = (itemId: number) => {
        const oldItems = [...items];
        const newItems = items.map(i => i.id === itemId ? { ...i, is_completed: !i.is_completed } : i);
        setItems(newItems);
        setLastAction(() => () => setItems(oldItems));
        const toggledItem = newItems.find(i => i.id === itemId);
        if(toggledItem) {
            if (toggledItem.is_completed && notificationTimeouts.current.has(toggledItem.id)) {
                clearTimeout(notificationTimeouts.current.get(toggledItem.id));
                notificationTimeouts.current.delete(toggledItem.id);
            } else {
                scheduleNotification(toggledItem);
            }
        }
    };

    const handleReorderItems = (draggedItemId: number, targetItemId: number) => {
        setItems(currentItems => {
            const itemsInCategory = currentItems.filter(item => item.category_id === selectedCategoryId);
            const otherItems = currentItems.filter(item => item.category_id !== selectedCategoryId);
            const draggedIndex = itemsInCategory.findIndex(i => i.id === draggedItemId);
            const targetIndex = itemsInCategory.findIndex(i => i.id === targetItemId);
            if (draggedIndex === -1 || targetIndex === -1) return currentItems;
            const reordered = [...itemsInCategory];
            const [removed] = reordered.splice(draggedIndex, 1);
            reordered.splice(targetIndex, 0, removed);
            return [...otherItems, ...reordered];
        });
    };
    
    const handleSortItems = (categoryId: number) => {
        setItems(currentItems => {
            const itemsToSort = currentItems.filter(i => i.category_id === categoryId);
            const otherItems = currentItems.filter(i => i.category_id !== categoryId);
            const sortedItems = itemsToSort.sort((a,b) => a.is_completed === b.is_completed ? 0 : a.is_completed ? 1 : -1);
            return [...otherItems, ...sortedItems];
        });
    };

    const handleConfirmDelete = () => {
        if (!deleteAction) return;
        
        const { type, ids } = deleteAction;
    
        if (type === 'category') {
            const categoryId = ids[0];
            const oldCategories = [...categories];
            const oldItems = [...items];
            setCategories(current => current.filter(c => c.id !== categoryId));
            setItems(current => current.filter(i => i.category_id !== categoryId));
            setLastAction(() => () => { setCategories(oldCategories); setItems(oldItems); });
            if (selectedCategoryId === categoryId) {
                setSelectedCategoryId(categories.find(c => c.id !== categoryId)?.id ?? null);
            }
        } else if (type === 'item' || type === 'multiple_items') {
            const oldItems = [...items];
            setItems(current => current.filter(i => !ids.includes(i.id)));
            setLastAction(() => () => setItems(oldItems));
            ids.forEach(id => {
                if(notificationTimeouts.current.has(id)) {
                    clearTimeout(notificationTimeouts.current.get(id));
                    notificationTimeouts.current.delete(id);
                }
            });
        }
    
        setActiveModal('none');
        setDeleteAction(null);
    };

    if (showApiKeyModal) {
        return <ApiKeySetupModal isVisible={showApiKeyModal} onSave={handleInitialApiKeySave} />;
    }

    return (
        <ThemeContext.Provider value={themeContextValue}>
            <div style={theme.colors as React.CSSProperties} className="h-screen w-screen bg-[var(--color-background)] text-[var(--color-on-background)] flex flex-col font-sans overflow-hidden">
                <header className="flex-shrink-0 bg-[var(--color-surface)] flex justify-between items-center px-4 py-2 relative z-20">
                     <div className="flex items-center gap-3">
                        <OrgaMindLogo className="w-7 h-7 text-[var(--color-primary)]" />
                        <h1 className="text-lg font-bold text-[var(--color-on-surface)] flex items-baseline gap-2">
                            <span>
                                <span style={{ color: 'var(--color-primary)' }}>Orga</span>
                                <span style={{ color: 'var(--color-secondary)' }}>Mind</span>
                            </span>
                            <span className="text-[11px] font-normal text-[var(--color-on-surface)]/70">by Adrien</span>
                         </h1>
                     </div>
                     <div className="flex items-center gap-1">
                        <button onClick={handleUndo} disabled={!lastAction} className="p-2 rounded-full hover:bg-white/10 disabled:opacity-30 disabled:cursor-not-allowed" title={t('header.undo')}><Icon iconKey="undo" className="w-6 h-6" /></button>
                         <div className="relative">
                            <button onClick={() => setIsLangMenuOpen(o => !o)} className="p-2 rounded-full hover:bg-white/10" title={t('header.language')}><LanguageFlagIcon lang={language} className="w-6 h-6 rounded-full" /></button>
                            {isLangMenuOpen && <div onMouseLeave={() => setIsLangMenuOpen(false)} className="absolute top-full right-0 mt-2 w-48 bg-[var(--color-surface)] rounded-lg shadow-xl p-2"> {languages.map(lang => <button key={lang.code} onClick={() => {setLanguage(lang.code); setIsLangMenuOpen(false);}} className="w-full text-left text-xs px-3 py-2 rounded-md hover:bg-[var(--color-primary)]/20 flex items-center gap-2"> <LanguageFlagIcon lang={lang.code} className="w-5 h-5 rounded-full" /> {lang.name} </button>)} </div>}
                        </div>
                        <button onClick={() => setActiveModal('settings')} className="p-2 rounded-full hover:bg-white/10" aria-label={t('modal.settings.title')}><Icon iconKey="settings" className="w-6 h-6" /></button>
                     </div>
                </header>
                <div className="flex-grow flex flex-row min-h-0">
                    <CategoryPane 
                        categories={categories} 
                        selectedCategoryId={selectedCategoryId} 
                        onSelectCategory={setSelectedCategoryId} 
                        onAddCategory={() => handleOpenCategoryModal(null)} 
                        onDeleteCategory={handleDeleteCategoryRequest}
                        onEditCategory={(category) => handleOpenCategoryModal(category)}
                    />
                    <ItemPane 
                        selectedCategory={selectedCategory}
                        items={filteredItems} 
                        selectedItemId={selectedItemId}
                        onSelectItem={setSelectedItemId}
                        onAddItem={() => handleItemModalOpen()} 
                        onUpdateItem={handleItemModalOpen} 
                        onDeleteItem={handleDeleteItemRequest} 
                        onToggleItem={handleToggleItem} 
                        onReorderItems={handleReorderItems} 
                        onSortItems={handleSortItems}
                    />
                </div>
                <ChatAssistantPane 
                    messages={chatHistory} 
                    onSendMessage={handleSendMessageToAI} 
                    isThinking={isAiThinking || !apiKeys[activeProviderKey]} 
                    autoSendVoice={autoSendVoice} 
                    onAutoSendVoiceChange={setAutoSendVoice}
                    isSpeechEnabled={isSpeechEnabled}
                    onIsSpeechEnabledChange={handleIsSpeechEnabledChange}
                />

                <SettingsModal 
                    isOpen={activeModal === 'settings'} 
                    onClose={() => setActiveModal('none')} 
                    autoSendVoice={autoSendVoice} 
                    onAutoSendVoiceChange={setAutoSendVoice}
                    isSpeechEnabled={isSpeechEnabled}
                    onIsSpeechEnabledChange={handleIsSpeechEnabledChange}
                    voices={voices}
                    selectedVoice={selectedVoice}
                    onSelectVoice={setSelectedVoice}
                    activeProviderKey={activeProviderKey}
                    onActiveProviderKeyChange={setActiveProviderKey}
                    apiKeys={apiKeys}
                    onApiKeysChange={setApiKeys}
                    customProviders={customProviders}
                    onOpenAiSettings={() => setIsAiSettingsModalOpen(true)}
                />
                 <AiProviderSettingsModal
                    isOpen={isAiSettingsModalOpen}
                    onClose={() => setIsAiSettingsModalOpen(false)}
                    activeProviderKey={activeProviderKey}
                    onActiveProviderKeyChange={setActiveProviderKey}
                    apiKeys={apiKeys}
                    onApiKeysChange={setApiKeys}
                    customProviders={customProviders}
                    onCustomProvidersChange={setCustomProviders}
                    modelConfigs={modelConfigs}
                    onModelConfigsChange={setModelConfigs}
                />
                <CategoryEditModal 
                    isOpen={activeModal === 'category'} 
                    onClose={() => setActiveModal('none')} 
                    onSave={handleSaveCategory} 
                    categoryToEdit={categoryToEdit} 
                />
                <ItemModal isOpen={activeModal === 'item'} onClose={() => setActiveModal('none')} onSave={handleSaveItem} itemToEdit={itemToEdit} />
                {deleteAction && <ConfirmDeleteModal isOpen={activeModal === 'confirmDelete'} onClose={() => setActiveModal('none')} onConfirm={handleConfirmDelete} title={t('modal.delete.title')} message={deleteAction.message} />}
            </div>
        </ThemeContext.Provider>
    );
};

export default App;