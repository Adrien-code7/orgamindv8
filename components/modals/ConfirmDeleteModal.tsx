import React from 'react';
import { useLanguage } from '../../contexts/LanguageContext';

interface ConfirmDeleteModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    title: string;
    message: string;
}

export const ConfirmDeleteModal: React.FC<ConfirmDeleteModalProps> = ({ isOpen, onClose, onConfirm, title, message }) => {
    const { t } = useLanguage();
    if (!isOpen) return null;

    return (
        <div 
            className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-60 backdrop-blur-sm"
            onClick={onClose}
        >
            <div 
                className="bg-[var(--color-surface)] text-[var(--color-on-surface)] rounded-2xl shadow-2xl p-6 w-11/12 max-w-sm"
                onClick={(e) => e.stopPropagation()}
            >
                <h2 className="text-lg font-bold mb-4">{title}</h2>
                <p className="text-[var(--color-on-surface)]/80 mb-6 text-sm">{message}</p>
                <div className="flex justify-end gap-4">
                    <button
                        onClick={onClose}
                        className="px-4 py-2 rounded-lg bg-transparent hover:bg-white/10 transition-colors text-sm"
                    >
                        {t('modal.button.cancel')}
                    </button>
                    <button
                        onClick={onConfirm}
                        className="px-4 py-2 rounded-lg bg-red-600 text-white hover:bg-red-700 transition-colors font-semibold text-sm"
                    >
                        {t('modal.delete.confirm_button')}
                    </button>
                </div>
            </div>
        </div>
    );
};