
export interface Student {
  id: string;
  firstName: string;
  lastName: string;
}

export interface Course {
  id: string;
  name: string;
  year: number;
  students: Student[];
  coordinatorId?: string | null;
}

export type AttendanceStatus = 'present' | 'absent';

export interface AttendanceRecord {
  studentId: string;
  date: string; // YYYY-MM-DD
  status: AttendanceStatus;
}

// This is the main data structure stored in localStorage
export interface AppData {
  [courseId: string]: {
    attendance: AttendanceRecord[];
  };
}

export interface Coordinator {
    id: string;
    name: string;
}