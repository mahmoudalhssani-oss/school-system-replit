import { Router, type IRouter } from "express";
import { db, attendanceTable, studentsTable, classesTable } from "@workspace/db";
import { eq, desc, and } from "drizzle-orm";
import { CreateAttendanceBody } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/attendance", async (req, res) => {
  const studentId = req.query.studentId ? Number(req.query.studentId) : undefined;
  const classId = req.query.classId ? Number(req.query.classId) : undefined;
  const date = typeof req.query.date === "string" ? req.query.date : undefined;

  const conditions = [];
  if (studentId && !Number.isNaN(studentId)) conditions.push(eq(attendanceTable.studentId, studentId));
  if (classId && !Number.isNaN(classId)) conditions.push(eq(attendanceTable.classId, classId));
  if (date) conditions.push(eq(attendanceTable.date, date));

  const rows = await db
    .select({
      id: attendanceTable.id,
      studentId: attendanceTable.studentId,
      classId: attendanceTable.classId,
      date: attendanceTable.date,
      status: attendanceTable.status,
      notes: attendanceTable.notes,
      createdAt: attendanceTable.createdAt,
      studentFirstName: studentsTable.firstName,
      studentLastName: studentsTable.lastName,
      className: classesTable.name,
    })
    .from(attendanceTable)
    .innerJoin(studentsTable, eq(attendanceTable.studentId, studentsTable.id))
    .innerJoin(classesTable, eq(attendanceTable.classId, classesTable.id))
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(desc(attendanceTable.date));

  res.json(
    rows.map((r) => ({
      id: r.id,
      studentId: r.studentId,
      classId: r.classId,
      studentName: `${r.studentFirstName} ${r.studentLastName}`,
      className: r.className,
      date: r.date,
      status: r.status,
      notes: r.notes,
      createdAt: r.createdAt.toISOString(),
    })),
  );
});

router.post("/attendance", async (req, res) => {
  const body = CreateAttendanceBody.parse(req.body);
  const [row] = await db.insert(attendanceTable).values(body).returning();
  const [student] = await db.select().from(studentsTable).where(eq(studentsTable.id, row.studentId));
  const [klass] = await db.select().from(classesTable).where(eq(classesTable.id, row.classId));
  res.status(201).json({
    id: row.id,
    studentId: row.studentId,
    classId: row.classId,
    studentName: `${student.firstName} ${student.lastName}`,
    className: klass.name,
    date: row.date,
    status: row.status,
    notes: row.notes,
    createdAt: row.createdAt.toISOString(),
  });
});

router.delete("/attendance/:id", async (req, res) => {
  const id = Number(req.params.id);
  await db.delete(attendanceTable).where(eq(attendanceTable.id, id));
  res.status(204).send();
});

export default router;
