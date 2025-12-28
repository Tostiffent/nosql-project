import express from "express";
import { getSession } from "../config/neo4j.js";

const router = express.Router();

// GET /api/students - list all students for dropdown/mock login
router.get("/", async (req, res, next) => {
  const session = await getSession("READ");
  try {
    const result = await session.run(
      `
      MATCH (s:Student)
      RETURN {
        studentId: s.studentId,
        name: s.name,
        usn: s.usn,
        semester: toInteger(s.semester),
        email: s.email
      } AS student
      ORDER BY student.name
      `
    );

    const toNumberSafe = (val) =>
      val && typeof val === "object" && "toNumber" in val
        ? val.toNumber()
        : Number(val ?? 0);

    const students = result.records.map((record) => {
      const s = record.get("student");
      return {
        ...s,
        semester: toNumberSafe(s.semester),
      };
    });

    res.json({ students });
  } catch (err) {
    next(err);
  } finally {
    await session.close();
  }
});

// GET /api/students/:id/dashboard - profile, enrolled subjects, announcements
router.get("/:id/dashboard", async (req, res, next) => {
  const { id } = req.params;
  const session = await getSession("READ");

  try {
    const result = await session.run(
      `
      MATCH (s:Student {studentId: $studentId})
      OPTIONAL MATCH (s)-[:ENROLLED_IN]->(sub:Subject)
      OPTIONAL MATCH (sub)-[:HAS_ANNOUNCEMENT]->(a:Announcement)<-[:POSTED]-(f:Faculty)
      OPTIONAL MATCH (s)-[:HAS_ATTENDANCE]->(att:Attendance)-[:FOR_SUBJECT]->(sub)
      OPTIONAL MATCH (s)-[:HAS_ATTENDANCE_EVENT]->(ev:AttendanceEvent)-[:FOR_SUBJECT]->(sub)
      RETURN
        {
          studentId: s.studentId,
          name: s.name,
          usn: s.usn,
          semester: toInteger(s.semester),
          email: s.email
        } AS student,
        collect(DISTINCT {
          subjectId: sub.subjectId,
          name: sub.name,
          semester: toInteger(sub.semester)
        }) AS subjects,
        collect(DISTINCT {
          subjectId: sub.subjectId,
          subjectName: sub.name,
          message: a.message,
          timestamp: toString(a.timestamp),
          facultyName: f.name
        }) AS rawAnnouncements,
        collect(DISTINCT {
          subjectId: sub.subjectId,
          present: toInteger(att.present),
          total: toInteger(att.total)
        }) AS rawAttendance,
        collect(DISTINCT {
          subjectId: sub.subjectId,
          subjectName: sub.name,
          date: toString(ev.date),
          status: ev.status
        }) AS rawAttendanceEvents
      `,
      { studentId: id }
    );

    if (result.records.length === 0) {
      return res.status(404).json({ error: "Student not found" });
    }

    const record = result.records[0];
    const student = record.get("student");
    const subjects = record.get("subjects").filter(Boolean);
    const rawAnnouncements = record.get("rawAnnouncements").filter(
      (a) => a && a.message
    );
    const rawAttendance = record.get("rawAttendance").filter(
      (a) => a && a.subjectId && a.total
    );
    const rawAttendanceEvents = record.get("rawAttendanceEvents").filter(
      (e) => e && e.subjectId && e.date
    );

    // Group announcements by subject
    const announcementsBySubject = {};
    for (const ann of rawAnnouncements) {
      if (!ann.subjectId) continue;
      if (!announcementsBySubject[ann.subjectId]) {
        announcementsBySubject[ann.subjectId] = [];
      }
      announcementsBySubject[ann.subjectId].push(ann);
    }

    const toNumberSafe = (val) =>
      val && typeof val === "object" && "toNumber" in val
        ? val.toNumber()
        : Number(val ?? 0);

    const normalizedStudent = {
      ...student,
      semester: toNumberSafe(student.semester),
    };

    const normalizedSubjects = subjects.map((sub) => ({
      ...sub,
      semester: toNumberSafe(sub.semester),
    }));

    const attendanceBySubject = {};
    for (const att of rawAttendance) {
      if (!att.subjectId) continue;
      const present = toNumberSafe(att.present);
      const total = toNumberSafe(att.total);
      const percentage =
        total > 0 ? Math.round((present / total) * 100) : 0;
      attendanceBySubject[att.subjectId] = {
        present,
        total,
        percentage,
      };
    }

    const attendanceEvents = rawAttendanceEvents.map((e) => ({
      subjectId: e.subjectId,
      subjectName: e.subjectName,
      date: e.date,
      status: e.status,
    }));

    res.json({
      student: normalizedStudent,
      subjects: normalizedSubjects,
      announcementsBySubject,
      attendanceBySubject,
      attendanceEvents,
    });
  } catch (err) {
    next(err);
  } finally {
    await session.close();
  }
});

export default router;


