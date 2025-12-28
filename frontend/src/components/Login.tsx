import React, { useState, useEffect } from "react";
import { LogIn, User, GraduationCap } from "lucide-react";
import { useAuth } from "../contexts/AuthContext";
import { fetchStudents, fetchFaculty, Student, Faculty } from "../api";

const Login: React.FC = () => {
  const { login } = useAuth();
  const [role, setRole] = useState<"student" | "faculty" | null>(null);
  const [students, setStudents] = useState<Student[]>([]);
  const [faculty, setFaculty] = useState<Faculty[]>([]);
  const [selectedId, setSelectedId] = useState<string>("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (role === "student" && students.length === 0) {
      setLoading(true);
      fetchStudents()
        .then(setStudents)
        .finally(() => setLoading(false));
    } else if (role === "faculty" && faculty.length === 0) {
      setLoading(true);
      fetchFaculty()
        .then(setFaculty)
        .finally(() => setLoading(false));
    }
  }, [role, students.length, faculty.length]);

  const handleLogin = () => {
    if (!selectedId) return;

    if (role === "student") {
      const student = students.find((s) => s.studentId === selectedId);
      if (student) {
        login({
          id: student.studentId,
          name: student.name,
          role: "student",
          email: student.email,
          usn: student.usn,
        });
      }
    } else if (role === "faculty") {
      const fac = faculty.find((f) => f.facultyId === selectedId);
      if (fac) {
        login({
          id: fac.facultyId,
          name: fac.name,
          role: "faculty",
          department: fac.department,
        });
      }
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <div className="login-logo">
            <GraduationCap size={48} strokeWidth={1.5} />
          </div>
          <h1>Faculty–Student Management Portal</h1>
          <p>Powered by Neo4j Graph Database</p>
        </div>

        {!role ? (
          <div className="login-role-selection">
            <h2>Select Your Role</h2>
            <div className="role-buttons">
              <button
                className="role-button student-role"
                onClick={() => setRole("student")}
              >
                <User size={32} />
                <span>Student</span>
              </button>
              <button
                className="role-button faculty-role"
                onClick={() => setRole("faculty")}
              >
                <GraduationCap size={32} />
                <span>Faculty</span>
              </button>
            </div>
          </div>
        ) : (
          <div className="login-form">
            <button
              className="back-button"
              onClick={() => {
                setRole(null);
                setSelectedId("");
              }}
            >
              ← Back
            </button>

            <h2>Login as {role === "student" ? "Student" : "Faculty"}</h2>

            {loading ? (
              <p className="loading-text">Loading...</p>
            ) : (
              <>
                <label htmlFor="user-select">
                  {role === "student"
                    ? "Select Your Student Account"
                    : "Select Your Faculty Account"}
                </label>
                <select
                  id="user-select"
                  className="login-select"
                  value={selectedId}
                  onChange={(e) => setSelectedId(e.target.value)}
                >
                  <option value="">-- Choose --</option>
                  {role === "student" &&
                    students.map((s) => (
                      <option key={s.studentId} value={s.studentId}>
                        {s.name} ({s.usn})
                      </option>
                    ))}
                  {role === "faculty" &&
                    faculty.map((f) => (
                      <option key={f.facultyId} value={f.facultyId}>
                        {f.name} ({f.department})
                      </option>
                    ))}
                </select>

                <button
                  className="login-button"
                  onClick={handleLogin}
                  disabled={!selectedId}
                >
                  <LogIn size={20} />
                  <span>Login</span>
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Login;






