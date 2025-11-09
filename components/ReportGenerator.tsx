import React, { useState } from 'react';
import type { Course, AttendanceRecord, Coordinator } from '../types';
import useLocalStorage from '../hooks/useLocalStorage';
import Card from './Card';
import Button from './Button';

interface ReportGeneratorProps {
  course: Course;
  records: AttendanceRecord[];
  coordinators: Coordinator[];
}

const ReportGenerator: React.FC<ReportGeneratorProps> = ({ course, records, coordinators }) => {
  const [isGenerating, setIsGenerating] = useState(false);
  const [riskThreshold, setRiskThreshold] = useLocalStorage<number>('attendanceRiskThreshold', 30);

  const atRiskStudents = React.useMemo(() => {
    // Considerar los últimos 15 días únicos con registros.
    const uniqueDates = [...new Set(records.map(r => r.date))].sort().slice(-15);
    const totalDays = uniqueDates.length;

    if (totalDays === 0) return [];

    const assignedCoordinator = coordinators.find(c => c.id === course.coordinatorId);

    const reportData = course.students.map(student => {
      const studentRecords = records.filter(r => r.studentId === student.id && uniqueDates.includes(r.date));
      const absences = studentRecords.filter(r => r.status === 'absent').length;
      const absencePercentage = totalDays > 0 ? (absences / totalDays) * 100 : 0;
      const isAtRisk = absencePercentage >= riskThreshold;

      return {
        ...student,
        absences,
        totalDays,
        absencePercentage,
        isAtRisk,
        assignedCoordinator,
      };
    });

    return reportData
      .filter(student => student.isAtRisk)
      .sort((a, b) => b.absencePercentage - a.absencePercentage);
  }, [course, records, riskThreshold, coordinators]);

  const generatePdfHtml = () => {
    const reportDate = new Date().toLocaleDateString('es-ES', {
      year: 'numeric', month: 'long', day: 'numeric'
    });

    const studentRows = atRiskStudents.map(student => `
      <tr>
        <td>${student.firstName} ${student.lastName}</td>
        <td class="center">${student.absences} de ${student.totalDays}</td>
        <td class="center">${student.absencePercentage.toFixed(1)}%</td>
        <td>${student.assignedCoordinator?.name || 'No asignado'}</td>
      </tr>
    `).join('');

    return `
      <!DOCTYPE html>
      <html lang="es">
      <head>
        <meta charset="UTF-8">
        <title>Reporte de Estudiantes en Riesgo - ${course.name}</title>
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; line-height: 1.6; color: #333; }
          .container { max-width: 800px; margin: 20px auto; padding: 20px; border: 1px solid #ddd; border-radius: 8px; }
          h1, h2, h3 { color: #111; }
          h1 { text-align: center; border-bottom: 2px solid #eee; padding-bottom: 10px; }
          table { width: 100%; border-collapse: collapse; margin-top: 20px; }
          th, td { border: 1px solid #ddd; padding: 12px; text-align: left; }
          th { background-color: #f7f7f7; font-weight: bold; }
          tr:nth-child(even) { background-color: #f9f9f9; }
          .center { text-align: center; }
          .footer { text-align: center; margin-top: 30px; font-size: 0.9em; color: #777; }
        </style>
      </head>
      <body>
        <div class="container">
          <h1>Reporte de Estudiantes en Riesgo</h1>
          <h2>Escuela José Ingenieros</h2>
          <h3>Curso: ${course.name}</h3>
          <p><strong>Fecha del Reporte:</strong> ${reportDate}</p>
          <p><strong>Umbral de Riesgo Aplicado:</strong> ${riskThreshold}% de inasistencias</p>
          
          <table>
            <thead>
              <tr>
                <th>Estudiante</th>
                <th class="center">Inasistencias</th>
                <th class="center">% de Ausencia</th>
                <th>Coordinador Asignado</th>
              </tr>
            </thead>
            <tbody>
              ${studentRows}
            </tbody>
          </table>
          <div class="footer">
            <p>Este reporte identifica a los estudiantes que requieren la activación del protocolo de seguimiento de trayectoria escolar.</p>
          </div>
        </div>
      </body>
      </html>
    `;
  };

  const handlePrint = () => {
    setIsGenerating(true);
    setTimeout(() => {
      const htmlContent = generatePdfHtml();
      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(htmlContent);
        printWindow.document.close();
        printWindow.focus();
        printWindow.print();
      } else {
        alert('Por favor, habilite las ventanas emergentes para imprimir el reporte.');
      }
      setIsGenerating(false);
    }, 500);
  };

  return (
    <Card className="mt-8 animate-fade-in">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
        <div>
          <h3 className="text-2xl font-semibold text-slate-200">Reporte de Estudiantes en Riesgo</h3>
          <div className="flex items-center gap-3 mt-3 text-sm">
            <label htmlFor="risk-threshold" className="font-medium text-slate-300 whitespace-nowrap">Umbral de Riesgo:</label>
            <input
              type="range"
              id="risk-threshold"
              min="1"
              max="100"
              value={riskThreshold}
              onChange={(e) => setRiskThreshold(Number(e.target.value))}
              className="w-36 h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer"
              aria-label="Ajustar umbral de riesgo"
            />
            <span className="font-bold text-indigo-400 w-12 text-center bg-slate-700 rounded-md py-1">{riskThreshold}%</span>
          </div>
        </div>
        <Button 
          onClick={handlePrint} 
          variant="secondary" 
          className="mt-4 sm:mt-0 w-full sm:w-auto" 
          disabled={atRiskStudents.length === 0}
          loading={isGenerating}
        >
          Imprimir / Guardar Reporte (PDF)
        </Button>
      </div>

      {atRiskStudents.length === 0 ? (
        <p className="text-slate-400 text-center py-8">No hay estudiantes en riesgo con un {riskThreshold}% o más de inasistencias.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-700 text-slate-300 uppercase text-sm">
              <tr>
                <th className="p-3">Estudiante</th>
                <th className="p-3 text-center">Inasistencias</th>
                <th className="p-3 text-center">% de Ausencia</th>
                <th className="p-3">Coordinador Asignado</th>
              </tr>
            </thead>
            <tbody>
              {atRiskStudents.map(data => (
                <tr 
                  key={data.id} 
                  className="border-b border-slate-700 bg-rose-900/40"
                >
                  <td className="p-3 font-medium">{data.firstName} {data.lastName}</td>
                  <td className="p-3 text-center text-rose-400 font-bold">{data.absences} / {data.totalDays}</td>
                  <td className="p-3 text-center font-bold">{data.absencePercentage.toFixed(1)}%</td>
                  <td className="p-3 font-medium text-indigo-300">{data.assignedCoordinator?.name || 'No asignado'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Card>
  );
};

export default ReportGenerator;