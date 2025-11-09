import React, { useState, useMemo } from 'react';
import { COURSES as INITIAL_COURSES, COORDINATORS as INITIAL_COORDINATORS } from './constants';
import type { AppData, AttendanceRecord, Course, Student, Coordinator } from './types';
import useLocalStorage from './hooks/useLocalStorage';
import Header from './components/Header';
import CourseSelector from './components/CourseSelector';
import AttendanceTracker from './components/AttendanceTracker';
import ReportGenerator from './components/ReportGenerator';
import Button from './components/Button';
import StudentManager from './components/StudentManager';
import CoordinatorManager from './components/CoordinatorManager';
import MainMenu from './components/MainMenu';
import GeneralReport from './components/GeneralReport';

type View = 'menu' | 'coordinators' | 'courses' | 'generalReport';

const App: React.FC = () => {
  const [appData, setAppData] = useLocalStorage<AppData>('studentAttendanceData', {});
  const [courses, setCourses] = useLocalStorage<Course[]>('coursesData', INITIAL_COURSES);
  const [coordinators, setCoordinators] = useLocalStorage<Coordinator[]>('coordinatorsData', INITIAL_COORDINATORS);
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(null);
  const [currentView, setCurrentView] = useState<View>('menu');

  const selectedCourse: Course | undefined = useMemo(() => 
    courses.find(c => c.id === selectedCourseId),
    [selectedCourseId, courses]
  );
  
  const courseAttendanceRecords: AttendanceRecord[] = useMemo(() => {
    if (selectedCourseId && appData[selectedCourseId]) {
      return appData[selectedCourseId].attendance;
    }
    return [];
  }, [appData, selectedCourseId]);

  const handleSelectCourse = (courseId: string) => {
    setSelectedCourseId(courseId);
  };

  const handleBackToCourses = () => {
    setSelectedCourseId(null);
  };

  const handleSaveAttendance = (newRecords: AttendanceRecord[]) => {
    if (!selectedCourseId) return;
    setAppData(prevData => ({
      ...prevData,
      [selectedCourseId]: {
        ...prevData[selectedCourseId],
        attendance: newRecords,
      }
    }));
  };

  const handleAddCourse = (divisionName: string, year: number) => {
    const yearNameMap: Record<number, string> = {
      1: 'Primer Año',
      2: 'Segundo Año',
      3: 'Tercer Año',
    };
    const yearName = yearNameMap[year] || `${year}° Año`;

    const newCourse: Course = {
      id: `c_${Date.now()}`,
      name: `${yearName} - ${divisionName}`,
      year,
      students: [],
      coordinatorId: null,
    };
    setCourses(prev => [...prev, newCourse]);
  };

  const handleDeleteCourse = (courseId: string) => {
    if (window.confirm('¿Está seguro de que desea eliminar este curso? Se perderán todos los datos de asistencia asociados de forma permanente.')) {
      setCourses(prev => prev.filter(c => c.id !== courseId));
      setAppData(prev => {
        const newData = { ...prev };
        delete newData[courseId];
        return newData;
      });
      
      if (selectedCourseId === courseId) {
        setSelectedCourseId(null);
      }
    }
  };
  
  const handleAddStudent = (firstName: string, lastName: string) => {
    if (!selectedCourseId) return;

    const newStudent: Student = {
      id: `s_${Date.now()}`,
      firstName,
      lastName,
    };

    setCourses(prevCourses =>
      prevCourses.map(course =>
        course.id === selectedCourseId
          ? { ...course, students: [...course.students, newStudent] }
          : course
      )
    );
  };

  const handleDeleteStudent = (studentId: string) => {
    if (!selectedCourseId) return;

    setCourses(prevCourses =>
      prevCourses.map(course =>
        course.id === selectedCourseId
          ? { ...course, students: course.students.filter(s => s.id !== studentId) }
          : course
      )
    );

    setAppData(prevData => {
      const courseData = prevData[selectedCourseId];
      if (!courseData || !courseData.attendance) {
        return prevData;
      }
      const updatedAttendance = courseData.attendance.filter(record => record.studentId !== studentId);
      return {
        ...prevData,
        [selectedCourseId]: {
          ...courseData,
          attendance: updatedAttendance,
        },
      };
    });
  };

  const handleAddCoordinator = (name: string) => {
    const newCoordinator: Coordinator = {
        id: `coord_${Date.now()}`,
        name,
    };
    setCoordinators(prev => [...prev, newCoordinator]);
  };

  const handleDeleteCoordinator = (coordinatorId: string) => {
      if (window.confirm('¿Está seguro de que desea eliminar este coordinador? Se desasignará de todos los cursos.')) {
          setCoordinators(prev => prev.filter(c => c.id !== coordinatorId));
          setCourses(prevCourses => 
              prevCourses.map(course => 
                  course.coordinatorId === coordinatorId 
                      ? { ...course, coordinatorId: null } 
                      : course
              )
          );
      }
  };

  const handleAssignCoordinator = (courseId: string, coordinatorId: string | null) => {
      setCourses(prevCourses =>
          prevCourses.map(course =>
              course.id === courseId
                  ? { ...course, coordinatorId: coordinatorId }
                  : course
          )
      );
  };

  const renderContent = () => {
    switch(currentView) {
      case 'coordinators':
        return (
          <div className="animate-fade-in">
            <div className="flex justify-start mb-6">
              <Button onClick={() => setCurrentView('menu')} variant="secondary">
                  &larr; Volver al Menú
              </Button>
            </div>
            <CoordinatorManager 
              coordinators={coordinators}
              onAddCoordinator={handleAddCoordinator}
              onDeleteCoordinator={handleDeleteCoordinator}
            />
          </div>
        );
      case 'courses':
        if (selectedCourse) {
          return (
            <div className="animate-fade-in">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-3xl font-bold text-slate-200">{selectedCourse.name}</h2>
                <Button onClick={handleBackToCourses} variant="secondary">
                  &larr; Volver a los Cursos
                </Button>
              </div>
              <div className="mb-8">
                <StudentManager
                  course={selectedCourse}
                  onAddStudent={handleAddStudent}
                  onDeleteStudent={handleDeleteStudent}
                />
              </div>
              <AttendanceTracker 
                course={selectedCourse}
                records={courseAttendanceRecords}
                onSaveAttendance={handleSaveAttendance}
              />
              <ReportGenerator 
                course={selectedCourse}
                records={courseAttendanceRecords}
                coordinators={coordinators}
              />
            </div>
          );
        }
        return (
          <div className="animate-fade-in">
            <div className="flex justify-start mb-6">
              <Button onClick={() => setCurrentView('menu')} variant="secondary">
                &larr; Volver al Menú
              </Button>
            </div>
            <CourseSelector 
              courses={courses} 
              coordinators={coordinators}
              onSelectCourse={handleSelectCourse}
              onAddCourse={handleAddCourse}
              onDeleteCourse={handleDeleteCourse}
              onAssignCoordinator={handleAssignCoordinator}
            />
          </div>
        );
      case 'generalReport':
        return (
          <div className="animate-fade-in">
            <div className="flex justify-start mb-6">
              <Button onClick={() => setCurrentView('menu')} variant="secondary">
                  &larr; Volver al Menú
              </Button>
            </div>
            <GeneralReport
              courses={courses}
              appData={appData}
              coordinators={coordinators}
            />
          </div>
        );
      case 'menu':
      default:
        return <MainMenu onNavigate={setCurrentView} />;
    }
  };

  return (
    <div className="min-h-screen">
      <Header />
      <main className="container mx-auto p-4 sm:p-6">
        {renderContent()}
      </main>
      <footer className="text-center p-4 mt-8 text-slate-500 text-sm">
        <p>Creado para los educadores de la Escuela José Ingenieros.</p>
      </footer>
    </div>
  );
};

export default App;