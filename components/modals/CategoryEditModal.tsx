import React, { useState, useEffect } from 'react';
import type { Category } from '../../types';
import { useLanguage } from '../../contexts/LanguageContext';
import { ICONS } from '../../constants';
import { Icon } from '../icons/Icon';

interface CategoryEditModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (data: { id?: number; name: string, icon_id: string }) => void;
    categoryToEdit: Category | null;
}

export const CategoryEditModal: React.FC<CategoryEditModalProps> = ({ isOpen, onClose, onSave, categoryToEdit }) => {
    const [name, setName] = useState('');
    const [iconId, setIconId] = useState('home');
    const { t } = useLanguage();

    useEffect(() => {
        if (isOpen) {
            if (categoryToEdit) {
                setName(categoryToEdit.name);
                setIconId(categoryToEdit.icon_id);
            } else {
                setName('');
                setIconId('home');
            }
        }
    }, [isOpen, categoryToEdit]);

    if (!isOpen) return null;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (name.trim()) {
            onSave({
                id: categoryToEdit?.id,
                name: name.trim(),
                icon_id: iconId
            });
            onClose();
        }
    };

    return (
        <div 
            className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-60 backdrop-blur-sm"
            onClick={onClose}
        >
            <form 
                onSubmit={handleSubmit}
                className="bg-[var(--color-surface)] text-[var(--color-on-surface)] rounded-2xl shadow-2xl p-6 w-11/12 max-w-md flex flex-col gap-6"
                onClick={(e) => e.stopPropagation()}
            >
                <h2 className="text-lg font-bold">{categoryToEdit ? t('modal.category.edit.title') : t('modal.category.add.title')}</h2>
                
                <div>
                    <label htmlFor="category-name" className="block text-xs font-medium mb-1 text-[var(--color-on-surface)]/80">{t('modal.category.edit.name_label')}</label>
                    <input
                        id="category-name"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder={t('modal.category.add.placeholder')}
                        className="w-full bg-[var(--color-background)] rounded-lg py-2 px-3 focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] text-sm text-[var(--color-on-background)]"
                        required
                        autoFocus
                    />
                </div>

                <div>
                    <label className="block text-xs font-medium mb-2 text-[var(--color-on-surface)]/80">{t('modal.category.edit.icon_label')}</label>
                    <div className="grid grid-cols-6 gap-2 bg-[var(--color-background)] p-3 rounded-lg max-h-48 overflow-y-auto">
                        {Object.entries(ICONS).map(([key, iconData]) => (
                            <button
                                type="button"
                                key={key}
                                onClick={() => setIconId(key)}
                                className={`flex items-center justify-center p-2 rounded-lg transition-colors ${
                                    iconId === key ? 'bg-[var(--color-primary)] text-[var(--color-on-primary)] ring-2 ring-[var(--color-primary)] ring-offset-2 ring-offset-[var(--color-background)]' : 'hover:bg-white/10'
                                }`}
                                title={iconData.name}
                            >
                                <Icon iconKey={key} className="w-6 h-6" />
                            </button>
                        ))}
                    </div>
                </div>

                <div className="flex justify-end gap-4 mt-2">
                    <button
                        type="button"
                        onClick={onClose}
                        className="px-4 py-2 rounded-lg bg-transparent hover:bg-white/10 transition-colors text-sm"
                    >
                        {t('modal.button.cancel')}
                    </button>
                    <button
                        type="submit"
                        disabled={!name.trim()}
                        className="px-4 py-2 rounded-lg bg-[var(--color-primary)] text-[var(--color-on-primary)] transition-colors font-semibold disabled:bg-gray-500 disabled:cursor-not-allowed text-sm"
                    >
                        {categoryToEdit ? t('modal.button.save') : t('modal.category.add.button')}
                    </button>
                </div>
            </form>
        </div>
    );
};