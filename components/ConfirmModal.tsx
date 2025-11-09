import React from 'react';
import Button from './Button';
import Card from './Card';

interface ConfirmModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: () => void;
    title: string;
    message: string;
}

const ConfirmModal: React.FC<ConfirmModalProps> = ({ isOpen, onClose, onConfirm, title, message }) => {
    if (!isOpen) return null;

    return (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-modal-title"
        >
            <Card className="w-full max-w-md" onClick={(e) => e.stopPropagation()}>
                <h3 id="confirm-modal-title" className="text-xl font-bold mb-2 text-rose-400">{title}</h3>
                <p className="text-slate-300 mb-6">{message}</p>
                <div className="flex justify-end gap-4">
                    <Button type="button" variant="secondary" onClick={onClose}>Cancelar</Button>
                    <Button type="button" variant="danger" onClick={onConfirm}>Confirmar Eliminación</Button>
                </div>
            </Card>
        </div>
    );
};

export default ConfirmModal;
