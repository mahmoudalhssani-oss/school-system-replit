import { Router, type IRouter } from "express";
import { db, teachersTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { CreateTeacherBody, UpdateTeacherBody } from "@workspace/api-zod";

const router: IRouter = Router();

function serialize(t: typeof teachersTable.$inferSelect) {
  return {
    id: t.id,
    firstName: t.firstName,
    lastName: t.lastName,
    email: t.email,
    phone: t.phone,
    specialty: t.specialty,
    hireDate: t.hireDate,
    createdAt: t.createdAt.toISOString(),
  };
}

router.get("/teachers", async (_req, res) => {
  const rows = await db.select().from(teachersTable).orderBy(desc(teachersTable.createdAt));
  res.json(rows.map(serialize));
});

router.post("/teachers", async (req, res) => {
  const body = CreateTeacherBody.parse(req.body);
  const [row] = await db.insert(teachersTable).values(body).returning();
  res.status(201).json(serialize(row));
});

router.get("/teachers/:id", async (req, res) => {
  const id = Number(req.params.id);
  const [row] = await db.select().from(teachersTable).where(eq(teachersTable.id, id));
  if (!row) return res.status(404).json({ error: "Teacher not found" });
  res.json(serialize(row));
});

router.put("/teachers/:id", async (req, res) => {
  const id = Number(req.params.id);
  const body = UpdateTeacherBody.parse(req.body);
  const [row] = await db.update(teachersTable).set(body).where(eq(teachersTable.id, id)).returning();
  if (!row) return res.status(404).json({ error: "Teacher not found" });
  res.json(serialize(row));
});

router.delete("/teachers/:id", async (req, res) => {
  const id = Number(req.params.id);
  await db.delete(teachersTable).where(eq(teachersTable.id, id));
  res.status(204).send();
});

export default router;
