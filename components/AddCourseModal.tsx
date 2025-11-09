import React, { useState } from 'react';
import Button from './Button';
import Card from './Card';

interface AddCourseModalProps {
    year: number;
    onClose: () => void;
    onSave: (name: string) => void;
}

const AddCourseModal: React.FC<AddCourseModalProps> = ({ year, onClose, onSave }) => {
    const [name, setName] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (name.trim()) {
            onSave(name.trim());
        }
    };

    return (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="add-course-title"
        >
            <Card className="w-full max-w-md" onClick={(e) => e.stopPropagation()}>
                <form onSubmit={handleSubmit}>
                    <h3 id="add-course-title" className="text-xl font-bold mb-4 text-slate-100">Agregar Nueva División al {year}° Año</h3>
                    <div className="mb-6">
                        <label htmlFor="course-name" className="block text-sm font-medium text-slate-400 mb-1">Nombre de la División</label>
                        <input
                            type="text"
                            id="course-name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                            placeholder="Ej: Sexta División"
                            className="w-full bg-slate-700 border border-slate-600 rounded-md p-2 text-slate-100 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                            autoFocus
                        />
                    </div>
                    <div className="flex justify-end gap-4">
                        <Button type="button" variant="secondary" onClick={onClose}>Cancelar</Button>
                        <Button type="submit" variant="primary" disabled={!name.trim()}>Guardar</Button>
                    </div>
                </form>
            </Card>
        </div>
    );
};

export default AddCourseModal;