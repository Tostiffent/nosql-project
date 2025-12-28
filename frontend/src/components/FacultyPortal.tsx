import React, { useEffect, useState } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import { BookOpen, Users, Bell, Plus, CheckCircle, XCircle } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import {
  fetchFacultyDashboard,
  fetchStudents,
  FacultyDashboardData,
  Student,
  postAnnouncement,
  enrolStudent,
  markAttendance,
} from "../api";

interface FacultyPortalProps {
  currentView: string;
}

const FacultyPortal: React.FC<FacultyPortalProps> = ({ currentView }) => {
  const { user } = useAuth();
  const [data, setData] = useState<FacultyDashboardData | null>(null);
  const [allStudents, setAllStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [attendanceMonth, setAttendanceMonth] = useState<Date>(new Date());

  // Form states
  const [announcementMessage, setAnnouncementMessage] = useState("");
  const [selectedSubjectForAnnouncement, setSelectedSubjectForAnnouncement] = useState("");
  const [selectedSubjectForEnrol, setSelectedSubjectForEnrol] = useState("");
  const [selectedStudentForEnrol, setSelectedStudentForEnrol] = useState("");
  const [selectedStudentForAttendance, setSelectedStudentForAttendance] = useState("");
  const [selectedSubjectForAttendance, setSelectedSubjectForAttendance] = useState("");
  const [posting, setPosting] = useState(false);
  const [enrolling, setEnrolling] = useState(false);
  const [markingAttendance, setMarkingAttendance] = useState(false);
  const [attendanceDate, setAttendanceDate] = useState<string>(
    () => new Date().toISOString().slice(0, 10)
  );

  useEffect(() => {
    if (!user) return;
    setLoading(true);
    setError(null);
    Promise.all([fetchFacultyDashboard(user.id), fetchStudents()])
      .then(([dashData, stuData]) => {
        setData(dashData);
        setAllStudents(stuData);
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [user]);

  const handlePostAnnouncement = async () => {
    if (!user || !selectedSubjectForAnnouncement || !announcementMessage.trim()) return;
    setPosting(true);
    try {
      await postAnnouncement(user.id, selectedSubjectForAnnouncement, announcementMessage);
      alert("Announcement posted successfully!");
      setAnnouncementMessage("");
      setSelectedSubjectForAnnouncement("");
      // Refresh data
      const dashData = await fetchFacultyDashboard(user.id);
      setData(dashData);
    } catch (err: any) {
      alert("Error: " + err.message);
    } finally {
      setPosting(false);
    }
  };

  const handleEnrolStudent = async () => {
    if (!user || !selectedSubjectForEnrol || !selectedStudentForEnrol) return;
    setEnrolling(true);
    try {
      await enrolStudent(user.id, selectedStudentForEnrol, selectedSubjectForEnrol);
      alert("Student enrolled successfully!");
      setSelectedSubjectForEnrol("");
      setSelectedStudentForEnrol("");
      // Refresh data
      const dashData = await fetchFacultyDashboard(user.id);
      setData(dashData);
    } catch (err: any) {
      alert("Error: " + err.message);
    } finally {
      setEnrolling(false);
    }
  };

  const handleMarkAttendance = async (
    studentId: string,
    subjectId: string,
    present: boolean
  ) => {
    if (!user) return;
    setMarkingAttendance(true);
    try {
      await markAttendance(user.id, studentId, subjectId, present, attendanceDate);
      alert(`Marked ${present ? "present" : "absent"} successfully!`);
      // Refresh data
      const dashData = await fetchFacultyDashboard(user.id);
      setData(dashData);
    } catch (err: any) {
      alert("Error: " + err.message);
    } finally {
      setMarkingAttendance(false);
    }
  };

  if (loading) return <div className="loading-state">Loading...</div>;
  if (error) return <div className="error-state">Error: {error}</div>;
  if (!data) return <div className="error-state">No data available</div>;

  // Dashboard view
  if (currentView === "dashboard") {
    const studentsBySubject = data.studentsBySubject || {};
    const announcementsBySubject: Record<string, any[]> = (data as any)
      .announcementsBySubject || {};

    const totalStudents = Object.values(studentsBySubject).reduce(
      (sum, arr: any[]) => sum + arr.length,
      0
    );

    return (
      <div className="portal-content">
        <div className="portal-header">
          <h1>Welcome, {data.faculty.name}!</h1>
          <p className="portal-subtitle">{data.faculty.department}</p>
        </div>

        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon subjects">
              <BookOpen size={24} />
            </div>
            <div className="stat-info">
              <h3>{data.subjects.length}</h3>
              <p>Subjects Teaching</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon students">
              <Users size={24} />
            </div>
            <div className="stat-info">
              <h3>{totalStudents}</h3>
              <p>Total Students</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon announcements">
              <Bell size={24} />
            </div>
            <div className="stat-info">
              <h3>
                {Object.values(announcementsBySubject).reduce(
                  (sum, arr: any[]) => sum + arr.length,
                  0
                )}
              </h3>
              <p>Announcements Posted</p>
            </div>
          </div>
        </div>

        <div className="subjects-overview">
          <h3 className="section-title">My Subjects</h3>
          <div className="subjects-grid">
            {data.subjects.map((sub) => {
              const studentCount = data.studentsBySubject[sub.subjectId]?.length || 0;
              return (
                <div key={sub.subjectId} className="subject-card-v2">
                  <div className="subject-header">
                    <BookOpen size={24} />
                    <span className="semester-tag">Sem {sub.semester}</span>
                  </div>
                  <h3>{sub.name}</h3>
                  <div className="subject-stats">
                    <div className="subject-stat">
                      <Users size={16} />
                      <span>{studentCount} students</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // Subjects view
  if (currentView === "subjects") {
    return (
      <div className="portal-content">
        <div className="portal-header">
          <h1>My Subjects</h1>
          <p className="portal-subtitle">Manage subjects and enrolled students</p>
        </div>

        {data.subjects.map((sub) => {
          const students = data.studentsBySubject[sub.subjectId] || [];
          return (
            <div key={sub.subjectId} className="subject-detail-card">
              <div className="subject-detail-header">
                <div>
                  <h3>{sub.name}</h3>
                  <p className="subject-meta">
                    Semester {sub.semester} • {students.length} students enrolled
                  </p>
                </div>
              </div>

              {students.length === 0 ? (
                <p className="no-data">No students enrolled yet</p>
              ) : (
                <div className="students-table">
                  <table>
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>USN</th>
                        <th>Semester</th>
                        <th>Attendance</th>
                      </tr>
                    </thead>
                    <tbody>
                      {students.map((s) => (
                        <tr key={s.studentId}>
                          <td>{s.name}</td>
                          <td>{s.usn}</td>
                          <td>Sem {s.semester}</td>
                          <td>
                            {s.attendance ? (
                              <span className="attendance-badge">
                                {s.attendance.present}/{s.attendance.total} (
                                {s.attendance.percentage}%)
                              </span>
                            ) : (
                              <span className="no-data-inline">Not marked</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          );
        })}
      </div>
    );
  }

  // Students view
  if (currentView === "students") {
    return (
      <div className="portal-content">
        <div className="portal-header">
          <h1>Student Management</h1>
          <p className="portal-subtitle">Enrol students to subjects</p>
        </div>

        <div className="enrol-form-card">
          <h3>
            <Plus size={20} /> Enrol Student to Subject
          </h3>
          <div className="form-row">
            <div className="form-group">
              <label>Select Subject</label>
              <select
                className="form-select"
                value={selectedSubjectForEnrol}
                onChange={(e) => setSelectedSubjectForEnrol(e.target.value)}
              >
                <option value="">-- Choose Subject --</option>
                {data.subjects.map((sub) => (
                  <option key={sub.subjectId} value={sub.subjectId}>
                    {sub.name} (Sem {sub.semester})
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Select Student</label>
              <select
                className="form-select"
                value={selectedStudentForEnrol}
                onChange={(e) => setSelectedStudentForEnrol(e.target.value)}
              >
                <option value="">-- Choose Student --</option>
                {allStudents.map((stu) => (
                  <option key={stu.studentId} value={stu.studentId}>
                    {stu.name} ({stu.usn})
                  </option>
                ))}
              </select>
            </div>

            <button
              className="form-button"
              onClick={handleEnrolStudent}
              disabled={
                enrolling || !selectedSubjectForEnrol || !selectedStudentForEnrol
              }
            >
              {enrolling ? "Enrolling..." : "Enrol Student"}
            </button>
          </div>
        </div>

        <div className="all-students-list">
          <h3 className="section-title">All Students</h3>
          <div className="students-table">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>USN</th>
                  <th>Semester</th>
                  <th>Email</th>
                </tr>
              </thead>
              <tbody>
                {allStudents.map((s) => (
                  <tr key={s.studentId}>
                    <td>{s.name}</td>
                    <td>{s.usn}</td>
                    <td>Sem {s.semester}</td>
                    <td>{s.email}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  }

  // Attendance view
  if (currentView === "attendance") {
    const studentsBySubject = data.studentsBySubject || {};

    // Build a map of unique students that this faculty actually teaches,
    // along with the subjects each student is enrolled in for this faculty.
    const studentAttendanceMap: Record<
      string,
      {
        studentId: string;
        name: string;
        usn: string;
        semester: number | string;
        subjects: { subjectId: string; name: string; semester: number | string }[];
      }
    > = {};

    Object.entries(studentsBySubject).forEach(([subjectId, students]) => {
      const subject = data.subjects.find((s) => s.subjectId === subjectId);
      if (!subject) return;

      (students as any[]).forEach((stu) => {
        if (!studentAttendanceMap[stu.studentId]) {
          studentAttendanceMap[stu.studentId] = {
            studentId: stu.studentId,
            name: stu.name,
            usn: stu.usn,
            semester: stu.semester,
            subjects: [],
          };
        }
        // Avoid duplicate subject entries
        if (
          !studentAttendanceMap[stu.studentId].subjects.some(
            (sub) => sub.subjectId === subject.subjectId
          )
        ) {
          studentAttendanceMap[stu.studentId].subjects.push({
            subjectId: subject.subjectId,
            name: subject.name,
            semester: subject.semester,
          });
        }
      });
    });

    const facultyStudents = Object.values(studentAttendanceMap);
    const subjectsForSelectedStudent =
      studentAttendanceMap[selectedStudentForAttendance]?.subjects || [];

    const year = attendanceMonth.getFullYear();
    const month = attendanceMonth.getMonth();
    const firstDay = new Date(year, month, 1);
    const firstWeekday = firstDay.getDay(); // 0 = Sunday
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    const weeks: (number | null)[][] = [];
    let currentDay = 1 - firstWeekday;
    while (currentDay <= daysInMonth) {
      const week: (number | null)[] = [];
      for (let i = 0; i < 7; i++) {
        if (currentDay < 1 || currentDay > daysInMonth) {
          week.push(null);
        } else {
          week.push(currentDay);
        }
        currentDay++;
      }
      weeks.push(week);
    }

    const formatDateKey = (d: number) =>
      `${year}-${String(month + 1).padStart(2, "0")}-${String(d).padStart(2, "0")}`;

    return (
      <div className="portal-content">
        <div className="portal-header">
          <h1>Mark Attendance</h1>
          <p className="portal-subtitle">
            Select a student and one of their subjects to mark attendance
          </p>
        </div>

        <div className="enrol-form-card" style={{ marginBottom: 24 }}>
          <h3>Attendance Details</h3>
          <div className="form-row">
            <div className="form-group">
              <label>Select Student</label>
              <select
                className="form-select"
                value={selectedStudentForAttendance}
                onChange={(e) => {
                  setSelectedStudentForAttendance(e.target.value);
                  // Reset subject when student changes
                  setSelectedSubjectForAttendance("");
                }}
              >
                <option value="">-- Choose Student --</option>
                {facultyStudents.map((stu) => (
                  <option key={stu.studentId} value={stu.studentId}>
                    {stu.name} ({stu.usn}) - Sem {stu.semester}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Select Subject</label>
              <select
                className="form-select"
                value={selectedSubjectForAttendance}
                onChange={(e) => setSelectedSubjectForAttendance(e.target.value)}
                disabled={!selectedStudentForAttendance}
              >
                <option value="">
                  {selectedStudentForAttendance
                    ? "-- Choose Subject --"
                    : "Select a student first"}
                </option>
                {subjectsForSelectedStudent.map((sub) => (
                  <option key={sub.subjectId} value={sub.subjectId}>
                    {sub.name} (Sem {sub.semester})
                  </option>
                ))}
              </select>
            </div>

          </div>

          <div className="form-row" style={{ marginTop: 16 }}>
            <button
              className="attendance-btn present"
              onClick={() =>
                selectedStudentForAttendance &&
                selectedSubjectForAttendance &&
                handleMarkAttendance(
                  selectedStudentForAttendance,
                  selectedSubjectForAttendance,
                  true
                )
              }
              disabled={
                markingAttendance ||
                !selectedStudentForAttendance ||
                !selectedSubjectForAttendance
              }
            >
              <CheckCircle size={16} />
              Mark Present
            </button>
            <button
              className="attendance-btn absent"
              onClick={() =>
                selectedStudentForAttendance &&
                selectedSubjectForAttendance &&
                handleMarkAttendance(
                  selectedStudentForAttendance,
                  selectedSubjectForAttendance,
                  false
                )
              }
              disabled={
                markingAttendance ||
                !selectedStudentForAttendance ||
                !selectedSubjectForAttendance
              }
            >
              <XCircle size={16} />
              Mark Absent
            </button>
          </div>
        </div>

        <div className="chart-card">
          <h3 className="chart-title">Attendance Calendar</h3>
          <div className="attendance-calendar-header">
            <button
              className="form-button"
              style={{ padding: "6px 12px", fontSize: 12 }}
              onClick={() =>
                setAttendanceMonth(
                  new Date(year, month - 1, 1)
                )
              }
            >
              ◀
            </button>
            <span className="calendar-month-label">
              {attendanceMonth.toLocaleString("default", {
                month: "long",
                year: "numeric",
              })}
            </span>
            <button
              className="form-button"
              style={{ padding: "6px 12px", fontSize: 12 }}
              onClick={() =>
                setAttendanceMonth(
                  new Date(year, month + 1, 1)
                )
              }
            >
              ▶
            </button>
          </div>
          <div className="attendance-calendar-grid">
            {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
              <div key={d} className="calendar-cell calendar-header-cell">
                {d}
              </div>
            ))}
            {weeks.map((week, wi) =>
              week.map((day, di) => {
                if (!day) {
                  return (
                    <div key={`${wi}-${di}`} className="calendar-cell empty-cell" />
                  );
                }
                const key = formatDateKey(day);
                const isSelected = key === attendanceDate;
                const statusClass = isSelected ? "present-day" : "no-status";
                return (
                  <button
                    key={`${wi}-${di}`}
                    className={`calendar-cell ${statusClass}`}
                    type="button"
                    onClick={() => setAttendanceDate(key)}
                  >
                    <span className="calendar-date">{day}</span>
                  </button>
                );
              })
            )}
          </div>
          <div className="calendar-legend">
            <span className="legend-item">
              <span className="legend-color present" /> Selected date
            </span>
          </div>
        </div>
      </div>
    );
  }

  // Announcements view
  if (currentView === "announcements") {
    const announcementsBySubject: Record<string, any[]> = (data as any)
      .announcementsBySubject || {};

    return (
      <div className="portal-content">
        <div className="portal-header">
          <h1>Announcements</h1>
          <p className="portal-subtitle">Post announcements to your subjects</p>
        </div>

        <div className="announcement-form-card">
          <h3>
            <Bell size={20} /> Post New Announcement
          </h3>
          <div className="form-group">
            <label>Select Subject</label>
            <select
              className="form-select"
              value={selectedSubjectForAnnouncement}
              onChange={(e) => setSelectedSubjectForAnnouncement(e.target.value)}
            >
              <option value="">-- Choose Subject --</option>
              {data.subjects.map((sub) => (
                <option key={sub.subjectId} value={sub.subjectId}>
                  {sub.name} (Sem {sub.semester})
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Message</label>
            <textarea
              className="form-textarea"
              rows={4}
              placeholder="Enter your announcement message..."
              value={announcementMessage}
              onChange={(e) => setAnnouncementMessage(e.target.value)}
            />
          </div>

          <button
            className="form-button"
            onClick={handlePostAnnouncement}
            disabled={
              posting || !selectedSubjectForAnnouncement || !announcementMessage.trim()
            }
          >
            {posting ? "Posting..." : "Post Announcement"}
          </button>
        </div>

        <div className="posted-announcements">
          <h3 className="section-title">Posted Announcements</h3>
          {Object.entries(announcementsBySubject).map(([subjectId, announcements]) => {
            const subject = data.subjects.find((s) => s.subjectId === subjectId);
            return (
              <div key={subjectId} className="announcements-section">
                <h4 className="announcements-subject-title">
                  {subject?.name || "Unknown Subject"}
                </h4>
                {announcements.length === 0 ? (
                  <p className="no-data">No announcements yet</p>
                ) : (
                  announcements.map((ann, idx) => (
                    <div key={idx} className="announcement-card">
                      <div className="announcement-header">
                        <span className="announcement-time">
                          {new Date(ann.timestamp).toLocaleString()}
                        </span>
                      </div>
                      <p className="announcement-message">{ann.message}</p>
                    </div>
                  ))
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // Analytics view
  if (currentView === "analytics") {
    const attendanceData = data.subjects.map((sub) => {
      const students = data.studentsBySubject[sub.subjectId] || [];
      const totalStudents = students.length;
      const studentsWithAttendance = students.filter((s) => s.attendance);
      const avgAttendance =
        studentsWithAttendance.length > 0
          ? Math.round(
              studentsWithAttendance.reduce(
                (sum, s) => sum + (s.attendance?.percentage || 0),
                0
              ) / studentsWithAttendance.length
            )
          : 0;

      return {
        name: sub.name.length > 15 ? sub.name.substring(0, 15) + "..." : sub.name,
        students: totalStudents,
        avgAttendance,
      };
    });

    return (
      <div className="portal-content">
        <div className="portal-header">
          <h1>Analytics</h1>
          <p className="portal-subtitle">Overview of student performance and attendance</p>
        </div>

        <div className="chart-card">
          <h3 className="chart-title">Students per Subject</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={attendanceData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="name" stroke="#6b7280" fontSize={12} />
              <YAxis stroke="#6b7280" fontSize={12} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#fff",
                  border: "1px solid #e5e7eb",
                  borderRadius: "8px",
                }}
              />
              <Legend />
              <Bar dataKey="students" fill="#3b82f6" name="Students Enrolled" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-card">
          <h3 className="chart-title">Average Attendance by Subject</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={attendanceData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis dataKey="name" stroke="#6b7280" fontSize={12} />
              <YAxis stroke="#6b7280" fontSize={12} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#fff",
                  border: "1px solid #e5e7eb",
                  borderRadius: "8px",
                }}
              />
              <Legend />
              <Bar dataKey="avgAttendance" fill="#10b981" name="Avg Attendance %" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    );
  }

  return <div className="portal-content">Select a view from the sidebar</div>;
};

export default FacultyPortal;

