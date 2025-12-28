import express from "express";
import { getSession } from "../config/neo4j.js";

const router = express.Router();

// GET /api/faculty - list all faculty
router.get("/", async (req, res, next) => {
  const session = await getSession("READ");
  try {
    const result = await session.run(
      `
      MATCH (f:Faculty)
      RETURN {
        facultyId: f.facultyId,
        name: f.name,
        department: f.department
      } AS faculty
      ORDER BY faculty.name
      `
    );

    const faculty = result.records.map((record) => record.get("faculty"));
    res.json({ faculty });
  } catch (err) {
    next(err);
  } finally {
    await session.close();
  }
});

// GET /api/faculty/:id/dashboard - subjects taught + enrolled students
router.get("/:id/dashboard", async (req, res, next) => {
  const { id } = req.params;
  const session = await getSession("READ");

  try {
    const result = await session.run(
      `
      MATCH (f:Faculty {facultyId: $facultyId})
      OPTIONAL MATCH (f)-[:TEACHES]->(sub:Subject)
      OPTIONAL MATCH (sub)<-[:ENROLLED_IN]-(s:Student)
      OPTIONAL MATCH (s)-[:HAS_ATTENDANCE]->(att:Attendance)-[:FOR_SUBJECT]->(sub)
      RETURN
        {
          facultyId: f.facultyId,
          name: f.name,
          department: f.department
        } AS faculty,
        collect(DISTINCT {
          subjectId: sub.subjectId,
          name: sub.name,
          semester: toInteger(sub.semester)
        }) AS subjects,
        collect(DISTINCT {
          subjectId: sub.subjectId,
          studentId: s.studentId,
          studentName: s.name,
          usn: s.usn,
          semester: toInteger(s.semester),
          present: toInteger(att.present),
          total: toInteger(att.total)
        }) AS rawEnrolments
      `,
      { facultyId: id }
    );

    if (result.records.length === 0) {
      return res.status(404).json({ error: "Faculty not found" });
    }

    const toNumberSafe = (val) =>
      val && typeof val === "object" && "toNumber" in val
        ? val.toNumber()
        : Number(val ?? 0);

    const record = result.records[0];
    const faculty = record.get("faculty");
    const subjectsRaw = record.get("subjects").filter(Boolean);
    const rawEnrolments = record
      .get("rawEnrolments")
      .filter((e) => e && e.subjectId && e.studentId);

    const subjects = subjectsRaw.map((sub) => ({
      ...sub,
      semester: toNumberSafe(sub.semester),
    }));

    const studentsBySubject = {};
    for (const enrol of rawEnrolments) {
      if (!studentsBySubject[enrol.subjectId]) {
        studentsBySubject[enrol.subjectId] = [];
      }

      const present = toNumberSafe(enrol.present);
      const total = toNumberSafe(enrol.total);

      const attendanceSummary =
        total > 0
          ? {
              present,
              total,
              percentage: Math.round((present / total) * 100),
            }
          : null;

      studentsBySubject[enrol.subjectId].push({
        studentId: enrol.studentId,
        name: enrol.studentName,
        usn: enrol.usn,
        semester: toNumberSafe(enrol.semester),
        attendance: attendanceSummary,
      });
    }

    res.json({
      faculty,
      subjects,
      studentsBySubject,
    });
  } catch (err) {
    next(err);
  } finally {
    await session.close();
  }
});

// POST /api/faculty/:id/announcements - post announcement for a subject
router.post("/:id/announcements", async (req, res, next) => {
  const { id } = req.params;
  const { subjectId, message } = req.body || {};

  if (!subjectId || !message) {
    return res
      .status(400)
      .json({ error: "subjectId and message are required" });
  }

  const session = await getSession("WRITE");

  try {
    const result = await session.run(
      `
      MATCH (f:Faculty {facultyId: $facultyId})-[:TEACHES]->(sub:Subject {subjectId: $subjectId})
      CREATE (a:Announcement {
        id: randomUUID(),
        message: $message,
        timestamp: datetime()
      })
      MERGE (f)-[:POSTED]->(a)
      MERGE (sub)-[:HAS_ANNOUNCEMENT]->(a)
      RETURN a {
        .id,
        .message,
        timestamp: toString(a.timestamp)
      } AS announcement,
      sub {
        .subjectId,
        .name
      } AS subject
      `,
      { facultyId: id, subjectId, message }
    );

    if (result.records.length === 0) {
      return res
        .status(404)
        .json({ error: "Faculty or subject not found or not linked" });
    }

    const record = result.records[0];
    const announcement = record.get("announcement");
    const subject = record.get("subject");

    res.status(201).json({ announcement, subject });
  } catch (err) {
    next(err);
  } finally {
    await session.close();
  }
});

// POST /api/faculty/:id/enrol - enrol a student into a subject
router.post("/:id/enrol", async (req, res, next) => {
  const { id } = req.params;
  const { studentId, subjectId } = req.body || {};

  if (!studentId || !subjectId) {
    return res
      .status(400)
      .json({ error: "studentId and subjectId are required" });
  }

  const session = await getSession("WRITE");

  try {
    const result = await session.run(
      `
      MATCH (f:Faculty {facultyId: $facultyId})-[:TEACHES]->(sub:Subject {subjectId: $subjectId})
      MATCH (s:Student {studentId: $studentId})
      MERGE (s)-[:ENROLLED_IN]->(sub)
      RETURN
        {
          facultyId: f.facultyId,
          name: f.name
        } AS faculty,
        {
          subjectId: sub.subjectId,
          name: sub.name
        } AS subject,
        {
          studentId: s.studentId,
          name: s.name,
          usn: s.usn,
          semester: toInteger(s.semester)
        } AS student
      `,
      { facultyId: id, studentId, subjectId }
    );

    if (result.records.length === 0) {
      return res
        .status(404)
        .json({ error: "Faculty, subject, or student not found" });
    }

    const record = result.records[0];
    res.status(200).json({
      faculty: record.get("faculty"),
      subject: record.get("subject"),
      student: record.get("student"),
    });
  } catch (err) {
    next(err);
  } finally {
    await session.close();
  }
});

// POST /api/faculty/:id/attendance - mark attendance (present/absent) for a given date
router.post("/:id/attendance", async (req, res, next) => {
  const { id } = req.params;
  const { studentId, subjectId, status, date } = req.body || {};

  if (!studentId || !subjectId || !status) {
    return res
      .status(400)
      .json({ error: "studentId, subjectId and status are required" });
  }

  if (!["present", "absent"].includes(String(status))) {
    return res
      .status(400)
      .json({ error: "status must be 'present' or 'absent'" });
  }

  // Default to today's date (ISO string) if not provided
  const isoDate =
    typeof date === "string" && date.trim().length > 0
      ? date
      : new Date().toISOString().slice(0, 10);

  const session = await getSession("WRITE");

  try {
    const result = await session.run(
      `
      MATCH (f:Faculty {facultyId: $facultyId})-[:TEACHES]->(sub:Subject {subjectId: $subjectId})
      MATCH (s:Student {studentId: $studentId})-[:ENROLLED_IN]->(sub)
      // Aggregate attendance node (for percentages)
      MERGE (s)-[:HAS_ATTENDANCE]->(att:Attendance)-[:FOR_SUBJECT]->(sub)
      ON CREATE SET att.id = randomUUID(), att.present = 0, att.total = 0
      WITH f, s, sub, att
      SET att.total = att.total + 1,
          att.present = att.present + CASE WHEN $status = "present" THEN 1 ELSE 0 END
      WITH f, s, sub, att
      // Create per-day attendance event for calendar view
      CREATE (ev:AttendanceEvent {
        id: randomUUID(),
        date: date($date),
        status: $status
      })
      MERGE (s)-[:HAS_ATTENDANCE_EVENT]->(ev)
      MERGE (ev)-[:FOR_SUBJECT]->(sub)
      RETURN {
        id: att.id,
        present: toInteger(att.present),
        total: toInteger(att.total)
      } AS attendance
      `,
      { facultyId: id, studentId, subjectId, status, date: isoDate }
    );

    if (result.records.length === 0) {
      return res
        .status(404)
        .json({ error: "Faculty, subject, or student not found or not linked" });
    }

    const record = result.records[0];
    const attendance = record.get("attendance");
    const present =
      attendance.present &&
      typeof attendance.present === "object" &&
      "toNumber" in attendance.present
        ? attendance.present.toNumber()
        : Number(attendance.present ?? 0);
    const total =
      attendance.total &&
      typeof attendance.total === "object" &&
      "toNumber" in attendance.total
        ? attendance.total.toNumber()
        : Number(attendance.total ?? 0);
    const percentage =
      total > 0 ? Math.round((present / total) * 100) : 0;

    res.status(200).json({
      attendance: {
        id: attendance.id,
        present,
        total,
        percentage,
      },
    });
  } catch (err) {
    next(err);
  } finally {
    await session.close();
  }
});

export default router;


