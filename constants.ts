


import React from 'react';
import { Category, Item, ColorTheme, LLMProvider } from './types';

export const DEFAULT_LLM_PROVIDERS: LLMProvider[] = [
    { key: 'google-gemini', name: 'Google Gemini', modelName: 'gemini-2.5-flash', isCustom: false },
    { key: 'openai', name: 'OpenAI', modelName: 'gpt-4o', isCustom: false },
    { key: 'anthropic', name: 'Anthropic', modelName: 'claude-3-opus-20240229', isCustom: false },
];

export const THEMES: ColorTheme[] = [
    // Sombre
    { 
        name: 'Cyberpunk', key: 'cyberpunk', group: 'dark',
        colors: { 
            '--color-primary': '#f000b8', '--color-secondary': '#00f0f0', 
            '--color-background': '#0a0a1e', '--color-surface': '#1a1a38',
            '--color-on-primary': '#ffffff', '--color-on-secondary': '#000000',
            '--color-on-background': '#e0e0ff', '--color-on-surface': '#c0c0e0',
            '--color-border': '#3a3a58'
        }
    },
    {
        name: 'Obsidienne', key: 'obsidian', group: 'dark',
        colors: {
            '--color-primary': '#ff4800', '--color-secondary': '#ff8c00',
            '--color-background': '#121212', '--color-surface': '#1e1e1e',
            '--color-on-primary': '#ffffff', '--color-on-secondary': '#000000',
            '--color-on-background': '#e0e0e0', '--color-on-surface': '#c7c7c7',
            '--color-border': '#333333'
        }
    },
    { 
        name: 'Galaxie', key: 'galaxy', group: 'dark',
        colors: { 
            '--color-primary': '#9b59b6', '--color-secondary': '#3498db', 
            '--color-background': '#2c003e', '--color-surface': '#4a006b',
            '--color-on-primary': '#ffffff', '--color-on-secondary': '#ffffff',
            '--color-on-background': '#f3e5f5', '--color-on-surface': '#e1bee7',
            '--color-border': '#6a008b'
        }
    },
    {
        name: 'Forêt Profonde', key: 'deepforest', group: 'dark',
        colors: {
            '--color-primary': '#22c55e', '--color-secondary': '#f97316',
            '--color-background': '#04100c', '--color-surface': '#061a12',
            '--color-on-primary': '#000000', '--color-on-secondary': '#ffffff',
            '--color-on-background': '#f8fafc',
            '--color-on-surface': '#f1f5f9',
            '--color-border': '#052e16'
        }
    },
    {
        name: 'Nuit Étoilée', key: 'starnight', group: 'dark',
        colors: {
            '--color-primary': '#38bdf8', '--color-secondary': '#eab308',
            '--color-background': '#020617', '--color-surface': '#0f172a',
            '--color-on-primary': '#000000', '--color-on-secondary': '#000000',
            '--color-on-background': '#e2e8f0', '--color-on-surface': '#cbd5e1',
            '--color-border': '#1e293b'
        }
    },
    // Bicolore - Reworked for high contrast
    {
        name: 'Océan & Sable', key: 'ocean_sand', group: 'bicolore',
        colors: {
            '--color-primary': '#3182ce', '--color-secondary': '#ed8936',
            '--color-background': '#edf2f7',
            '--color-surface': '#2d3748',
            '--color-on-primary': '#ffffff', '--color-on-secondary': '#ffffff',
            '--color-on-background': '#1a202c',
            '--color-on-surface': '#f7fafc',
            '--color-border': '#4a5568'
        }
    },
    {
        name: 'Forêt & Ciel', key: 'forest_sky', group: 'bicolore',
        colors: {
            '--color-primary': '#38a169', '--color-secondary': '#ed64a6',
            '--color-background': '#f0fff4',
            '--color-surface': '#1c4532',
            '--color-on-primary': '#ffffff', '--color-on-secondary': '#ffffff',
            '--color-on-background': '#1a202c',
            '--color-on-surface': '#e6fffa',
            '--color-border': '#2f855a'
        }
    },
    {
        name: 'Pierre & Mousse', key: 'stone_moss', group: 'bicolore',
        colors: {
            '--color-primary': '#d69e2e', '--color-secondary': '#319795',
            '--color-background': '#fffff0',
            '--color-surface': '#1a365d',
            '--color-on-primary': '#ffffff', '--color-on-secondary': '#ffffff',
            '--color-on-background': '#1a202c',
            '--color-on-surface': '#fefcbf',
            '--color-border': '#2c5282'
        }
    },
    {
        name: 'Crépuscule & Aurore', key: 'dusk_dawn', group: 'bicolore',
        colors: {
            '--color-primary': '#805ad5', '--color-secondary': '#f6e05e',
            '--color-background': '#faf5ff',
            '--color-surface': '#44337a',
            '--color-on-primary': '#ffffff', '--color-on-secondary': '#000000',
            '--color-on-background': '#2d3748',
            '--color-on-surface': '#e9d8fd',
            '--color-border': '#6b46c1'
        }
    },
    {
        name: 'Terre & Vigne', key: 'earth_vine', group: 'bicolore',
        colors: {
            '--color-primary': '#c05621', '--color-secondary': '#556b2f',
            '--color-background': '#fdfaf6',
            '--color-surface': '#422c22',
            '--color-on-primary': '#ffffff', '--color-on-secondary': '#ffffff',
            '--color-on-background': '#2d3748',
            '--color-on-surface': '#f5e5d8',
            '--color-border': '#7b341e'
        }
    },
    // Clair
    { 
        name: 'Papier Frais', key: 'freshpaper', group: 'light',
        colors: { 
            '--color-primary': '#2563eb', '--color-secondary': '#dc2626', 
            '--color-background': '#f8fafc', '--color-surface': '#ffffff',
            '--color-on-primary': '#ffffff', '--color-on-secondary': '#ffffff',
            '--color-on-background': '#020617', '--color-on-surface': '#1e293b',
            '--color-border': '#e2e8f0'
        }
    },
    {
        name: 'Pétale de Rose', key: 'rosepetal', group: 'light',
        colors: {
            '--color-primary': '#db2777', '--color-secondary': '#5eead4',
            '--color-background': '#fdf2f8', '--color-surface': '#ffffff',
            '--color-on-primary': '#ffffff', '--color-on-secondary': '#000000',
            '--color-on-background': '#500724', '--color-on-surface': '#831843',
            '--color-border': '#fbcfe8'
        }
    },
    {
        name: 'Menthe Glacée', key: 'icymint', group: 'light',
        colors: {
            '--color-primary': '#10b981', '--color-secondary': '#6366f1',
            '--color-background': '#f0fdfa', '--color-surface': '#ffffff',
            '--color-on-primary': '#ffffff', '--color-on-secondary': '#ffffff',
            '--color-on-background': '#042f2e', '--color-on-surface': '#115e59',
            '--color-border': '#ccfbf1'
        }
    },
    {
        name: 'Sable Doré', key: 'goldsand', group: 'light',
        colors: {
            '--color-primary': '#eab308', '--color-secondary': '#3b82f6',
            '--color-background': '#fefce8', '--color-surface': '#fef9c3',
            '--color-on-primary': '#000000', '--color-on-secondary': '#ffffff',
            '--color-on-background': '#422006', '--color-on-surface': '#713f12',
            '--color-border': '#fde68a'
        }
    },
    {
        name: 'Ciel de Jour', key: 'daysky', group: 'light',
        colors: {
            '--color-primary': '#0ea5e9', '--color-secondary': '#f97316',
            '--color-background': '#f0f9ff', '--color-surface': '#e0f2fe',
            '--color-on-primary': '#ffffff', '--color-on-secondary': '#ffffff',
            '--color-on-background': '#082f49', '--color-on-surface': '#0c4a6e',
            '--color-border': '#bae6fd'
        }
    },
];

export const CATEGORIES: Category[] = [
  { id: 1, name: 'Achats (courses)', icon_id: 'shopping-cart' },
  { id: 2, name: 'To Do', icon_id: 'check' },
  { id: 3, name: 'Films et Séries', icon_id: 'film' },
  { id: 4, name: 'Musique', icon_id: 'music' },
  { id: 5, name: 'Mémo', icon_id: 'edit'},
  { id: 6, name: 'Catégorie avec un nom très long pour tester le scroll', icon_id: 'activity' },
];

export const ITEMS: Item[] = [
  // Achats (courses) - Cat ID 1
  { id: 1, category_id: 1, title: 'Légumes de saison', is_completed: false },
  { id: 2, category_id: 1, title: 'Poulet fermier', is_completed: false },
  { id: 3, category_id: 1, title: 'Papier toilette', is_completed: true },

  // To Do - Cat ID 2
  { id: 4, category_id: 2, title: 'Répondre aux emails importants', is_completed: false, due_date: 1722543600000 },
  { id: 5, category_id: 2, title: 'Planifier la semaine prochaine', is_completed: false },
  { id: 6, category_id: 2, title: 'Faire la lessive', is_completed: false },

  // Films et Séries - Cat ID 3
  { id: 7, category_id: 3, title: 'Regarder le dernier épisode de "House of the Dragon"', is_completed: false },
  { id: 8, category_id: 3, title: 'Choisir un film pour ce week-end', is_completed: false },
  { id: 9, category_id: 3, title: 'Finir la saison 1 de "Severance"', is_completed: true },

  // Musique - Cat ID 4
  { id: 10, category_id: 4, title: 'Écouter le nouvel album de Justice', is_completed: false },
  { id: 11, category_id: 4, title: 'Créer une playlist "Focus at Work"', is_completed: false },
  { id: 12, category_id: 4, title: 'Acheter des billets pour le festival', is_completed: false, comment: 'Vérifier la date limite !' },
  
  // Mémo - Cat ID 5
  { id: 13, category_id: 5, title: 'Idée cadeau anniversaire Marie', is_completed: false, comment: 'Un livre de cuisine ou un bon pour un massage.' },
  { id: 14, category_id: 5, title: 'Numéro de dossier assurance', is_completed: false, comment: 'AZERTY12345' },
  { id: 15, category_id: 5, title: 'Noter les points clés de la réunion', is_completed: false },
  
  // Catégorie avec un nom très long pour tester le scroll - Cat ID 6
  { id: 16, category_id: 6, title: 'Premier élément de test de la longue catégorie', is_completed: false },
  { id: 17, category_id: 6, title: 'Deuxième élément pour voir comment le texte se comporte', is_completed: false },
  { id: 18, category_id: 6, title: 'Troisième et dernier élément de cette liste de test', is_completed: false },
];

export const ICONS: Record<string, {name: string, paths: React.ReactNode}> = {
  'briefcase': { name: 'Mallette', paths: React.createElement(React.Fragment, null, React.createElement('rect', {x:"2", y:"7", width:"20", height:"14", rx:"2", ry:"2"}), React.createElement('path', {d:"M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"})) },
  'user': { name: 'Utilisateur', paths: React.createElement(React.Fragment, null, React.createElement('path', {d:"M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"}), React.createElement('circle', {cx:"12", cy:"7", r:"4"})) },
  'shopping-cart': { name: 'Caddie', paths: React.createElement(React.Fragment, null, React.createElement('circle', {cx:"9", cy:"21", r:"1"}), React.createElement('circle', {cx:"20", cy:"21", r:"1"}), React.createElement('path', {d:"M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"})) },
  'lightbulb': { name: 'Ampoule', paths: React.createElement(React.Fragment, null, React.createElement('path', {d:"M9 18h6"}), React.createElement('path', {d:"M10 22h4"}), React.createElement('path', {d:"M15.09 14c.18-.98.65-1.74 1.41-2.5A4.65 4.65 0 0 0 18 8 6 6 0 0 0 6 8c0 1 .23 2.03.69 2.88.76.76 1.23 1.52 1.41 2.5"})) },
  'activity': { name: 'Activité', paths: React.createElement('polyline', {points:"22 12 18 12 15 21 9 3 6 12 2 12"}) },
  'book-open': { name: 'Livre', paths: React.createElement(React.Fragment, null, React.createElement('path', {d:"M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"}), React.createElement('path', {d:"M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"})) },
  'home': { name: 'Maison', paths: React.createElement(React.Fragment, null, React.createElement('path', {d:"M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"}), React.createElement('polyline', {points:"9 22 9 12 15 12 15 22"})) },
  'heart': { name: 'Coeur', paths: React.createElement('path', {d:"M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"}) },
  'sun': { name: 'Soleil', paths: React.createElement(React.Fragment, null, React.createElement('circle', {cx:"12", cy:"12", r:"5"}), React.createElement('line', {x1:"12", y1:"1", x2:"12", y2:"3"}), React.createElement('line', {x1:"12", y1:"21", x2:"12", y2:"23"}), React.createElement('line', {x1:"4.22", y1:"4.22", x2:"5.64", y2:"5.64"}), React.createElement('line', {x1:"18.36", y1:"18.36", x2:"19.78", y2:"19.78"}), React.createElement('line', {x1:"1", y1:"12", x2:"3", y2:"12"}), React.createElement('line', {x1:"21", y1:"12", x2:"23", y2:"12"}), React.createElement('line', {x1:"4.22", y1:"19.78", x2:"5.64", y2:"18.36"}), React.createElement('line', {x1:"18.36", y1:"5.64", x2:"19.78", y2:"4.22"})) },
  'moon': { name: 'Lune', paths: React.createElement('path', {d:"M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"}) },
  'film': { name: 'Film', paths: React.createElement(React.Fragment, null, React.createElement('rect', {x:"2", y:"2", width:"20", height:"20", rx:"2.18", ry:"2.18"}), React.createElement('line', {x1:"7", y1:"2", x2:"7", y2:"22"}), React.createElement('line', {x1:"17", y1:"2", x2:"17", y2:"22"}), React.createElement('line', {x1:"2", y1:"12", x2:"22", y2:"12"}), React.createElement('line', {x1:"2", y1:"7", x2:"7", y2:"7"}), React.createElement('line', {x1:"2", y1:"17", x2:"7", y2:"17"}), React.createElement('line', {x1:"17", y1:"17", x2:"22", y2:"17"}), React.createElement('line', {x1:"17", y1:"7", x2:"22", y2:"7"})) },
  'music': { name: 'Musique', paths: React.createElement(React.Fragment, null, React.createElement('path', {d:"M9 18V5l12-2v13"}), React.createElement('circle', {cx:"6", cy:"18", r:"3"}), React.createElement('circle', {cx:"18", cy:"16", r:"3"})) },
  'plus': { name: 'Plus', paths: React.createElement(React.Fragment, null, React.createElement('line', {x1:"12", y1:"5", x2:"12", y2:"19"}), React.createElement('line', {x1:"5", y1:"12", x2:"19", y2:"12"})) },
  'trash': { name: 'Corbeille', paths: React.createElement(React.Fragment, null, React.createElement('polyline', {points:"3 6 5 6 21 6"}), React.createElement('path', {d:"M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"}), React.createElement('line', {x1:"10", y1:"11", x2:"10", y2:"17"}), React.createElement('line', {x1:"14", y1:"11", x2:"14", y2:"17"})) },
  'check': { name: 'Coche', paths: React.createElement('polyline', {points:"20 6 9 17 4 12"}) },
  'search': { name: 'Recherche', paths: React.createElement(React.Fragment, null, React.createElement('circle', {cx:"11", cy:"11", r:"8"}), React.createElement('line', {x1:"21", y1:"21", x2:"16.65", y2:"16.65"})) },
  'send': { name: 'Envoyer', paths: React.createElement(React.Fragment, null, React.createElement('line', {x1:"22", y1:"2", x2:"11", y2:"13"}), React.createElement('polygon', {points:"22 2 15 22 11 13 2 9 22 2"})) },
  'microphone': { name: 'Micro', paths: React.createElement(React.Fragment, null, React.createElement('path', {d:"M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z"}), React.createElement('path', {d:"M19 10v2a7 7 0 0 1-14 0v-2"}), React.createElement('line', {x1:"12", y1:"19", x2:"12", y2:"23"})) },
  'settings': { name: 'Paramètres', paths: React.createElement(React.Fragment, null, React.createElement('circle', {cx:"12", cy:"12", r:"3"}), React.createElement('path', {d:"M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"})) },
  'undo': { name: 'Annuler', paths: React.createElement(React.Fragment, null, React.createElement('line', {x1:"19", y1:"12", x2:"5", y2:"12"}), React.createElement('polyline', {points:"12 19 5 12 12 5"})) },
  'appearance': { name: 'Apparence', paths: React.createElement(React.Fragment, null, React.createElement('path', {d:"M13.5 2c-5.621 0-10 4.379-10 10 0 5.621 4.379 10 10 10 .478 0 .947-.034 1.408-.098 1.954-.282 3.79-1.29 5.292-2.792l-2.7-2.7c-.63-.63-.8-1.577-.44-2.383.359-.805 1.178-1.32 2.067-1.32H22c0-5.621-4.379-10-10-10z"}), React.createElement('path', {d:"M19 16c.552 0 1 .448 1 1s-.448 1-1 1-.448-1-1-1"}), React.createElement('path', {d:"M14 8c.552 0 1 .448 1 1s-.448 1-1 1-1-.448-1-1 .448-1 1-1z"}), React.createElement('path', {d:"M12 13c.552 0 1 .448 1 1s-.448 1-1 1-1-.448-1-1 .448-1 1-1z"}), React.createElement('path', {d:"M8 9c.552 0 1 .448 1 1s-.448 1-1 1-1-.448-1-1 .448-1 1-1z"})) },
  'edit': { name: 'Modifier', paths: React.createElement(React.Fragment, null, React.createElement('path', {d:"M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"}), React.createElement('path', {d:"M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"})) },
  'volume-2': { name: 'Volume On', paths: React.createElement(React.Fragment, null, React.createElement('polygon', {points:"11 5 6 9 2 9 2 15 6 15 11 19 11 5"}), React.createElement('path', {d:"M19.07 4.93a10 10 0 0 1 0 14.14M15.54 8.46a5 5 0 0 1 0 7.07"})) },
  'volume-x': { name: 'Volume Off', paths: React.createElement(React.Fragment, null, React.createElement('polygon', {points:"11 5 6 9 2 9 2 15 6 15 11 19 11 5"}), React.createElement('line', {x1:"23", y1:"9", x2:"17", y2:"15"}), React.createElement('line', {x1:"17", y1:"9", x2:"23", y2:"15"})) },
  'arrow-down': { name: 'Flèche vers le bas', paths: React.createElement(React.Fragment, null, React.createElement('line', {x1:"12", y1:"5", x2:"12", y2:"19"}), React.createElement('polyline', {points:"19 12 12 19 5 12"})) },
  'gift': { name: 'Cadeau', paths: React.createElement(React.Fragment, null, React.createElement('polyline', {points:"20 12 20 22 4 22 4 12"}), React.createElement('rect', {x:"2", y:"7", width:"20", height:"5"}), React.createElement('line', {x1:"12", y1:"22", x2:"12", y2:"7"}), React.createElement('path', {d:"M12 7H7.5a2.5 2.5 0 0 1 0-5C11 2 12 7 12 7z"}), React.createElement('path', {d:"M12 7h4.5a2.5 2.5 0 0 0 0-5C13 2 12 7 12 7z"})) },
  'tree': { name: 'Arbre', paths: React.createElement(React.Fragment, null, React.createElement('path', {d:"M12 22V10"}), React.createElement('path', {d:"M17 11a5 5 0 0 0-10 0c0 2.21 1.79 4 4 4h2c2.21 0 4-1.79 4-4z"})) },
  'medical': { name: 'Médical', paths: React.createElement(React.Fragment, null, React.createElement('circle', {cx:"12", cy:"12", r:"10"}), React.createElement('path', {d:"M11 8v3H8v2h3v3h2v-3h3v-2h-3V8h-2z"})) },
  'vacation': { name: 'Vacances', paths: React.createElement(React.Fragment, null, React.createElement('path', {d:"M16 13a8 8 0 0 1-14 0z"}), React.createElement('line', {x1:"9", y1:"13", x2:"11", y2:"22"}), React.createElement('line', {x1:"5", y1:"22", x2:"15", y2:"22"}), React.createElement('circle', {cx:"18", cy:"6", r:"2"}), React.createElement('line', {x1:"18", y1:"2", x2:"18", y2:"3"}), React.createElement('line', {x1:"22", y1:"6", x2:"21", y2:"6"}), React.createElement('line', {x1:"14", y1:"6", x2:"15", y2:"6"}), React.createElement('line', {x1:"20.12", y1:"3.88", x2:"19.41", y2:"4.59"})) },
  'destination': { name: 'Destination', paths: React.createElement(React.Fragment, null, React.createElement('path', {d:"M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"}), React.createElement('circle', {cx:"12", cy:"10", r:"3"})) },
};