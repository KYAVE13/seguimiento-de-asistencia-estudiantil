import React, { useState } from 'react';
import type { Coordinator } from '../types';
import Card from './Card';
import Button from './Button';

interface CoordinatorManagerProps {
  coordinators: Coordinator[];
  onAddCoordinator: (name: string) => void;
  onDeleteCoordinator: (coordinatorId: string) => void;
}

const CoordinatorManager: React.FC<CoordinatorManagerProps> = ({ coordinators, onAddCoordinator, onDeleteCoordinator }) => {
  const [name, setName] = useState('');
  const [isAdding, setIsAdding] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setIsAdding(true);
    setTimeout(() => {
        onAddCoordinator(name);
        setName('');
        setIsAdding(false);
    }, 300);
  };

  return (
    <Card className="animate-fade-in">
      <h2 className="text-2xl font-bold mb-4 text-slate-200">Gestionar Coordinadores</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <div>
          <h3 className="text-lg font-semibold text-slate-300 mb-3">Agregar Nuevo Coordinador</h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="coordinatorName" className="block text-sm font-medium text-slate-400 mb-1">Nombre Completo</label>
              <input
                id="coordinatorName"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ej: María González"
                required
                className="w-full bg-slate-700 border border-slate-600 rounded-md p-2 text-slate-100 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
            <Button type="submit" variant="primary" className="w-full" disabled={!name.trim()} loading={isAdding}>
              Agregar Coordinador
            </Button>
          </form>
        </div>
        <div>
          <h3 className="text-lg font-semibold text-slate-300 mb-3">Lista de Coordinadores ({coordinators.length})</h3>
          <div className="space-y-2 max-h-60 overflow-y-auto pr-2">
            {coordinators.length > 0 ? (
              coordinators.map(coord => (
                <div key={coord.id} className="group flex items-center justify-between bg-slate-700/50 p-3 rounded-md">
                  <p className="font-medium text-slate-200">{coord.name}</p>
                  <button
                    onClick={() => onDeleteCoordinator(coord.id)}
                    className="p-2 text-slate-500 hover:text-rose-500 rounded-full hover:bg-rose-500/10 opacity-0 group-hover:opacity-100 focus:opacity-100 transition-all duration-200"
                    aria-label={`Eliminar a ${coord.name}`}
                    title={`Eliminar a ${coord.name}`}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                      <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm4 0a1 1 0 012 0v6a1 1 0 11-2 0V8z" clipRule="evenodd" />
                    </svg>
                  </button>
                </div>
              ))
            ) : (
              <p className="text-slate-500 text-center py-4">No hay coordinadores registrados.</p>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
};

export default CoordinatorManager;