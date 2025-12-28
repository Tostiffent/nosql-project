import React, { useEffect, useState } from "react";
import {
  Student,
  Subject,
  StudentDashboardData,
  fetchStudentDashboard
} from "../api";

interface StudentDashboardProps {
  students: Student[];
  selectedStudentId: string | null;
  onSelectStudent: (id: string | null) => void;
}

const StudentDashboard: React.FC<StudentDashboardProps> = ({
  students,
  selectedStudentId,
  onSelectStudent
}) => {
  const [data, setData] = useState<StudentDashboardData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const formatSemester = (sem: unknown) => {
    if (sem && typeof sem === "object" && "low" in (sem as any)) {
      return (sem as any).low;
    }
    return sem as number | string;
  };

  useEffect(() => {
    const load = async () => {
      if (!selectedStudentId) {
        setData(null);
        return;
      }
      try {
        setLoading(true);
        setError(null);
        const dashboard = await fetchStudentDashboard(selectedStudentId);
        setData(dashboard);
      } catch (err) {
        setError("Failed to load student dashboard.");
      } finally {
        setLoading(false);
      }
    };

    void load();
  }, [selectedStudentId]);

  // Auto-select first student when entering the dashboard so data appears immediately
  useEffect(() => {
    if (!selectedStudentId && students.length > 0) {
      onSelectStudent(students[0].studentId);
    }
  }, [students, selectedStudentId, onSelectStudent]);

  const renderSubjectCard = (subject: Subject) => {
    const announcements =
      data?.announcementsBySubject[subject.subjectId] || [];
    const attendance = data?.attendanceBySubject[subject.subjectId];

    return (
      <div key={subject.subjectId} className="subject-card card">
        <h3 className="card-title">
          {subject.name}{" "}
          <span className="tag">Sem {formatSemester(subject.semester)}</span>
        </h3>
        {attendance ? (
          <p className="card-text">
            Attendance:{" "}
            <strong>
              {attendance.present}/{attendance.total} ({attendance.percentage}
              %)
            </strong>
          </p>
        ) : (
          <p className="card-text muted-text">Attendance not marked yet.</p>
        )}
        {announcements.length === 0 ? (
          <p className="muted-text">No announcements yet for this subject.</p>
        ) : (
          <ul className="announcement-list">
            {announcements.map((ann, index) => (
              <li key={index} className="announcement-item">
                <div className="announcement-message">{ann.message}</div>
                <div className="announcement-meta">
                  <span>By {ann.facultyName}</span>
                  <span>•</span>
                  <span>{new Date(ann.timestamp).toLocaleString()}</span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    );
  };

  return (
    <section className="grid-layout">
      <div className="card sidebar-card">
        <h2 className="card-title">Student Dashboard</h2>
        <label className="field-label" htmlFor="student-select">
          Select student
        </label>
        <select
          id="student-select"
          className="select-input"
          value={selectedStudentId ?? ""}
          onChange={(e) =>
            onSelectStudent(e.target.value || null)
          }
        >
          <option value="">Choose a student…</option>
          {students.map((s) => (
            <option key={s.studentId} value={s.studentId}>
              {s.name} ({s.usn})
            </option>
          ))}
        </select>
        <p className="hint-text">
          When you select a student, we query Neo4j for all subjects and announcements
          connected to them.
        </p>
      </div>

      <div className="content-column">
        {loading && <p className="muted-text">Loading dashboard…</p>}
        {error && <p className="error-text">{error}</p>}

        {!loading && !data && (
          <p className="muted-text">
            Choose a student from the left to view their graph-based dashboard.
          </p>
        )}

        {data && (
          <>
            <div className="card profile-card">
              <h2 className="card-title">{data.student.name}</h2>
              <p className="card-text">
                USN: <strong>{data.student.usn}</strong> • Semester:{" "}
                <strong>{formatSemester(data.student.semester)}</strong>
              </p>
              <p className="card-text">Email: {data.student.email}</p>
            </div>

            <h2 className="section-heading">Enrolled Subjects & Announcements</h2>
            <div className="subject-grid">
              {data.subjects.map(renderSubjectCard)}
            </div>
          </>
        )}
      </div>
    </section>
  );
};

export default StudentDashboard;


