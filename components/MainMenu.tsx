import React from 'react';
import Card from './Card';

interface MainMenuProps {
  onNavigate: (view: 'coordinators' | 'courses' | 'generalReport') => void;
}

const MainMenu: React.FC<MainMenuProps> = ({ onNavigate }) => {
  return (
    <div className="animate-fade-in">
      <h2 className="text-4xl font-extrabold mb-2 text-slate-100 tracking-tight text-center">Menú Principal</h2>
      <p className="text-slate-400 mb-10 text-lg text-center">Seleccione la sección a la que desea acceder.</p>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 max-w-7xl mx-auto">
        <Card 
          className="cursor-pointer transition-all duration-300 hover:border-indigo-600/80 hover:shadow-2xl hover:shadow-indigo-900/50 hover:-translate-y-2 text-center"
          onClick={() => onNavigate('coordinators')}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => { if (e.key === 'Enter') onNavigate('coordinators')}}
          aria-label="Ir a la sección de gestión de coordinadores"
        >
          <div className="p-6 flex flex-col items-center justify-center h-full">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mx-auto text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            <h3 className="text-2xl font-bold text-indigo-400 mt-4">Gestionar Coordinadores</h3>
            <p className="text-slate-400 mt-2">Agregue, elimine y visualice los coordinadores de la institución.</p>
          </div>
        </Card>
        
        <Card 
          className="cursor-pointer transition-all duration-300 hover:border-emerald-600/80 hover:shadow-2xl hover:shadow-emerald-900/50 hover:-translate-y-2 text-center"
          onClick={() => onNavigate('courses')}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => { if (e.key === 'Enter') onNavigate('courses')}}
          aria-label="Ir a la sección del panel de cursos"
        >
           <div className="p-6 flex flex-col items-center justify-center h-full">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mx-auto text-emerald-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
            </svg>
            <h3 className="text-2xl font-bold text-emerald-400 mt-4">Panel de Cursos</h3>
            <p className="text-slate-400 mt-2">Gestione divisiones, tome asistencia y genere reportes de seguimiento.</p>
           </div>
        </Card>

        <Card 
          className="cursor-pointer transition-all duration-300 hover:border-sky-600/80 hover:shadow-2xl hover:shadow-sky-900/50 hover:-translate-y-2 text-center"
          onClick={() => onNavigate('generalReport')}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => { if (e.key === 'Enter') onNavigate('generalReport')}}
          aria-label="Ir a la sección de informe general"
        >
           <div className="p-6 flex flex-col items-center justify-center h-full">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 mx-auto text-sky-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <h3 className="text-2xl font-bold text-sky-400 mt-4">Informe General</h3>
            <p className="text-slate-400 mt-2">Vea un reporte consolidado de todos los estudiantes en riesgo.</p>
           </div>
        </Card>
      </div>
    </div>
  );
};

export default MainMenu;