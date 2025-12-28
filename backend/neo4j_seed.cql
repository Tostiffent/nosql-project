// Constraints (run once)
CREATE CONSTRAINT student_id IF NOT EXISTS
FOR (s:Student)
REQUIRE s.studentId IS UNIQUE;

CREATE CONSTRAINT faculty_id IF NOT EXISTS
FOR (f:Faculty)
REQUIRE f.facultyId IS UNIQUE;

CREATE CONSTRAINT subject_id IF NOT EXISTS
FOR (sub:Subject)
REQUIRE sub.subjectId IS UNIQUE;

CREATE CONSTRAINT announcement_id IF NOT EXISTS
FOR (a:Announcement)
REQUIRE a.id IS UNIQUE;

CREATE CONSTRAINT attendance_event_id IF NOT EXISTS
FOR (e:AttendanceEvent)
REQUIRE e.id IS UNIQUE;

// Sample faculty
CREATE (f1:Faculty {
  facultyId: "F001",
  name: "Sharma",
  department: "Information Science"
});

CREATE (f2:Faculty {
  facultyId: "F002",
  name: "Rao",
  department: "Computer Science"
});

// Additional faculty for richer demo
CREATE (f3:Faculty {
  facultyId: "F003",
  name: "Nair",
  department: "Mathematics"
});

CREATE (f4:Faculty {
  facultyId: "F004",
  name: "Kulkarni",
  department: "Data Science"
});

CREATE (f5:Faculty {
  facultyId: "F005",
  name: "Iyer",
  department: "Artificial Intelligence"
});

// Sample subjects
CREATE (s1:Subject {
  subjectId: "SUBJ001",
  name: "Data Structures",
  semester: 3
});

CREATE (s2:Subject {
  subjectId: "SUBJ002",
  name: "Database Management Systems",
  semester: 4
});

CREATE (s3:Subject {
  subjectId: "SUBJ003",
  name: "Graph Theory",
  semester: 5
});

// Additional subjects
CREATE (s4:Subject {
  subjectId: "SUBJ004",
  name: "Operating Systems",
  semester: 4
});

CREATE (s5:Subject {
  subjectId: "SUBJ005",
  name: "Computer Networks",
  semester: 5
});

CREATE (s6:Subject {
  subjectId: "SUBJ006",
  name: "Machine Learning",
  semester: 6
});

CREATE (s7:Subject {
  subjectId: "SUBJ007",
  name: "Web Technologies",
  semester: 6
});

// Teaching relationships
MATCH (f1:Faculty {facultyId: "F001"}), (s1:Subject {subjectId: "SUBJ001"})
MERGE (f1)-[:TEACHES]->(s1);

MATCH (f1:Faculty {facultyId: "F001"}), (s2:Subject {subjectId: "SUBJ002"})
MERGE (f1)-[:TEACHES]->(s2);

MATCH (f2:Faculty {facultyId: "F002"}), (s3:Subject {subjectId: "SUBJ003"})
MERGE (f2)-[:TEACHES]->(s3);

MATCH (f2:Faculty {facultyId: "F002"}), (s4:Subject {subjectId: "SUBJ004"})
MERGE (f2)-[:TEACHES]->(s4);

MATCH (f3:Faculty {facultyId: "F003"}), (s2:Subject {subjectId: "SUBJ002"})
MERGE (f3)-[:TEACHES]->(s2);

MATCH (f3:Faculty {facultyId: "F003"}), (s5:Subject {subjectId: "SUBJ005"})
MERGE (f3)-[:TEACHES]->(s5);

MATCH (f4:Faculty {facultyId: "F004"}), (s6:Subject {subjectId: "SUBJ006"})
MERGE (f4)-[:TEACHES]->(s6);

MATCH (f5:Faculty {facultyId: "F005"}), (s7:Subject {subjectId: "SUBJ007"})
MERGE (f5)-[:TEACHES]->(s7);

// Sample students
CREATE (st1:Student {
  studentId: "STU001",
  name: "Aarav",
  usn: "1MS21IS001",
  semester: 3,
  email: "aarav@example.com"
});

CREATE (st2:Student {
  studentId: "STU002",
  name: "Diya",
  usn: "1MS21IS002",
  semester: 3,
  email: "diya@example.com"
});

CREATE (st3:Student {
  studentId: "STU003",
  name: "Kabir",
  usn: "1MS21IS003",
  semester: 4,
  email: "kabir@example.com"
});

CREATE (st4:Student {
  studentId: "STU004",
  name: "Sara",
  usn: "1MS21IS004",
  semester: 5,
  email: "sara@example.com"
});

// Additional students for richer demo
CREATE (st5:Student {
  studentId: "STU005",
  name: "Rohan",
  usn: "1MS21IS005",
  semester: 5,
  email: "rohan@example.com"
});

CREATE (st6:Student {
  studentId: "STU006",
  name: "Meera",
  usn: "1MS21IS006",
  semester: 3,
  email: "meera@example.com"
});

CREATE (st7:Student {
  studentId: "STU007",
  name: "Vikram",
  usn: "1MS21IS007",
  semester: 4,
  email: "vikram@example.com"
});

CREATE (st8:Student {
  studentId: "STU008",
  name: "Anaya",
  usn: "1MS21IS008",
  semester: 3,
  email: "anaya@example.com"
});

// Enrolments
MATCH (st1:Student {studentId: "STU001"}), (s1:Subject {subjectId: "SUBJ001"})
MERGE (st1)-[:ENROLLED_IN]->(s1);

MATCH (st1:Student {studentId: "STU001"}), (s2:Subject {subjectId: "SUBJ002"})
MERGE (st1)-[:ENROLLED_IN]->(s2);

MATCH (st2:Student {studentId: "STU002"}), (s1:Subject {subjectId: "SUBJ001"})
MERGE (st2)-[:ENROLLED_IN]->(s1);

MATCH (st3:Student {studentId: "STU003"}), (s2:Subject {subjectId: "SUBJ002"})
MERGE (st3)-[:ENROLLED_IN]->(s2);

MATCH (st4:Student {studentId: "STU004"}), (s3:Subject {subjectId: "SUBJ003"})
MERGE (st4)-[:ENROLLED_IN]->(s3);

// Extra enrolments
MATCH (st5:Student {studentId: "STU005"}), (s1:Subject {subjectId: "SUBJ001"})
MERGE (st5)-[:ENROLLED_IN]->(s1);

MATCH (st5:Student {studentId: "STU005"}), (s2:Subject {subjectId: "SUBJ002"})
MERGE (st5)-[:ENROLLED_IN]->(s2);

MATCH (st6:Student {studentId: "STU006"}), (s1:Subject {subjectId: "SUBJ001"})
MERGE (st6)-[:ENROLLED_IN]->(s1);

MATCH (st7:Student {studentId: "STU007"}), (s2:Subject {subjectId: "SUBJ002"})
MERGE (st7)-[:ENROLLED_IN]->(s2);

MATCH (st8:Student {studentId: "STU008"}), (s3:Subject {subjectId: "SUBJ003"})
MERGE (st8)-[:ENROLLED_IN]->(s3);

// A couple of initial announcements
MATCH (f1:Faculty {facultyId: "F001"}), (s1:Subject {subjectId: "SUBJ001"})
CREATE (a1:Announcement {
  id: randomUUID(),
  message: "IA1 will be conducted next Monday.",
  timestamp: datetime() - duration({days: 2})
})
MERGE (f1)-[:POSTED]->(a1)
MERGE (s1)-[:HAS_ANNOUNCEMENT]->(a1);

MATCH (f1:Faculty {facultyId: "F001"}), (s2:Subject {subjectId: "SUBJ002"})
CREATE (a2:Announcement {
  id: randomUUID(),
  message: "DBMS assignment 1 deadline is Friday.",
  timestamp: datetime() - duration({days: 1})
})
MERGE (f1)-[:POSTED]->(a2)
MERGE (s2)-[:HAS_ANNOUNCEMENT]->(a2);

// Sample attendance records (per student per subject)
MATCH (st1:Student {studentId: "STU001"}), (s1:Subject {subjectId: "SUBJ001"})
CREATE (att1:Attendance {
  id: randomUUID(),
  present: 8,
  total: 10
})
MERGE (st1)-[:HAS_ATTENDANCE]->(att1)
MERGE (att1)-[:FOR_SUBJECT]->(s1);

MATCH (st2:Student {studentId: "STU002"}), (s1:Subject {subjectId: "SUBJ001"})
CREATE (att2:Attendance {
  id: randomUUID(),
  present: 7,
  total: 10
})
MERGE (st2)-[:HAS_ATTENDANCE]->(att2)
MERGE (att2)-[:FOR_SUBJECT]->(s1);

// Additional aggregate attendance for demo students
MATCH (st5:Student {studentId: "STU005"}), (s1:Subject {subjectId: "SUBJ001"})
CREATE (att3:Attendance {
  id: randomUUID(),
  present: 9,
  total: 12
})
MERGE (st5)-[:HAS_ATTENDANCE]->(att3)
MERGE (att3)-[:FOR_SUBJECT]->(s1);

MATCH (st1:Student {studentId: "STU001"}), (s2:Subject {subjectId: "SUBJ002"})
CREATE (att4:Attendance {
  id: randomUUID(),
  present: 5,
  total: 8
})
MERGE (st1)-[:HAS_ATTENDANCE]->(att4)
MERGE (att4)-[:FOR_SUBJECT]->(s2);

// Sample per-day attendance events for calendar demo
MATCH (st1:Student {studentId: "STU001"}), (s1:Subject {subjectId: "SUBJ001"})
CREATE (e1:AttendanceEvent {
  id: randomUUID(),
  date: date() - duration({days: 3}),
  status: "present"
})
MERGE (st1)-[:HAS_ATTENDANCE_EVENT]->(e1)
MERGE (e1)-[:FOR_SUBJECT]->(s1);

MATCH (st1:Student {studentId: "STU001"}), (s1:Subject {subjectId: "SUBJ001"})
CREATE (e2:AttendanceEvent {
  id: randomUUID(),
  date: date() - duration({days: 2}),
  status: "absent"
})
MERGE (st1)-[:HAS_ATTENDANCE_EVENT]->(e2)
MERGE (e2)-[:FOR_SUBJECT]->(s1);

MATCH (st2:Student {studentId: "STU002"}), (s1:Subject {subjectId: "SUBJ001"})
CREATE (e3:AttendanceEvent {
  id: randomUUID(),
  date: date() - duration({days: 1}),
  status: "present"
})
MERGE (st2)-[:HAS_ATTENDANCE_EVENT]->(e3)
MERGE (e3)-[:FOR_SUBJECT]->(s1);

MATCH (st3:Student {studentId: "STU003"}), (s2:Subject {subjectId: "SUBJ002"})
CREATE (e4:AttendanceEvent {
  id: randomUUID(),
  date: date(),
  status: "present"
})
MERGE (st3)-[:HAS_ATTENDANCE_EVENT]->(e4)
MERGE (e4)-[:FOR_SUBJECT]->(s2);




