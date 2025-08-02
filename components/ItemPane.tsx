
import React, { useState, useRef } from 'react';
import type { Item, Category } from '../types';
import { Icon } from './icons/Icon';
import { useLanguage } from '../contexts/LanguageContext';

interface ItemPaneProps {
    items: Item[];
    selectedCategory: Category | undefined;
    selectedItemId: number | null;
    onAddItem: () => void;
    onUpdateItem: (item: Item) => void;
    onDeleteItem: (itemId: number) => void;
    onToggleItem: (itemId: number) => void;
    onReorderItems: (draggedItemId: number, targetItemId: number) => void;
    onSortItems: (categoryId: number) => void;
    onSelectItem: (itemId: number | null) => void;
}

export const ItemPane: React.FC<ItemPaneProps> = ({ 
    items, selectedCategory, selectedItemId, onSelectItem, 
    onAddItem, onUpdateItem, onDeleteItem, onToggleItem, onReorderItems, onSortItems 
}) => {
    
    const [searchQuery, setSearchQuery] = useState('');
    const draggedItem = useRef<number | null>(null);
    const { t, language } = useLanguage();

    const formatDate = (timestamp?: number) => {
        if (!timestamp) return '';
        const langCodeForDate = language === 'pt-br' ? 'pt-BR' : language;
        return new Date(timestamp).toLocaleDateString(langCodeForDate, {
            year: 'numeric', month: 'long', day: 'numeric'
        });
    }

    const filteredItems = items.filter(item => 
        item.title.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const isDueSoon = (dueDate?: number) => {
        if (!dueDate) return false;
        const now = Date.now();
        const oneDay = 24 * 60 * 60 * 1000;
        return dueDate > now && dueDate < now + oneDay;
    }

    const handleDragStart = (e: React.DragEvent<HTMLDivElement>, itemId: number) => {
        draggedItem.current = itemId;
        e.dataTransfer.effectAllowed = 'move';
    };

    const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault(); 
        e.dataTransfer.dropEffect = 'move';
    };

    const handleDrop = (e: React.DragEvent<HTMLDivElement>, targetItemId: number) => {
        e.preventDefault();
        if (draggedItem.current !== null && draggedItem.current !== targetItemId) {
            onReorderItems(draggedItem.current, targetItemId);
        }
        draggedItem.current = null;
    };

    const emptyState = (
        <div className="flex flex-col items-center justify-center h-full text-center text-[var(--color-on-background)]/60 p-8">
            <Icon iconKey={searchQuery ? 'search' : 'check'} className="w-16 h-16 mb-4" />
            <h3 className="font-semibold text-lg">{searchQuery ? t('pane.items.empty_search') : t('pane.items.empty_category')}</h3>
        </div>
    );

    return (
        <main className="w-[65%] bg-[var(--color-background)] text-[var(--color-on-background)] flex flex-col h-full relative rounded-tl-2xl">
            <header className="p-4 flex-shrink-0 border-b border-[var(--color-border)]">
                {selectedCategory ? (
                    <div className="flex items-center gap-3 mb-4">
                        <Icon iconKey={selectedCategory.icon_id} className="w-8 h-8 text-[var(--color-primary)] flex-shrink-0" />
                        <h2 className="text-xl font-bold text-[var(--color-on-background)] truncate">{selectedCategory.name}</h2>
                    </div>
                ) : <div className="h-[52px] mb-4"></div>}
                <div className="flex items-center gap-2">
                    <button 
                        onClick={() => selectedCategory && onSortItems(selectedCategory.id)} 
                        className="p-2 rounded-lg hover:bg-[var(--color-surface)] text-current/60 hover:text-current disabled:opacity-30"
                        aria-label={t('aria.sort_items')}
                        title={t('aria.sort_items')}
                        disabled={!selectedCategory}
                    >
                         <Icon iconKey="arrow-down" className="w-5 h-5" />
                    </button>
                    <div className="relative flex-grow">
                        <Icon iconKey="search" className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-current/50" />
                        <input
                            type="text"
                            placeholder={t('pane.items.search_placeholder')}
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full bg-[var(--color-surface)] text-[var(--color-on-surface)] rounded-lg py-2 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] text-sm disabled:opacity-50"
                            disabled={!selectedCategory}
                        />
                    </div>
                </div>
            </header>
            <div 
                className="flex-grow overflow-y-auto hide-scrollbar pb-24" 
                onDragOver={handleDragOver}
                onClick={() => onSelectItem(null)}
            >
                {filteredItems.length > 0 ? (
                     filteredItems.map(item => (
                        <div
                            key={item.id}
                            draggable
                            onDragStart={(e) => handleDragStart(e, item.id)}
                            onDrop={(e) => handleDrop(e, item.id)}
                            className={`group border-l-4 transition-all duration-300 ${isDueSoon(item.due_date) && !item.is_completed ? 'border-[var(--color-primary)]' : 'border-transparent'} ${item.is_completed ? 'opacity-60' : ''}`}
                        >
                            <div 
                                className={`flex items-start gap-4 p-4 cursor-pointer transition-colors ${selectedItemId === item.id ? 'bg-[var(--color-surface)]/40' : 'group-hover:bg-[var(--color-surface)]/30'}`}
                                onClick={(e) => { e.stopPropagation(); onSelectItem(item.id === selectedItemId ? null : item.id); }}
                                onDoubleClick={() => onUpdateItem(item)}
                            >
                                <button
                                    onClick={(e) => { e.stopPropagation(); onToggleItem(item.id); }}
                                    className="flex-shrink-0 pt-0.5"
                                    aria-label={item.is_completed ? t('aria.toggle_item_not_done') : t('aria.toggle_item_done')}
                                >
                                    <div className={`w-6 h-6 rounded-md flex items-center justify-center border-2 transition-colors ${item.is_completed ? 'bg-[var(--color-primary)] border-[var(--color-primary)]' : 'border-current/30 group-hover:border-current/60'}`}>
                                      {item.is_completed && <Icon iconKey="check" className="w-4 h-4 text-white" />}
                                    </div>
                                </button>
                                <div className="flex-grow min-w-0">
                                    <p className={`text-sm font-medium ${item.is_completed ? 'line-through' : ''} [display:-webkit-box] [-webkit-line-clamp:3] [-webkit-box-orient:vertical] overflow-hidden`}>{item.title}</p>
                                    {item.due_date && <p className={`text-xs mt-1 ${isDueSoon(item.due_date) && !item.is_completed ? 'text-[var(--color-primary)] font-semibold' : 'text-current/60'}`}>{formatDate(item.due_date)}</p>}
                                    {selectedItemId === item.id && item.comment && (
                                        <p 
                                            className="text-xs mt-2 p-2 bg-[var(--color-background)] rounded-lg italic text-[var(--color-on-surface)]/80 animate-fadeIn"
                                            style={{animationDuration: '300ms'}}
                                        >
                                            {item.comment}
                                        </p>
                                    )}
                                </div>
                                <button
                                    onClick={(e) => { e.stopPropagation(); onDeleteItem(item.id); }}
                                    className="flex-shrink-0 p-1.5 rounded-full text-current/60 opacity-0 group-hover:opacity-100 focus:opacity-100 hover:text-red-500 hover:bg-red-500/10 transition-opacity"
                                    aria-label={t('aria.delete_item', { itemName: item.title })}
                                >
                                    <Icon iconKey="trash" className="w-5 h-5" />
                                </button>
                            </div>
                        </div>
                    ))
                ) : (
                    selectedCategory && emptyState
                )}
            </div>
             <div className="absolute bottom-6 right-6">
                <button 
                    onClick={onAddItem}
                    className="bg-[var(--color-primary)] text-[var(--color-on-primary)] w-10 h-10 rounded-full flex items-center justify-center shadow-lg hover:bg-[var(--color-primary)]/80 transition-transform transform hover:scale-105 disabled:bg-gray-500 disabled:opacity-60 disabled:cursor-not-allowed"
                    aria-label={t('aria.add_item')}
                    disabled={!selectedCategory}
                >
                    <Icon iconKey="plus" className="w-6 h-6" />
                </button>
            </div>
        </main>
    );
};
