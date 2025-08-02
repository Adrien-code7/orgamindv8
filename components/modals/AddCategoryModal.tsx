
import React, { useState } from 'react';
import { useLanguage } from '../../contexts/LanguageContext';

interface AddCategoryModalProps {
    isOpen: boolean;
    onClose: () => void;
    onAdd: (name: string) => void;
}

export const AddCategoryModal: React.FC<AddCategoryModalProps> = ({ isOpen, onClose, onAdd }) => {
    const [name, setName] = useState('');
    const { t } = useLanguage();

    if (!isOpen) return null;

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (name.trim()) {
            onAdd(name.trim());
            setName('');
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
                className="bg-[var(--color-surface)] text-[var(--color-on-surface)] rounded-2xl shadow-2xl p-6 w-11/12 max-w-sm border border-[var(--color-border)]"
                onClick={(e) => e.stopPropagation()}
            >
                <h2 className="text-xl font-bold mb-4">{t('modal.category.add.title')}</h2>
                <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder={t('modal.category.add.placeholder')}
                    className="w-full bg-[var(--color-background)] rounded-lg py-2 px-3 mb-6 focus:outline-none focus:ring-2 focus:ring-[var(--color-primary)] text-[var(--color-on-background)]"
                    autoFocus
                />
                <div className="flex justify-end gap-4">
                    <button
                        type="button"
                        onClick={onClose}
                        className="px-4 py-2 rounded-lg bg-transparent border border-[var(--color-border)] hover:bg-[var(--color-border)] transition-colors"
                    >
                        {t('modal.button.cancel')}
                    </button>
                    <button
                        type="submit"
                        disabled={!name.trim()}
                        className="px-4 py-2 rounded-lg bg-[var(--color-primary)] text-[var(--color-on-primary)] transition-colors font-semibold disabled:bg-gray-500 disabled:cursor-not-allowed"
                    >
                        {t('modal.category.add.button')}
                    </button>
                </div>
            </form>
        </div>
    );
};
