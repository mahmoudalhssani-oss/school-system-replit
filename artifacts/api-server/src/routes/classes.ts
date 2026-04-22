import { Router, type IRouter } from "express";
import { db, classesTable, teachersTable, subjectsTable, enrollmentsTable, studentsTable } from "@workspace/db";
import { eq, desc, sql } from "drizzle-orm";
import { CreateClassBody, UpdateClassBody } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/classes", async (_req, res) => {
  const rows = await db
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
      studentCount: sql<number>`coalesce(count(${enrollmentsTable.id}), 0)::int`,
    })
    .from(classesTable)
    .leftJoin(teachersTable, eq(classesTable.teacherId, teachersTable.id))
    .leftJoin(subjectsTable, eq(classesTable.subjectId, subjectsTable.id))
    .leftJoin(enrollmentsTable, eq(enrollmentsTable.classId, classesTable.id))
    .groupBy(classesTable.id, teachersTable.id, subjectsTable.id)
    .orderBy(desc(classesTable.createdAt));

  res.json(
    rows.map((c) => ({
      id: c.id,
      name: c.name,
      gradeLevel: c.gradeLevel,
      room: c.room,
      teacherId: c.teacherId,
      teacherName: c.teacherFirstName ? `${c.teacherFirstName} ${c.teacherLastName ?? ""}`.trim() : null,
      subjectId: c.subjectId,
      subjectName: c.subjectName,
      studentCount: c.studentCount ?? 0,
      createdAt: c.createdAt.toISOString(),
    })),
  );
});

router.post("/classes", async (req, res) => {
  const body = CreateClassBody.parse(req.body);
  const [row] = await db.insert(classesTable).values(body).returning();
  res.status(201).json({
    id: row.id,
    name: row.name,
    gradeLevel: row.gradeLevel,
    room: row.room,
    teacherId: row.teacherId,
    teacherName: null,
    subjectId: row.subjectId,
    subjectName: null,
    studentCount: 0,
    createdAt: row.createdAt.toISOString(),
  });
});

router.get("/classes/:id", async (req, res) => {
  const id = Number(req.params.id);
  const [row] = await db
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
    .from(classesTable)
    .leftJoin(teachersTable, eq(classesTable.teacherId, teachersTable.id))
    .leftJoin(subjectsTable, eq(classesTable.subjectId, subjectsTable.id))
    .where(eq(classesTable.id, id));

  if (!row) return res.status(404).json({ error: "Class not found" });

  const students = await db
    .select(studentsTable._.columns)
    .from(enrollmentsTable)
    .innerJoin(studentsTable, eq(enrollmentsTable.studentId, studentsTable.id))
    .where(eq(enrollmentsTable.classId, id));

  res.json({
    id: row.id,
    name: row.name,
    gradeLevel: row.gradeLevel,
    room: row.room,
    teacherId: row.teacherId,
    teacherName: row.teacherFirstName ? `${row.teacherFirstName} ${row.teacherLastName ?? ""}`.trim() : null,
    subjectId: row.subjectId,
    subjectName: row.subjectName,
    studentCount: students.length,
    createdAt: row.createdAt.toISOString(),
    students: students.map((s) => ({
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
    })),
  });
});

router.put("/classes/:id", async (req, res) => {
  const id = Number(req.params.id);
  const body = UpdateClassBody.parse(req.body);
  const [row] = await db.update(classesTable).set(body).where(eq(classesTable.id, id)).returning();
  if (!row) return res.status(404).json({ error: "Class not found" });
  res.json({
    id: row.id,
    name: row.name,
    gradeLevel: row.gradeLevel,
    room: row.room,
    teacherId: row.teacherId,
    teacherName: null,
    subjectId: row.subjectId,
    subjectName: null,
    studentCount: 0,
    createdAt: row.createdAt.toISOString(),
  });
});

router.delete("/classes/:id", async (req, res) => {
  const id = Number(req.params.id);
  await db.delete(classesTable).where(eq(classesTable.id, id));
  res.status(204).send();
});

export default router;
