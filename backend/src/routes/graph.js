import express from "express";
import { getSession } from "../config/neo4j.js";

const router = express.Router();

// GET /api/graph/faculty/:id/students
// Smart graph query: all students taught by a faculty across subjects
router.get("/faculty/:id/students", async (req, res, next) => {
  const { id } = req.params;
  const session = await getSession("READ");

  try {
    const result = await session.run(
      `
      MATCH (f:Faculty {facultyId: $facultyId})-[:TEACHES]->(sub:Subject)<-[:ENROLLED_IN]-(s:Student)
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
          studentId: s.studentId,
          name: s.name,
          usn: s.usn,
          semester: toInteger(s.semester)
        }) AS students
      `,
      { facultyId: id }
    );

    if (result.records.length === 0) {
      return res.status(404).json({ error: "Faculty not found or no students" });
    }

    const record = result.records[0];
    const faculty = record.get("faculty");
    const subjects = record.get("subjects");
    const students = record.get("students");

    res.json({ faculty, subjects, students });
  } catch (err) {
    next(err);
  } finally {
    await session.close();
  }
});

export default router;


