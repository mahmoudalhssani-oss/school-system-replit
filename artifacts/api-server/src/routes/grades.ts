import { Router, type IRouter } from "express";
import { db, gradesTable, studentsTable, subjectsTable } from "@workspace/db";
import { eq, desc, and } from "drizzle-orm";
import { CreateGradeBody, UpdateGradeBody } from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/grades", async (req, res) => {
  const studentId = req.query.studentId ? Number(req.query.studentId) : undefined;
  const subjectId = req.query.subjectId ? Number(req.query.subjectId) : undefined;

  const conditions = [];
  if (studentId && !Number.isNaN(studentId)) conditions.push(eq(gradesTable.studentId, studentId));
  if (subjectId && !Number.isNaN(subjectId)) conditions.push(eq(gradesTable.subjectId, subjectId));

  const rows = await db
    .select({
      id: gradesTable.id,
      studentId: gradesTable.studentId,
      subjectId: gradesTable.subjectId,
      score: gradesTable.score,
      maxScore: gradesTable.maxScore,
      term: gradesTable.term,
      notes: gradesTable.notes,
      recordedAt: gradesTable.recordedAt,
      studentFirstName: studentsTable.firstName,
      studentLastName: studentsTable.lastName,
      subjectName: subjectsTable.name,
    })
    .from(gradesTable)
    .innerJoin(studentsTable, eq(gradesTable.studentId, studentsTable.id))
    .innerJoin(subjectsTable, eq(gradesTable.subjectId, subjectsTable.id))
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(desc(gradesTable.recordedAt));

  res.json(
    rows.map((r) => ({
      id: r.id,
      studentId: r.studentId,
      subjectId: r.subjectId,
      studentName: `${r.studentFirstName} ${r.studentLastName}`,
      subjectName: r.subjectName,
      score: Number(r.score),
      maxScore: Number(r.maxScore),
      term: r.term,
      notes: r.notes,
      recordedAt: r.recordedAt.toISOString(),
    })),
  );
});

async function hydrate(id: number) {
  const [r] = await db
    .select({
      id: gradesTable.id,
      studentId: gradesTable.studentId,
      subjectId: gradesTable.subjectId,
      score: gradesTable.score,
      maxScore: gradesTable.maxScore,
      term: gradesTable.term,
      notes: gradesTable.notes,
      recordedAt: gradesTable.recordedAt,
      studentFirstName: studentsTable.firstName,
      studentLastName: studentsTable.lastName,
      subjectName: subjectsTable.name,
    })
    .from(gradesTable)
    .innerJoin(studentsTable, eq(gradesTable.studentId, studentsTable.id))
    .innerJoin(subjectsTable, eq(gradesTable.subjectId, subjectsTable.id))
    .where(eq(gradesTable.id, id));
  return r
    ? {
        id: r.id,
        studentId: r.studentId,
        subjectId: r.subjectId,
        studentName: `${r.studentFirstName} ${r.studentLastName}`,
        subjectName: r.subjectName,
        score: Number(r.score),
        maxScore: Number(r.maxScore),
        term: r.term,
        notes: r.notes,
        recordedAt: r.recordedAt.toISOString(),
      }
    : null;
}

router.post("/grades", async (req, res) => {
  const body = CreateGradeBody.parse(req.body);
  const [row] = await db
    .insert(gradesTable)
    .values({
      studentId: body.studentId,
      subjectId: body.subjectId,
      score: String(body.score),
      maxScore: String(body.maxScore),
      term: body.term,
      notes: body.notes ?? null,
    })
    .returning();
  res.status(201).json(await hydrate(row.id));
});

router.put("/grades/:id", async (req, res) => {
  const id = Number(req.params.id);
  const body = UpdateGradeBody.parse(req.body);
  const [row] = await db
    .update(gradesTable)
    .set({
      studentId: body.studentId,
      subjectId: body.subjectId,
      score: String(body.score),
      maxScore: String(body.maxScore),
      term: body.term,
      notes: body.notes ?? null,
    })
    .where(eq(gradesTable.id, id))
    .returning();
  if (!row) return res.status(404).json({ error: "Grade not found" });
  res.json(await hydrate(row.id));
});

router.delete("/grades/:id", async (req, res) => {
  const id = Number(req.params.id);
  await db.delete(gradesTable).where(eq(gradesTable.id, id));
  res.status(204).send();
});

export default router;
