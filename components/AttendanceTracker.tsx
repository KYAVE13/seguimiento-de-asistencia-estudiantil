import React, { useState, useMemo } from 'react';
import type { Course, AttendanceRecord, AttendanceStatus, Student } from '../types';
import Button from './Button';
import Card from './Card';

interface AttendanceTrackerProps {
  course: Course;
  records: AttendanceRecord[];
  onSaveAttendance: (newRecords: AttendanceRecord[]) => void;
}

const AttendanceTracker: React.FC<AttendanceTrackerProps> = ({ course, records, onSaveAttendance }) => {
  const today = new Date().toISOString().split('T')[0];
  const [selectedDate, setSelectedDate] = useState(today);
  const [isSaving, setIsSaving] = useState(false);
  
  const initialDailyAttendance = useMemo(() => {
    const todaysRecords = records.filter(r => r.date === selectedDate);
    const attendanceMap = new Map<string, AttendanceStatus>();
    todaysRecords.forEach(r => attendanceMap.set(r.studentId, r.status));
    return attendanceMap;
  }, [selectedDate, records]);

  const [dailyAttendance, setDailyAttendance] = useState<Map<string, AttendanceStatus>>(initialDailyAttendance);

  const handleStatusChange = (studentId: string, status: AttendanceStatus) => {
    setDailyAttendance(prev => new Map(prev).set(studentId, status));
  };
  
  const handleSave = () => {
    setIsSaving(true);
    // Simular una operación asíncrona para una mejor UX
    setTimeout(() => {
      const otherDaysRecords = records.filter(r => r.date !== selectedDate);
      const newDailyRecords: AttendanceRecord[] = Array.from(dailyAttendance.entries()).map(([studentId, status]) => ({
        studentId,
        date: selectedDate,
        status,
      }));
      onSaveAttendance([...otherDaysRecords, ...newDailyRecords]);
      alert(`¡Asistencia para ${selectedDate} guardada con éxito!`);
      setIsSaving(false);
    }, 500);
  };

  const isTodayRecorded = useMemo(() => {
    return course.students.every(student => dailyAttendance.has(student.id))
  }, [dailyAttendance, course.students]);
  
  const sortedStudents = useMemo(() =>
    [...course.students].sort((a, b) =>
      a.lastName.localeCompare(b.lastName) || a.firstName.localeCompare(b.firstName)
    ),
  [course.students]);

  return (
    <Card className="animate-fade-in">
      <h3 className="text-2xl font-semibold mb-4 text-slate-200">Tomar Asistencia</h3>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
        <div className="flex items-center gap-4">
          <label htmlFor="attendance-date" className="font-semibold text-slate-300">Fecha:</label>
          <input
            type="date"
            id="attendance-date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value)}
            className="bg-slate-700 border border-slate-600 rounded-md p-2 text-slate-100 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
          />
        </div>
        <Button onClick={handleSave} disabled={dailyAttendance.size === 0} loading={isSaving}>
          {isTodayRecorded ? 'Actualizar Asistencia' : 'Guardar Asistencia'}
        </Button>
      </div>
      
      <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2">
        {sortedStudents.map((student: Student) => (
          <div key={student.id} className="flex flex-col sm:flex-row justify-between items-center bg-slate-700/50 p-3 rounded-md">
            <p className="font-medium text-slate-200 mb-2 sm:mb-0">{student.lastName}, {student.firstName}</p>
            <div className="flex gap-2">
              <Button 
                onClick={() => handleStatusChange(student.id, 'present')} 
                variant={dailyAttendance.get(student.id) === 'present' ? 'success' : 'secondary'}
                className={dailyAttendance.get(student.id) === 'present' ? '' : 'opacity-60'}
                >
                Presente
              </Button>
              <Button 
                onClick={() => handleStatusChange(student.id, 'absent')} 
                variant={dailyAttendance.get(student.id) === 'absent' ? 'danger' : 'secondary'}
                className={dailyAttendance.get(student.id) === 'absent' ? '' : 'opacity-60'}
                >
                Ausente
              </Button>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
};

export default AttendanceTracker;