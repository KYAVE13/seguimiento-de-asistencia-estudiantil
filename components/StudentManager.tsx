import React, { useState } from 'react';
import type { Course, Student } from '../types';
import Card from './Card';
import Button from './Button';
import ConfirmModal from './ConfirmModal';

interface StudentManagerProps {
  course: Course;
  onAddStudent: (firstName: string, lastName: string) => void;
  onDeleteStudent: (studentId: string) => void;
}

const StudentManager: React.FC<StudentManagerProps> = ({ course, onAddStudent, onDeleteStudent }) => {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [studentToDelete, setStudentToDelete] = useState<Student | null>(null);

  const sortedStudents = [...course.students].sort((a, b) => 
    a.lastName.localeCompare(b.lastName) || a.firstName.localeCompare(b.firstName)
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstName.trim() || !lastName.trim()) return;

    setIsAdding(true);
    setTimeout(() => {
      onAddStudent(firstName, lastName);
      setFirstName('');
      setLastName('');
      setIsAdding(false);
    }, 300);
  };

  const handleDeleteClick = (student: Student) => {
    setStudentToDelete(student);
  };

  const handleCloseModal = () => {
    setStudentToDelete(null);
  };

  const handleConfirmDelete = () => {
    if (studentToDelete) {
      onDeleteStudent(studentToDelete.id);
      setStudentToDelete(null);
    }
  };

  return (
    <Card className="animate-fade-in">
      <h3 className="text-2xl font-semibold mb-4 text-slate-200">Gestionar Estudiantes</h3>
      
      <form onSubmit={handleSubmit} className="mb-6 bg-slate-800/50 p-4 rounded-lg border border-slate-700">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label htmlFor="firstName" className="block text-sm font-medium text-slate-400 mb-1">Nombre</label>
            <input
              id="firstName"
              type="text"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              placeholder="Ej: Juan"
              required
              className="w-full bg-slate-700 border border-slate-600 rounded-md p-2 text-slate-100 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>
          <div>
            <label htmlFor="lastName" className="block text-sm font-medium text-slate-400 mb-1">Apellido</label>
            <input
              id="lastName"
              type="text"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              placeholder="Ej: Pérez"
              required
              className="w-full bg-slate-700 border border-slate-600 rounded-md p-2 text-slate-100 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
            />
          </div>
        </div>
        <Button 
          type="submit" 
          variant="success" 
          className="w-full" 
          disabled={!firstName.trim() || !lastName.trim()}
          loading={isAdding}
        >
          Agregar Estudiante
        </Button>
      </form>
      
      <h4 className="text-lg font-semibold text-slate-300 mb-3">Lista de Estudiantes ({sortedStudents.length})</h4>
      <div className="space-y-2 max-h-96 overflow-y-auto pr-2">
        {sortedStudents.length > 0 ? (
          sortedStudents.map(student => (
            <div key={student.id} className="group flex items-center justify-between bg-slate-700/50 p-3 rounded-md">
              <p className="font-medium text-slate-200">{student.lastName}, {student.firstName}</p>
              <button
                onClick={() => handleDeleteClick(student)}
                className="p-2 text-slate-500 hover:text-rose-500 rounded-full hover:bg-rose-500/10 opacity-0 group-hover:opacity-100 focus:opacity-100 transition-all duration-200"
                aria-label={`Eliminar a ${student.firstName} ${student.lastName}`}
                title={`Eliminar a ${student.firstName} ${student.lastName}`}
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm4 0a1 1 0 012 0v6a1 1 0 11-2 0V8z" clipRule="evenodd" />
                </svg>
              </button>
            </div>
          ))
        ) : (
          <p className="text-slate-500 text-center py-4">No hay estudiantes en esta división.</p>
        )}
      </div>
      <ConfirmModal
        isOpen={!!studentToDelete}
        onClose={handleCloseModal}
        onConfirm={handleConfirmDelete}
        title="Confirmar Eliminación"
        message={`¿Está seguro de que desea eliminar a ${studentToDelete?.firstName} ${studentToDelete?.lastName}? Se borrarán todos sus registros de asistencia de forma permanente.`}
      />
    </Card>
  );
};

export default StudentManager;