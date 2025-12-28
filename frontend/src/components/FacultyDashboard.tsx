import React, { useEffect, useState } from "react";
import {
  Faculty,
  FacultyDashboardData,
  Subject,
  fetchFacultyDashboard,
  postAnnouncement,
  enrolStudentInSubject,
  markAttendance,
  Student,
} from "../api";

interface FacultyDashboardProps {
  faculty: Faculty[];
  selectedFacultyId: string | null;
  onSelectFaculty: (id: string | null) => void;
}

const FacultyDashboard: React.FC<FacultyDashboardProps> = ({
  faculty,
  selectedFacultyId,
  onSelectFaculty
}) => {
  const [data, setData] = useState<FacultyDashboardData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [subjectId, setSubjectId] = useState<string>("");
  const [message, setMessage] = useState("");
  const [posting, setPosting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [allStudents, setAllStudents] = useState<Student[]>([]);
  const [enrolStudentId, setEnrolStudentId] = useState<string>("");
  const [enrolSubjectId, setEnrolSubjectId] = useState<string>("");

  const formatSemester = (sem: unknown) => {
    if (sem && typeof sem === "object" && "low" in (sem as any)) {
      return (sem as any).low;
    }
    return sem as number | string;
  };

  useEffect(() => {
    const load = async () => {
      if (!selectedFacultyId) {
        setData(null);
        return;
      }
      try {
        setLoading(true);
        setError(null);
        const dashboard = await fetchFacultyDashboard(selectedFacultyId);
        setData(dashboard);
        setSubjectId(dashboard.subjects[0]?.subjectId ?? "");
        setEnrolSubjectId(dashboard.subjects[0]?.subjectId ?? "");
      } catch (err) {
        setError("Failed to load faculty dashboard.");
      } finally {
        setLoading(false);
      }
    };

    void load();
  }, [selectedFacultyId]);

  // Load all students once for enrolment dropdown
  useEffect(() => {
    const loadStudents = async () => {
      if (allStudents.length > 0) return;
      try {
        const res = await fetch("/api/students");
        if (!res.ok) return;
        const json = (await res.json()) as { students: Student[] };
        setAllStudents(json.students);
      } catch {
        // ignore, enrolment dropdown will just be empty
      }
    };
    void loadStudents();
  }, [allStudents.length]);

  const handlePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFacultyId || !subjectId || !message.trim()) return;

    try {
      setPosting(true);
      setFeedback(null);
      await postAnnouncement(selectedFacultyId, subjectId, message.trim());
      setMessage("");
      setFeedback("Announcement posted successfully. Students will see it instantly.");
    } catch (err) {
      setFeedback("Failed to post announcement. Please try again.");
    } finally {
      setPosting(false);
    }
  };

  const handleEnrol = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFacultyId || !enrolStudentId || !enrolSubjectId) return;
    try {
      setPosting(true);
      setFeedback(null);
      await enrolStudentInSubject(
        selectedFacultyId,
        enrolStudentId,
        enrolSubjectId
      );
      setFeedback("Student enrolled to subject. Reload faculty dashboard to refresh list.");
    } catch {
      setFeedback("Failed to enrol student. Please check selections.");
    } finally {
      setPosting(false);
    }
  };

  const handleMarkAttendance = async (
    subjectIdForStudent: string,
    studentId: string,
    status: "present" | "absent"
  ) => {
    if (!selectedFacultyId) return;
    try {
      await markAttendance(selectedFacultyId, studentId, subjectIdForStudent, status);
      // For simplicity, ask user to reload dashboard to see updated numbers
      setFeedback("Attendance marked. Reload faculty dashboard to see updated counts.");
    } catch {
      setFeedback("Failed to mark attendance.");
    }
  };

  const renderSubjectRow = (subject: Subject) => {
    const students =
      data?.studentsBySubject[subject.subjectId] || [];

    return (
      <div key={subject.subjectId} className="subject-row card">
        <div className="subject-row-header">
          <h3 className="card-title">
            {subject.name}{" "}
            <span className="tag">Sem {formatSemester(subject.semester)}</span>
          </h3>
          <span className="pill">
            {students.length} student{students.length === 1 ? "" : "s"}
          </span>
        </div>
        {students.length === 0 ? (
          <p className="muted-text">No students enrolled yet.</p>
        ) : (
          <ul className="student-list">
            {students.map((s) => (
              <li key={s.studentId} className="student-item">
                <span className="student-name">{s.name}</span>
                <span className="student-meta">
                  {s.usn} • Sem {formatSemester(s.semester)}{" "}
                  {s.attendance && (
                    <>• {s.attendance.present}/{s.attendance.total} ({s.attendance.percentage}%)</>
                  )}
                </span>
                <span className="student-meta">
                  <button
                    type="button"
                    className="secondary-button"
                    style={{ padding: "0.15rem 0.6rem", fontSize: "0.75rem" }}
                    onClick={() =>
                      handleMarkAttendance(subject.subjectId, s.studentId, "present")
                    }
                  >
                    Present
                  </button>
                  <button
                    type="button"
                    className="secondary-button"
                    style={{ padding: "0.15rem 0.6rem", fontSize: "0.75rem", marginLeft: "0.35rem" }}
                    onClick={() =>
                      handleMarkAttendance(subject.subjectId, s.studentId, "absent")
                    }
                  >
                    Absent
                  </button>
                </span>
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
        <h2 className="card-title">Faculty Dashboard</h2>
        <label className="field-label" htmlFor="faculty-select">
          Select faculty
        </label>
        <select
          id="faculty-select"
          className="select-input"
          value={selectedFacultyId ?? ""}
          onChange={(e) =>
            onSelectFaculty(e.target.value || null)
          }
        >
          <option value="">Choose a faculty…</option>
          {faculty.map((f) => (
            <option key={f.facultyId} value={f.facultyId}>
              {f.name} ({f.department})
            </option>
          ))}
        </select>
        <p className="hint-text">
          We query Neo4j to find all subjects taught by this faculty and the students
          connected to those subjects.
        </p>
      </div>

      <div className="content-column">
        {loading && <p className="muted-text">Loading dashboard…</p>}
        {error && <p className="error-text">{error}</p>}

        {!loading && !data && (
          <p className="muted-text">
            Choose a faculty member from the left to view their teaching network.
          </p>
        )}

        {data && (
          <>
            <div className="card profile-card">
              <h2 className="card-title">{data.faculty.name}</h2>
              <p className="card-text">
                Department: <strong>{data.faculty.department}</strong>
              </p>
            </div>

            <h2 className="section-heading">Subjects & Enrolled Students</h2>
            <div className="subject-column">
              {data.subjects.map(renderSubjectRow)}
            </div>

            <h2 className="section-heading">Post Announcement</h2>
            <form className="card form-card" onSubmit={handlePost}>
              <div className="form-row">
                <label className="field-label" htmlFor="subject-select">
                  Subject
                </label>
                <select
                  id="subject-select"
                  className="select-input"
                  value={subjectId}
                  onChange={(e) => setSubjectId(e.target.value)}
                >
                  <option value="">Choose subject…</option>
                  {data.subjects.map((sub) => (
                    <option
                      key={sub.subjectId}
                      value={sub.subjectId}
                    >
                      {sub.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-row">
                <label className="field-label" htmlFor="message">
                  Announcement
                </label>
                <textarea
                  id="message"
                  className="text-input"
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="E.g., IA1 on Monday, assignment deadline, lab cancelled, etc."
                />
              </div>
              <button
                type="submit"
                className="primary-button"
                disabled={posting || !subjectId || !message.trim()}
              >
                {posting ? "Posting…" : "Post Announcement"}
              </button>
            </form>

            <h2 className="section-heading">Enrol Student to Subject</h2>
            <form className="card form-card" onSubmit={handleEnrol}>
              <div className="form-row">
                <label className="field-label" htmlFor="enrol-subject-select">
                  Subject
                </label>
                <select
                  id="enrol-subject-select"
                  className="select-input"
                  value={enrolSubjectId}
                  onChange={(e) => setEnrolSubjectId(e.target.value)}
                >
                  <option value="">Choose subject…</option>
                  {data.subjects.map((sub) => (
                    <option key={sub.subjectId} value={sub.subjectId}>
                      {sub.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-row">
                <label className="field-label" htmlFor="enrol-student-select">
                  Student
                </label>
                <select
                  id="enrol-student-select"
                  className="select-input"
                  value={enrolStudentId}
                  onChange={(e) => setEnrolStudentId(e.target.value)}
                >
                  <option value="">Choose student…</option>
                  {allStudents.map((s) => (
                    <option key={s.studentId} value={s.studentId}>
                      {s.name} ({s.usn})
                    </option>
                  ))}
                </select>
              </div>
              <button
                type="submit"
                className="primary-button"
                disabled={posting || !enrolSubjectId || !enrolStudentId}
              >
                {posting ? "Enrolling…" : "Enrol Student"}
              </button>
            </form>

            {feedback && (
              <p className="hint-text" aria-live="polite">
                {feedback}
              </p>
            )}
          </>
        )}
      </div>
    </section>
  );
};

export default FacultyDashboard;


