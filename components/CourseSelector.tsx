import React, { useState } from 'react';
import type { Course, Coordinator } from '../types';
import Card from './Card';
import Button from './Button';
import AddCourseModal from './AddCourseModal';

interface CourseSelectorProps {
  courses: Course[];
  coordinators: Coordinator[];
  onSelectCourse: (courseId: string) => void;
  onDeleteCourse: (courseId: string) => void;
  onAddCourse: (name: string, year: number) => void;
  onAssignCoordinator: (courseId: string, coordinatorId: string | null) => void;
}

const CourseSelector: React.FC<CourseSelectorProps> = ({ courses, coordinators, onSelectCourse, onDeleteCourse, onAddCourse, onAssignCoordinator }) => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newCourseYear, setNewCourseYear] = useState<number | null>(null);

  const handleOpenModal = (year: number) => {
    setNewCourseYear(year);
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setNewCourseYear(null);
  };

  const handleSaveCourse = (name: string) => {
    if (newCourseYear !== null) {
      onAddCourse(name, newCourseYear);
    }
    handleCloseModal();
  };
  
  const getDivisionName = (fullName: string): string => {
    const parts = fullName.split(' - ');
    return parts.length > 1 ? parts.slice(1).join(' - ') : fullName;
  };

  const coursesByYear = courses.reduce((acc, course) => {
    const year = course.year;
    if (!acc[year]) {
      acc[year] = [];
    }
    acc[year].push(course);
    return acc;
  }, {} as Record<number, Course[]>);

  const allYears = [1, 2, 3];
  for (const year of allYears) {
    if (!coursesByYear[year]) {
      coursesByYear[year] = [];
    }
  }

  const sortedYears = Object.keys(coursesByYear).map(Number).sort((a, b) => a - b);
  
  const divisionOrder = [
    'Primera', 'Segunda', 'Tercera', 'Cuarta', 'Quinta',
    'Sexta', 'Séptima', 'Octava', 'Novena', 'Décima'
  ];

  const getDivisionOrdinal = (fullName: string): string => {
    const parts = fullName.split(' - ');
    if (parts.length < 2) return '';
    const divisionPart = parts.slice(1).join(' - ');
    return divisionPart.split(' ')[0];
  };

  return (
    <div className="animate-fade-in">
      <h2 className="text-4xl font-extrabold mb-2 text-slate-100 tracking-tight">Panel de Cursos</h2>
      <p className="text-slate-400 mb-10 text-lg">Seleccione, agregue o elimine divisiones para gestionar la asistencia.</p>

      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-8">
        {sortedYears.map(year => (
          <Card 
            key={year} 
            className="transition-all duration-300 hover:border-indigo-600/80 hover:shadow-2xl hover:shadow-indigo-900/50 hover:-translate-y-1 flex flex-col"
          >
            <div className="flex justify-between items-center mb-4 pb-4 border-b border-slate-700">
              <h3 className="text-2xl font-bold text-indigo-400">{year}° Año</h3>
              <Button onClick={() => handleOpenModal(year)} variant="secondary" className="!p-0 h-9 w-9 flex items-center justify-center rounded-full text-xl" title={`Agregar división a ${year}° Año`}>
                +
              </Button>
            </div>
            <div className="flex-grow">
              {coursesByYear[year].length > 0 ? (
                <ul className="space-y-3">
                  {coursesByYear[year]
                    .sort((a, b) => {
                      const ordinalA = getDivisionOrdinal(a.name);
                      const ordinalB = getDivisionOrdinal(b.name);
                    
                      const indexA = divisionOrder.indexOf(ordinalA);
                      const indexB = divisionOrder.indexOf(ordinalB);
                    
                      if (indexA > -1 && indexB > -1) {
                        return indexA - indexB;
                      }
                      if (indexA > -1) return -1;
                      if (indexB > -1) return 1;
                      return a.name.localeCompare(b.name);
                    })
                    .map(course => (
                    <li key={course.id} className="group relative flex flex-col justify-between rounded-lg hover:bg-slate-700/50 transition-colors p-3">
                      <div className="flex items-start justify-between">
                        <div 
                          onClick={() => onSelectCourse(course.id)} 
                          className="flex-grow cursor-pointer"
                          aria-label={`Seleccionar curso ${course.name}`}
                          tabIndex={0}
                          onKeyDown={(e) => { if (e.key === 'Enter') onSelectCourse(course.id) }}
                        >
                          <p className="text-lg font-semibold text-slate-200">{getDivisionName(course.name)}</p>
                          <p className="text-sm text-slate-400">{course.students.length} estudiantes</p>
                        </div>
                         <button 
                          onClick={() => onDeleteCourse(course.id)}
                          className="p-2 text-slate-500 hover:text-rose-500 rounded-full hover:bg-rose-500/10 opacity-0 group-hover:opacity-100 focus:opacity-100 transition-all duration-200"
                          aria-label={`Eliminar curso ${course.name}`}
                          title={`Eliminar curso ${course.name}`}
                        >
                          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm4 0a1 1 0 012 0v6a1 1 0 11-2 0V8z" clipRule="evenodd" />
                          </svg>
                        </button>
                      </div>

                      <div className="mt-3 pt-3 border-t border-slate-700/50">
                        <label htmlFor={`coord-select-${course.id}`} className="block text-xs font-medium text-slate-400 mb-1">Coordinador/a</label>
                        <select
                            id={`coord-select-${course.id}`}
                            value={course.coordinatorId || ''}
                            onChange={(e) => onAssignCoordinator(course.id, e.target.value || null)}
                            onClick={(e) => e.stopPropagation()}
                            className="w-full bg-slate-700 border border-slate-600 rounded-md p-2 text-sm text-slate-100 focus:ring-1 focus:ring-indigo-500 focus:border-indigo-500"
                        >
                            <option value="">-- Sin Asignar --</option>
                            {coordinators.map(coord => (
                                <option key={coord.id} value={coord.id}>{coord.name}</option>
                            ))}
                        </select>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="text-center text-slate-500 flex flex-col items-center justify-center h-full py-8">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10 mb-3 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
                  </svg>
                  <p className="font-semibold">Sin Divisiones</p>
                  <p className="text-sm">Agregue una para comenzar.</p>
                </div>
              )}
            </div>
          </Card>
        ))}
      </div>
      {isModalOpen && newCourseYear !== null && (
        <AddCourseModal 
          year={newCourseYear}
          onClose={handleCloseModal}
          onSave={handleSaveCourse}
        />
      )}
    </div>
  );
};

export default CourseSelector;