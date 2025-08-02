
import React, { useState, useEffect, useRef } from 'react';
import type { Category } from '../types';
import { Icon } from './icons/Icon';
import { useLanguage } from '../contexts/LanguageContext';

interface CategoryPaneProps {
    categories: Category[];
    selectedCategoryId: number | null;
    onSelectCategory: (id: number) => void;
    onAddCategory: () => void;
    onDeleteCategory: (category: Category) => void;
    onEditCategory: (category: Category) => void;
}

export const CategoryPane: React.FC<CategoryPaneProps> = (props) => {
    const { categories, selectedCategoryId, onSelectCategory, onAddCategory, onDeleteCategory, onEditCategory } = props;
    const { t } = useLanguage();
    
    return (
        <aside className="w-[35%] bg-[var(--color-surface)] text-[var(--color-on-surface)] flex flex-col h-full relative">
            <header className="p-4">
                <h2 className="text-lg font-bold">{t('pane.categories.title')}</h2>
            </header>
            <div className="flex-grow overflow-auto hide-scrollbar pb-24">
                <nav className="w-full">
                    <ul>
                        {categories.map((category) => (
                           <li key={category.id} className="group relative">
                                <button
                                    onClick={() => onSelectCategory(category.id)}
                                    onDoubleClick={() => onEditCategory(category)}
                                    className={`w-full text-left flex flex-row items-start gap-3 p-4 pr-12 transition-colors duration-200 ${
                                        selectedCategoryId === category.id
                                            ? 'bg-[var(--color-primary)]/20 text-[var(--color-primary)]'
                                            : 'hover:bg-[var(--color-primary)]/10'
                                    }`}
                                >
                                    <Icon iconKey={category.icon_id} className="w-6 h-6 flex-shrink-0" />
                                    <div className="min-w-0 pt-0.5">
                                      <div className={`font-medium text-xs ${selectedCategoryId === category.id ? 'font-bold' : ''} [display:-webkit-box] [-webkit-line-clamp:3] [-webkit-box-orient:vertical] overflow-hidden`}>{category.name}</div>
                                    </div>
                                </button>
                                <button 
                                    onClick={(e) => { e.stopPropagation(); onDeleteCategory(category); }}
                                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-full text-current/60 opacity-0 group-hover:opacity-100 focus:opacity-100 hover:text-red-500 hover:bg-red-500/10 transition-all z-10"
                                    aria-label={t('aria.delete_category', { categoryName: category.name })}
                                >
                                    <Icon iconKey="trash" className="w-5 h-5" />
                                </button>
                            </li>
                        ))}
                    </ul>
                </nav>
            </div>
             <div className="absolute bottom-6 right-6">
                <button 
                    onClick={onAddCategory}
                    className="bg-[var(--color-primary)] text-[var(--color-on-primary)] w-10 h-10 rounded-full flex items-center justify-center shadow-lg hover:bg-[var(--color-primary)]/80 transition-transform transform hover:scale-105"
                    aria-label={t('aria.add_category')}
                >
                    <Icon iconKey="plus" className="w-6 h-6" />
                </button>
            </div>
        </aside>
    );
};
