
import React from 'react';

const Header: React.FC = () => {
  return (
    <header className="bg-slate-800/50 backdrop-blur-sm p-4 sticky top-0 z-10 shadow-lg shadow-slate-900/50 mb-8">
      <div className="container mx-auto">
        <h1 className="text-2xl font-bold text-indigo-400 tracking-wide">
          Escuela José Ingenieros - Seguimiento de Asistencia
        </h1>
        <p className="text-sm text-slate-400">Escuela Secundaria Nocturna EPJA</p>
      </div>
    </header>
  );
};

export default Header;
