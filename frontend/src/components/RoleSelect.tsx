import React from "react";

interface RoleSelectProps {
  onStudent: () => void;
  onFaculty: () => void;
}

const RoleSelect: React.FC<RoleSelectProps> = ({ onStudent, onFaculty }) => {
  return (
    <section className="card role-card">
      <h2 className="card-title">Choose how you want to explore</h2>
      <p className="card-text">
        Use the same graph database with two different perspectives: Student and Faculty.
      </p>
      <div className="role-actions">
        <button className="primary-button" onClick={onStudent}>
          Login as Student
        </button>
        <button className="secondary-button" onClick={onFaculty}>
          Login as Faculty
        </button>
      </div>
      <p className="hint-text">
        This is a mini project demo, so “login” is simply selecting a record from the database.
      </p>
    </section>
  );
};

export default RoleSelect;







