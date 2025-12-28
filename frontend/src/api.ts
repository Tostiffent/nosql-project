import axios from "axios";

const api = axios.create({
  baseURL: "/api"
});

export interface Student {
  studentId: string;
  name: string;
  usn: string;
  semester: number;
  email: string;
}

export interface Faculty {
  facultyId: string;
  name: string;
  department: string;
}

export interface Subject {
  subjectId: string;
  name: string;
  semester: number;
}

export interface StudentDashboardData {
  student: Student;
  subjects: Subject[];
  announcementsBySubject: Record<
    string,
    {
      subjectId: string;
      subjectName: string;
      message: string;
      timestamp: string;
      facultyName: string;
    }[]
  >;
  attendanceBySubject: Record<
    string,
    {
      present: number;
      total: number;
      percentage: number;
    }
  >;
  // Per-day attendance events for calendar view
  attendanceEvents: {
    subjectId: string;
    subjectName: string;
    date: string; // ISO date string
    status: "present" | "absent";
  }[];
}

export interface FacultyDashboardData {
  faculty: Faculty;
  subjects: Subject[];
  studentsBySubject: Record<
    string,
    {
      studentId: string;
      name: string;
      usn: string;
      semester: number | { low: number; high: number };
      attendance: {
        present: number;
        total: number;
        percentage: number;
      } | null;
    }[]
  >;
}

export interface FacultyGraphData {
  faculty: Faculty;
  subjects: Subject[];
  students: Student[];
}

export async function fetchStudents() {
  const res = await api.get<{ students: Student[] }>("/students");
  return res.data.students;
}

export async function fetchStudentDashboard(studentId: string) {
  const res = await api.get<StudentDashboardData>(`/students/${studentId}/dashboard`);
  return res.data;
}

// Enrol a student to a subject (used by FacultyPortal)
export async function enrolStudent(
  facultyId: string,
  studentId: string,
  subjectId: string
) {
  const res = await api.post(`/faculty/${facultyId}/enrol`, {
    studentId,
    subjectId
  });
  return res.data;
}

export async function markAttendance(
  facultyId: string,
  studentId: string,
  subjectId: string,
  present: boolean,
  date: string
) {
  const res = await api.post(`/faculty/${facultyId}/attendance`, {
    studentId,
    subjectId,
    status: present ? "present" : "absent",
    date,
  });
  return res.data as {
    attendance: { id: string; present: number; total: number; percentage: number };
  };
}

export async function fetchFaculty() {
  const res = await api.get<{ faculty: Faculty[] }>("/faculty");
  return res.data.faculty;
}

export async function fetchFacultyDashboard(facultyId: string) {
  const res = await api.get<FacultyDashboardData>(`/faculty/${facultyId}/dashboard`);
  return res.data;
}

export async function postAnnouncement(
  facultyId: string,
  subjectId: string,
  message: string
) {
  const res = await api.post(`/faculty/${facultyId}/announcements`, {
    subjectId,
    message
  });
  return res.data;
}

export async function fetchFacultyGraph(facultyId: string) {
  const res = await api.get<FacultyGraphData>(`/graph/faculty/${facultyId}/students`);
  return res.data;
}


