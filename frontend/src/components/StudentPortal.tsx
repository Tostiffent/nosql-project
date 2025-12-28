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
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { BookOpen, Bell, TrendingUp, Calendar } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { fetchStudentDashboard, StudentDashboardData } from "../api";

interface StudentPortalProps {
  currentView: string;
}

const COLORS = ["#3b82f6", "#8b5cf6", "#ec4899", "#f59e0b", "#10b981"];

const StudentPortal: React.FC<StudentPortalProps> = ({ currentView }) => {
  const { user } = useAuth();
  const [data, setData] = useState<StudentDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentMonth, setCurrentMonth] = useState<Date>(new Date());
   const [selectedSubjectId, setSelectedSubjectId] = useState<string>("");

  useEffect(() => {
    if (!user) return;
    setLoading(true);
    setError(null);
    fetchStudentDashboard(user.id)
      .then(setData)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, [user]);

  if (loading) return <div className="loading-state">Loading...</div>;
  if (error) return <div className="error-state">Error: {error}</div>;
  if (!data) return <div className="error-state">No data available</div>;

  // Prepare chart data
  const attendanceChartData = data.subjects
    .map((sub) => {
      const att = data.attendanceBySubject[sub.subjectId];
      return {
        name: sub.name.length > 15 ? sub.name.substring(0, 15) + "..." : sub.name,
        percentage: att ? att.percentage : 0,
        present: att ? att.present : 0,
        total: att ? att.total : 0,
      };
    })
    .filter((item) => item.total > 0);

  const overallAttendance = attendanceChartData.length > 0
    ? Math.round(
        attendanceChartData.reduce((sum, item) => sum + item.percentage, 0) /
          attendanceChartData.length
      )
    : 0;

  const attendancePieData = [
    { name: "Present", value: overallAttendance },
    { name: "Absent", value: 100 - overallAttendance },
  ];

  // Dashboard view
  if (currentView === "dashboard") {
    return (
      <div className="portal-content">
        <div className="portal-header">
          <h1>Welcome, {data.student.name}!</h1>
          <p className="portal-subtitle">
            {data.student.usn} • Semester {data.student.semester}
          </p>
        </div>

        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon subjects">
              <BookOpen size={24} />
            </div>
            <div className="stat-info">
              <h3>{data.subjects.length}</h3>
              <p>Enrolled Subjects</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon attendance">
              <TrendingUp size={24} />
            </div>
            <div className="stat-info">
              <h3>{overallAttendance}%</h3>
              <p>Overall Attendance</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon announcements">
              <Bell size={24} />
            </div>
            <div className="stat-info">
              <h3>
                {
                  Object.values(data.announcementsBySubject).reduce(
                    (sum, arr) => sum + arr.length,
                    0
                  )
                }
              </h3>
              <p>New Announcements</p>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon semester">
              <Calendar size={24} />
            </div>
            <div className="stat-info">
              <h3>Sem {data.student.semester}</h3>
              <p>Current Semester</p>
            </div>
          </div>
        </div>

        <div className="dashboard-grid">
          <div className="chart-card">
            <h3 className="chart-title">Attendance Overview</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={attendanceChartData}>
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
                <Bar dataKey="percentage" fill="#3b82f6" name="Attendance %" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="chart-card">
            <h3 className="chart-title">Overall Attendance</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={attendancePieData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, value }) => `${name}: ${value}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {attendancePieData.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={index === 0 ? "#10b981" : "#ef4444"}
                    />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="recent-announcements">
          <h3 className="section-title">Recent Announcements</h3>
          {Object.entries(data.announcementsBySubject).slice(0, 3).map(
            ([subjectId, announcements]) =>
              announcements.slice(0, 2).map((ann, idx) => (
                <div key={`${subjectId}-${idx}`} className="announcement-card">
                  <div className="announcement-header">
                    <span className="announcement-subject">{ann.subjectName}</span>
                    <span className="announcement-time">
                      {new Date(ann.timestamp).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="announcement-message">{ann.message}</p>
                  <p className="announcement-author">— {ann.facultyName}</p>
                </div>
              ))
          )}
        </div>
      </div>
    );
  }

  // Attendance view
  if (currentView === "attendance") {
    const effectiveSubjectId =
      selectedSubjectId || (data.subjects[0]?.subjectId ?? "");
    const selectedSubject = data.subjects.find(
      (s) => s.subjectId === effectiveSubjectId
    );

    // Build calendar data from attendance events
    const eventsByDate: Record<
      string,
      { status: "present" | "absent" | "mixed"; subjects: string[] }
    > = {};

    data.attendanceEvents
      .filter((ev) => !effectiveSubjectId || ev.subjectId === effectiveSubjectId)
      .forEach((ev) => {
      const dayKey = ev.date.slice(0, 10); // YYYY-MM-DD
      if (!eventsByDate[dayKey]) {
        eventsByDate[dayKey] = { status: ev.status, subjects: [ev.subjectName] };
      } else {
        const existing = eventsByDate[dayKey];
        if (existing.status !== ev.status) {
          existing.status = "mixed";
        }
        if (!existing.subjects.includes(ev.subjectName)) {
          existing.subjects.push(ev.subjectName);
        }
      }
    });

    const year = currentMonth.getFullYear();
    const month = currentMonth.getMonth();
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
          <h1>My Attendance</h1>
          <p className="portal-subtitle">
            Track your attendance for each subject using the calendar
          </p>
        </div>

        <div className="attendance-summary">
          <div className="attendance-card overall">
            <h3>Overall Attendance</h3>
            <div className="attendance-percentage">{overallAttendance}%</div>
            <p>
              {attendanceChartData.reduce((sum, item) => sum + item.present, 0)} /{" "}
              {attendanceChartData.reduce((sum, item) => sum + item.total, 0)} classes
            </p>
          </div>
        </div>

        <div className="subjects-attendance-list" style={{ marginBottom: 24 }}>
          <h3 className="section-title">Select Subject</h3>
          <div className="subject-pills">
            {data.subjects.map((sub) => {
              const active = sub.subjectId === effectiveSubjectId;
              return (
                <button
                  key={sub.subjectId}
                  className={`subject-pill ${active ? "active" : ""}`}
                  onClick={() => setSelectedSubjectId(sub.subjectId)}
                >
                  {sub.name} <span className="semester-tag">Sem {sub.semester}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="chart-card">
          <h3 className="chart-title">
            Attendance Calendar{" "}
            {selectedSubject ? `- ${selectedSubject.name}` : ""}
          </h3>
          <div className="attendance-calendar-header">
            <button
              className="form-button"
              style={{ padding: "6px 12px", fontSize: 12 }}
              onClick={() =>
                setCurrentMonth(
                  new Date(year, month - 1, 1)
                )
              }
            >
              ◀
            </button>
            <span className="calendar-month-label">
              {currentMonth.toLocaleString("default", {
                month: "long",
                year: "numeric",
              })}
            </span>
            <button
              className="form-button"
              style={{ padding: "6px 12px", fontSize: 12 }}
              onClick={() =>
                setCurrentMonth(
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
                const info = eventsByDate[key];
                let statusClass = "no-status";
                if (info) {
                  if (info.status === "present") statusClass = "present-day";
                  else if (info.status === "absent") statusClass = "absent-day";
                  else statusClass = "mixed-day";
                }
                return (
                  <div key={`${wi}-${di}`} className={`calendar-cell ${statusClass}`}>
                    <span className="calendar-date">{day}</span>
                    {info && (
                      <span className="calendar-dot">
                        {info.status === "present"
                          ? "P"
                          : info.status === "absent"
                          ? "A"
                          : "M"}
                      </span>
                    )}
                  </div>
                );
              })
            )}
          </div>
          <div className="calendar-legend">
            <span className="legend-item">
              <span className="legend-color present" /> Present
            </span>
            <span className="legend-item">
              <span className="legend-color absent" /> Absent
            </span>
            <span className="legend-item">
              <span className="legend-color mixed" /> Mixed
            </span>
          </div>
        </div>

        <div className="subjects-attendance-list">
          {data.subjects.map((sub) => {
            const att = data.attendanceBySubject[sub.subjectId];
            return (
              <div key={sub.subjectId} className="attendance-item">
                <div className="attendance-item-header">
                  <h4>{sub.name}</h4>
                  <span className="semester-tag">Sem {sub.semester}</span>
                </div>
                {att ? (
                  <div className="attendance-item-stats">
                    <div className="attendance-bar">
                      <div
                        className="attendance-bar-fill"
                        style={{ width: `${att.percentage}%` }}
                      ></div>
                    </div>
                    <p className="attendance-text">
                      {att.present} / {att.total} classes • <strong>{att.percentage}%</strong>
                    </p>
                  </div>
                ) : (
                  <p className="no-data">No attendance recorded yet</p>
                )}
              </div>
            );
          })}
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
          <p className="portal-subtitle">Enrolled subjects for Semester {data.student.semester}</p>
        </div>

        <div className="subjects-grid">
          {data.subjects.map((sub) => {
            const att = data.attendanceBySubject[sub.subjectId];
            return (
              <div key={sub.subjectId} className="subject-card-v2">
                <div className="subject-header">
                  <BookOpen size={24} />
                  <span className="semester-tag">Sem {sub.semester}</span>
                </div>
                <h3>{sub.name}</h3>
                <div className="subject-stats">
                  {att ? (
                    <div className="subject-attendance">
                      <span>Attendance:</span>
                      <strong>{att.percentage}%</strong>
                    </div>
                  ) : (
                    <p className="no-data">No attendance data</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // Announcements view
  if (currentView === "announcements") {
    return (
      <div className="portal-content">
        <div className="portal-header">
          <h1>Announcements</h1>
          <p className="portal-subtitle">Latest updates from your faculty</p>
        </div>

        {Object.entries(data.announcementsBySubject).map(([subjectId, announcements]) => {
          const subject = data.subjects.find((s) => s.subjectId === subjectId);
          return (
            <div key={subjectId} className="announcements-section">
              <h3 className="announcements-subject-title">
                {subject?.name || "Unknown Subject"}
              </h3>
              {announcements.length === 0 ? (
                <p className="no-data">No announcements yet</p>
              ) : (
                announcements.map((ann, idx) => (
                  <div key={idx} className="announcement-card">
                    <div className="announcement-header">
                      <span className="announcement-author">{ann.facultyName}</span>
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
    );
  }

  return <div className="portal-content">Select a view from the sidebar</div>;
};

export default StudentPortal;

