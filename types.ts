

export type ApiKeys = Record<string, string>;

export interface ModelConfig {
    temperature?: number;
    topP?: number;
    topK?: number;
    maxOutputTokens?: number;
}

export type ModelConfigs = Record<string, ModelConfig>;

export interface LLMProvider {
    key: string;
    name: string;
    modelName: string; 
    isCustom?: boolean;
    baseURL?: string;
    headersTemplate?: string;
    responsePath?: string;
}

export interface Category {
  id: number;
  name:string;
  icon_id: string; 
}

export interface Item {
  id: number;
  title: string;
  is_completed: boolean;
  due_date?: number; 
  comment?: string;
  category_id: number;
}

export interface ColorTheme {
    name: string;
    key: string;
    group: 'dark' | 'bicolore' | 'light';
    colors: {
        '--color-primary': string;
        '--color-secondary': string;
        '--color-background': string;
        '--color-surface': string;
        '--color-on-primary': string;
        '--color-on-secondary': string;
        '--color-on-background': string;
        '--color-on-surface': string;
        '--color-border': string;
    };
}

export interface ChatMessage {
    role: 'user' | 'model';
    text: string;
    isThinking?: boolean;
}

export type LanguageCode = 'fr' | 'en' | 'pt-br' | 'th';

export type SettingName = 'theme' | 'autoSendVoice' | 'voice';