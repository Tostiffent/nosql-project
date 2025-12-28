import React from "react";
import {
  Home,
  Users,
  BookOpen,
  ClipboardCheck,
  Bell,
  BarChart3,
  LogOut,
  GraduationCap,
  User,
} from "lucide-react";
import { useAuth } from "../contexts/AuthContext";

interface SidebarProps {
  currentView: string;
  onViewChange: (view: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ currentView, onViewChange }) => {
  const { user, logout } = useAuth();

  const studentMenuItems = [
    { id: "dashboard", icon: Home, label: "Dashboard" },
    { id: "attendance", icon: ClipboardCheck, label: "My Attendance" },
    { id: "subjects", icon: BookOpen, label: "My Subjects" },
    { id: "announcements", icon: Bell, label: "Announcements" },
  ];

  const facultyMenuItems = [
    { id: "dashboard", icon: Home, label: "Dashboard" },
    { id: "subjects", icon: BookOpen, label: "My Subjects" },
    { id: "students", icon: Users, label: "Students" },
    { id: "attendance", icon: ClipboardCheck, label: "Mark Attendance" },
    { id: "announcements", icon: Bell, label: "Post Announcement" },
    { id: "analytics", icon: BarChart3, label: "Analytics" },
  ];

  const menuItems =
    user?.role === "student" ? studentMenuItems : facultyMenuItems;

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div className="sidebar-logo">
          <GraduationCap size={32} strokeWidth={1.5} />
        </div>
        <h2>Portal</h2>
      </div>

      <div className="sidebar-user">
        <div className="user-avatar">
          {user?.role === "student" ? <User size={24} /> : <GraduationCap size={24} />}
        </div>
        <div className="user-info">
          <p className="user-name">{user?.name}</p>
          <p className="user-role">{user?.role === "student" ? "Student" : "Faculty"}</p>
          {user?.usn && <p className="user-meta">{user.usn}</p>}
          {user?.department && <p className="user-meta">{user.department}</p>}
        </div>
      </div>

      <nav className="sidebar-nav">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = currentView === item.id;
          return (
            <button
              key={item.id}
              className={`sidebar-nav-item ${isActive ? "active" : ""}`}
              onClick={() => onViewChange(item.id)}
            >
              <Icon size={20} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <button className="sidebar-logout" onClick={logout}>
          <LogOut size={20} />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;






