import React from 'react';
import type { Course, AppData, Coordinator } from '../types';
import useLocalStorage from '../hooks/useLocalStorage';
import Card from './Card';
import Button from './Button';

interface GeneralReportProps {
  courses: Course[];
  appData: AppData;
  coordinators: Coordinator[];
}

const GeneralReport: React.FC<GeneralReportProps> = ({ courses, appData, coordinators }) => {
    const [isGenerating, setIsGenerating] = React.useState(false);
    const [riskThreshold, setRiskThreshold] = useLocalStorage<number>('attendanceRiskThreshold', 30);
  
    const reportDataByCourse = React.useMemo(() => {
        return courses.map(course => {
            const courseAttendance = appData[course.id]?.attendance || [];
            const uniqueDatesForCourse = [...new Set(courseAttendance.map(r => r.date))].sort().slice(-15);
            const totalDays = uniqueDatesForCourse.length;

            if (totalDays === 0) {
                return {
                    ...course,
                    atRiskStudents: [],
                    assignedCoordinator: coordinators.find(c => c.id === course.coordinatorId),
                };
            }

            const assignedCoordinator = coordinators.find(c => c.id === course.coordinatorId);

            const atRiskStudents = course.students.map(student => {
                const studentRecords = courseAttendance.filter(r => r.studentId === student.id && uniqueDatesForCourse.includes(r.date));
                const absences = studentRecords.filter(r => r.status === 'absent').length;
                const absencePercentage = totalDays > 0 ? (absences / totalDays) * 100 : 0;
                
                return {
                    ...student,
                    absences,
                    totalDays,
                    absencePercentage,
                    isAtRisk: absencePercentage >= riskThreshold,
                };
            }).filter(student => student.isAtRisk)
              .sort((a, b) => b.absencePercentage - a.absencePercentage);

            return {
                ...course,
                atRiskStudents,
                assignedCoordinator,
            };
        }).filter(course => course.atRiskStudents.length > 0);
    }, [courses, appData, riskThreshold, coordinators]);
    
    const coursesByYear = reportDataByCourse.reduce((acc, course) => {
        const year = course.year;
        if (!acc[year]) {
            acc[year] = [];
        }
        acc[year].push(course);
        return acc;
    }, {} as Record<number, typeof reportDataByCourse>);

    const sortedYears = Object.keys(coursesByYear).map(Number).sort((a, b) => a - b);

    const generatePdfHtml = () => {
        const reportDate = new Date().toLocaleDateString('es-ES', {
            year: 'numeric', month: 'long', day: 'numeric'
        });

        const courseSections = sortedYears.map(year => {
            const coursesInSection = coursesByYear[year].map(course => {
                const studentRows = course.atRiskStudents.map(student => `
                    <tr>
                        <td>${student.firstName} ${student.lastName}</td>
                        <td class="center">${student.absences} de ${student.totalDays}</td>
                        <td class="center">${student.absencePercentage.toFixed(1)}%</td>
                    </tr>
                `).join('');

                return `
                    <div class="course-section">
                        <h4>${course.name}</h4>
                        <p><strong>Coordinador/a:</strong> ${course.assignedCoordinator?.name || 'No asignado'}</p>
                        <table>
                            <thead>
                                <tr>
                                    <th>Estudiante</th>
                                    <th class="center">Inasistencias</th>
                                    <th class="center">% de Ausencia</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${studentRows}
                            </tbody>
                        </table>
                    </div>
                `;
            }).join('');

            return `
                <div class="year-section">
                    <h3>${year}° Año</h3>
                    ${coursesInSection}
                </div>
            `;
        }).join('');

        return `
            <!DOCTYPE html>
            <html lang="es">
            <head>
                <meta charset="UTF-8">
                <title>Informe General de Estudiantes en Riesgo</title>
                <style>
                    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif; line-height: 1.5; color: #333; }
                    .container { max-width: 800px; margin: 20px auto; padding: 20px; }
                    h1, h2, h3, h4 { color: #111; }
                    h1 { text-align: center; border-bottom: 2px solid #eee; padding-bottom: 10px; margin-bottom: 0; }
                    h2 { text-align: center; margin-top: 5px; }
                    .year-section { margin-top: 30px; }
                    .course-section { margin-top: 20px; padding: 15px; border: 1px solid #eee; border-radius: 8px; }
                    table { width: 100%; border-collapse: collapse; margin-top: 15px; }
                    th, td { border: 1px solid #ddd; padding: 10px; text-align: left; }
                    th { background-color: #f7f7f7; font-weight: bold; }
                    .center { text-align: center; }
                    .footer { text-align: center; margin-top: 40px; font-size: 0.9em; color: #777; }
                </style>
            </head>
            <body>
                <div class="container">
                    <h1>Informe General de Estudiantes en Riesgo</h1>
                    <h2>Escuela José Ingenieros</h2>
                    <p style="text-align: center;"><strong>Fecha del Reporte:</strong> ${reportDate}<br><strong>Umbral de Riesgo Aplicado:</strong> ${riskThreshold}% de inasistencias</p>
                    ${courseSections}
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
        <Card>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
                <div>
                    <h2 className="text-3xl font-bold text-slate-100 tracking-tight">Informe General</h2>
                    <p className="text-slate-400 mt-1">Reporte consolidado de estudiantes en riesgo de todos los cursos.</p>
                    <div className="flex items-center gap-3 mt-4 text-sm">
                        <label htmlFor="risk-threshold" className="font-medium text-slate-300 whitespace-nowrap">Umbral de Riesgo:</label>
                        <input
                            type="range" id="risk-threshold" min="1" max="100" value={riskThreshold}
                            onChange={(e) => setRiskThreshold(Number(e.target.value))}
                            className="w-36 h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer"
                            aria-label="Ajustar umbral de riesgo"
                        />
                        <span className="font-bold text-indigo-400 w-12 text-center bg-slate-700 rounded-md py-1">{riskThreshold}%</span>
                    </div>
                </div>
                <Button onClick={handlePrint} variant="secondary" className="mt-4 sm:mt-0 w-full sm:w-auto" disabled={reportDataByCourse.length === 0} loading={isGenerating}>
                    Imprimir / Guardar Reporte (PDF)
                </Button>
            </div>

            {reportDataByCourse.length === 0 ? (
                 <p className="text-slate-400 text-center py-12">No hay estudiantes en riesgo con un {riskThreshold}% o más de inasistencias en toda la escuela.</p>
            ) : (
                <div className="space-y-8">
                    {sortedYears.map(year => (
                        <div key={year}>
                            <h3 className="text-2xl font-bold text-indigo-400 mb-4 pb-2 border-b-2 border-slate-700">{year}° Año</h3>
                            <div className="space-y-6">
                                {coursesByYear[year].map(course => (
                                    <div key={course.id}>
                                        <h4 className="text-xl font-semibold text-slate-200">{course.name}</h4>
                                        <p className="text-sm text-slate-400 mb-3">Coordinador/a: <span className="text-indigo-300">{course.assignedCoordinator?.name || 'No asignado'}</span></p>
                                        <div className="overflow-x-auto">
                                            <table className="w-full text-left">
                                                <thead className="bg-slate-700 text-slate-300 uppercase text-sm">
                                                    <tr>
                                                        <th className="p-3">Estudiante</th>
                                                        <th className="p-3 text-center">Inasistencias</th>
                                                        <th className="p-3 text-center">% de Ausencia</th>
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {course.atRiskStudents.map(data => (
                                                        <tr key={data.id} className="border-b border-slate-700 bg-rose-900/40">
                                                            <td className="p-3 font-medium">{data.firstName} {data.lastName}</td>
                                                            <td className="p-3 text-center text-rose-400 font-bold">{data.absences} / {data.totalDays}</td>
                                                            <td className="p-3 text-center font-bold">{data.absencePercentage.toFixed(1)}%</td>
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </Card>
    );
};
export default GeneralReport;