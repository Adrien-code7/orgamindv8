import React, { useState, useEffect, useContext } from 'react';
import type { Item } from '../../types';
import { useLanguage } from '../../contexts/LanguageContext';
import { ThemeContext } from '../../contexts/AppContext';

interface ItemModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (item: Omit<Item, 'id' | 'category_id'> & { id?: number }) => void;
    itemToEdit?: Item | null;
}

export const ItemModal: React.FC<ItemModalProps> = ({ isOpen, onClose, onSave, itemToEdit }) => {
    const [title, setTitle] = useState('');
    const [comment, setComment] = useState('');
    const [dueDate, setDueDate] = useState('');
    const { t } = useLanguage();
    const { theme } = useContext(ThemeContext);

    useEffect(() => {
        if (isOpen) {
            if (itemToEdit) {
                setTitle(itemToEdit.title);
                setComment(itemToEdit.comment || '');
                setDueDate(itemToEdit.due_date ? new Date(itemToEdit.due_date).toISOString().substring(0, 10) : '');
            } else {
                setTitle('');
                setComment('');
                setDueDate('');
            }
        }
    }, [isOpen, itemToEdit]);

    if (!isOpen) return null;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (title.trim()) {
            onSave({
                id: itemToEdit?.id,
                title: title.trim(),
                comment: comment.trim() || undefined,
                due_date: dueDate ? new Date(dueDate).getTime() : undefined,
                is_completed: itemToEdit?.is_completed ?? false,
            });
            onClose();
        }
    };
    
    const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setDueDate(e.target.value);
    };

    const colorScheme = theme.group === 'dark' ? 'dark' : 'light';

    return (
        <div 
            className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-60 backdrop-blur-sm"
            onClick={onClose}
        >
            <form 
                onSubmit={handleSubmit}
                className="bg-[var(--color-surface)] text-[var(--color-on-surface)] rounded-2xl shadow-2xl p-6 w-11/12 max-w-md flex flex-col gap-4"
                onClick={(e) => e.stopPropagation()}
            >
                <h2 className="text-lg font-bold">{itemToEdit ? t('modal.item.edit.title') : t('modal.item.add.title')}</h2>
                
                <div>
                    <label htmlFor="item-title" className="block text-xs font-medium mb-1 text-[var(--color-on-surface)]/80">{t('modal.item.title_label')}</label>
                    <input
                        id="item-title"
                        type="text"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        placeholder={`${t('modal.item.title_label')}...`}
                        className="w-full bg-[var(--color-background)] rounded-lg py-2 px-3 focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] text-sm text-[var(--color-on-background)]"
                        required
                        autoFocus
                    />
                </div>

                <div>
                    <label htmlFor="item-comment" className="block text-xs font-medium mb-1 text-[var(--color-on-surface)]/80">{t('modal.item.comment_label')}</label>
                    <textarea
                        id="item-comment"
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        placeholder={t('modal.item.comment_placeholder')}
                        rows={3}
                        className="w-full bg-[var(--color-background)] rounded-lg py-2 px-3 focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] text-sm text-[var(--color-on-background)]"
                    />
                </div>
                
                <div>
                    <label htmlFor="item-due-date" className="block text-xs font-medium mb-1 text-[var(--color-on-surface)]/80">{t('modal.item.due_date_label')}</label>
                    <input
                        id="item-due-date"
                        type="date"
                        value={dueDate}
                        onChange={handleDateChange}
                        className="w-full bg-[var(--color-background)] rounded-lg py-2 px-3 focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] text-sm text-[var(--color-on-background)]"
                        style={{ colorScheme }}
                    />
                </div>

                <div className="flex justify-end gap-4 mt-4">
                    <button
                        type="button"
                        onClick={onClose}
                        className="px-4 py-2 rounded-lg bg-transparent hover:bg-white/10 transition-colors text-sm"
                    >
                        {t('modal.button.cancel')}
                    </button>
                    <button
                        type="submit"
                        disabled={!title.trim()}
                        className="px-4 py-2 rounded-lg bg-[var(--color-primary)] text-[var(--color-on-primary)] transition-colors font-semibold disabled:bg-gray-500 disabled:cursor-not-allowed text-sm"
                    >
                        {itemToEdit ? t('modal.item.save_button') : t('modal.category.add.button')}
                    </button>
                </div>
            </form>
        </div>
    );
};