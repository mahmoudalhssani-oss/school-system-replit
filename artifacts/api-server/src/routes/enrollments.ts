import { Router, type IRouter } from "express";
import { db, enrollmentsTable, studentsTable, classesTable } from "@workspace/db";
import { eq, desc, and } from "drizzle-orm";
import { CreateEnrollmentBody } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/enrollments", async (req, res) => {
  const studentId = req.query.studentId ? Number(req.query.studentId) : undefined;
  const classId = req.query.classId ? Number(req.query.classId) : undefined;

  const conditions = [];
  if (studentId && !Number.isNaN(studentId)) conditions.push(eq(enrollmentsTable.studentId, studentId));
  if (classId && !Number.isNaN(classId)) conditions.push(eq(enrollmentsTable.classId, classId));

  const rows = await db
    .select({
      id: enrollmentsTable.id,
      studentId: enrollmentsTable.studentId,
      classId: enrollmentsTable.classId,
      enrolledAt: enrollmentsTable.enrolledAt,
      studentFirstName: studentsTable.firstName,
      studentLastName: studentsTable.lastName,
      className: classesTable.name,
    })
    .from(enrollmentsTable)
    .innerJoin(studentsTable, eq(enrollmentsTable.studentId, studentsTable.id))
    .innerJoin(classesTable, eq(enrollmentsTable.classId, classesTable.id))
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(desc(enrollmentsTable.enrolledAt));

  res.json(
    rows.map((r) => ({
      id: r.id,
      studentId: r.studentId,
      classId: r.classId,
      studentName: `${r.studentFirstName} ${r.studentLastName}`,
      className: r.className,
      enrolledAt: r.enrolledAt.toISOString(),
    })),
  );
});

router.post("/enrollments", async (req, res) => {
  const body = CreateEnrollmentBody.parse(req.body);
  const [row] = await db.insert(enrollmentsTable).values(body).returning();
  const [student] = await db.select().from(studentsTable).where(eq(studentsTable.id, row.studentId));
  const [klass] = await db.select().from(classesTable).where(eq(classesTable.id, row.classId));
  res.status(201).json({
    id: row.id,
    studentId: row.studentId,
    classId: row.classId,
    studentName: `${student.firstName} ${student.lastName}`,
    className: klass.name,
    enrolledAt: row.enrolledAt.toISOString(),
  });
});

router.delete("/enrollments/:id", async (req, res) => {
  const id = Number(req.params.id);
  await db.delete(enrollmentsTable).where(eq(enrollmentsTable.id, id));
  res.status(204).send();
});

export default router;
