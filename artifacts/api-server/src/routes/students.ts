import { Router, type IRouter } from "express";
import { db, studentsTable, enrollmentsTable, classesTable, gradesTable, subjectsTable, attendanceTable, teachersTable } from "@workspace/db";
import { eq, ilike, or, and, desc, sql } from "drizzle-orm";
import { CreateStudentBody, UpdateStudentBody } from "@workspace/api-zod";

const router: IRouter = Router();

function serializeStudent(s: typeof studentsTable.$inferSelect) {
  return {
    id: s.id,
    firstName: s.firstName,
    lastName: s.lastName,
    email: s.email,
    phone: s.phone,
    gender: s.gender,
    dateOfBirth: s.dateOfBirth,
    gradeLevel: s.gradeLevel,
    address: s.address,
    guardianName: s.guardianName,
    guardianPhone: s.guardianPhone,
    enrollmentDate: s.enrollmentDate,
    createdAt: s.createdAt.toISOString(),
  };
}

router.get("/students", async (req, res) => {
  const search = typeof req.query.search === "string" ? req.query.search.trim() : undefined;
  const gradeLevel = req.query.gradeLevel ? Number(req.query.gradeLevel) : undefined;

  const conditions = [];
  if (search) {
    conditions.push(
      or(
        ilike(studentsTable.firstName, `%${search}%`),
        ilike(studentsTable.lastName, `%${search}%`),
        ilike(studentsTable.email, `%${search}%`),
      )!,
    );
  }
  if (gradeLevel && !Number.isNaN(gradeLevel)) {
    conditions.push(eq(studentsTable.gradeLevel, gradeLevel));
  }

  const rows = await db
    .select()
    .from(studentsTable)
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(desc(studentsTable.createdAt));

  res.json(rows.map(serializeStudent));
});

router.post("/students", async (req, res) => {
  const body = CreateStudentBody.parse(req.body);
  const [row] = await db.insert(studentsTable).values(body).returning();
  res.status(201).json(serializeStudent(row));
});

router.get("/students/:id", async (req, res) => {
  const id = Number(req.params.id);
  const [student] = await db.select().from(studentsTable).where(eq(studentsTable.id, id));
  if (!student) return res.status(404).json({ error: "Student not found" });

  const classes = await db
    .select({
      id: classesTable.id,
      name: classesTable.name,
      gradeLevel: classesTable.gradeLevel,
      room: classesTable.room,
      teacherId: classesTable.teacherId,
      teacherFirstName: teachersTable.firstName,
      teacherLastName: teachersTable.lastName,
      subjectId: classesTable.subjectId,
      subjectName: subjectsTable.name,
      createdAt: classesTable.createdAt,
    })
    .from(enrollmentsTable)
    .innerJoin(classesTable, eq(enrollmentsTable.classId, classesTable.id))
    .leftJoin(teachersTable, eq(classesTable.teacherId, teachersTable.id))
    .leftJoin(subjectsTable, eq(classesTable.subjectId, subjectsTable.id))
    .where(eq(enrollmentsTable.studentId, id));

  const grades = await db
    .select({
      id: gradesTable.id,
      studentId: gradesTable.studentId,
      subjectId: gradesTable.subjectId,
      subjectName: subjectsTable.name,
      score: gradesTable.score,
      maxScore: gradesTable.maxScore,
      term: gradesTable.term,
      notes: gradesTable.notes,
      recordedAt: gradesTable.recordedAt,
    })
    .from(gradesTable)
    .innerJoin(subjectsTable, eq(gradesTable.subjectId, subjectsTable.id))
    .where(eq(gradesTable.studentId, id))
    .orderBy(desc(gradesTable.recordedAt));

  const attendance = await db
    .select({
      id: attendanceTable.id,
      studentId: attendanceTable.studentId,
      classId: attendanceTable.classId,
      className: classesTable.name,
      date: attendanceTable.date,
      status: attendanceTable.status,
      notes: attendanceTable.notes,
      createdAt: attendanceTable.createdAt,
    })
    .from(attendanceTable)
    .innerJoin(classesTable, eq(attendanceTable.classId, classesTable.id))
    .where(eq(attendanceTable.studentId, id))
    .orderBy(desc(attendanceTable.date));

  const fullName = `${student.firstName} ${student.lastName}`;
  res.json({
    ...serializeStudent(student),
    classes: classes.map((c) => ({
      id: c.id,
      name: c.name,
      gradeLevel: c.gradeLevel,
      room: c.room,
      teacherId: c.teacherId,
      teacherName: c.teacherFirstName ? `${c.teacherFirstName} ${c.teacherLastName ?? ""}`.trim() : null,
      subjectId: c.subjectId,
      subjectName: c.subjectName,
      studentCount: 0,
      createdAt: c.createdAt.toISOString(),
    })),
    grades: grades.map((g) => ({
      id: g.id,
      studentId: g.studentId,
      subjectId: g.subjectId,
      studentName: fullName,
      subjectName: g.subjectName,
      score: Number(g.score),
      maxScore: Number(g.maxScore),
      term: g.term,
      notes: g.notes,
      recordedAt: g.recordedAt.toISOString(),
    })),
    attendance: attendance.map((a) => ({
      id: a.id,
      studentId: a.studentId,
      classId: a.classId,
      studentName: fullName,
      className: a.className,
      date: a.date,
      status: a.status,
      notes: a.notes,
      createdAt: a.createdAt.toISOString(),
    })),
  });
});

router.put("/students/:id", async (req, res) => {
  const id = Number(req.params.id);
  const body = UpdateStudentBody.parse(req.body);
  const [row] = await db.update(studentsTable).set(body).where(eq(studentsTable.id, id)).returning();
  if (!row) return res.status(404).json({ error: "Student not found" });
  res.json(serializeStudent(row));
});

router.delete("/students/:id", async (req, res) => {
  const id = Number(req.params.id);
  await db.delete(studentsTable).where(eq(studentsTable.id, id));
  res.status(204).send();
});

export default router;
