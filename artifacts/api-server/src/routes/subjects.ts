import { Router, type IRouter } from "express";
import { db, subjectsTable } from "@workspace/db";
import { eq, desc } from "drizzle-orm";
import { CreateSubjectBody, UpdateSubjectBody } from "@workspace/api-zod";

const router: IRouter = Router();

function serialize(s: typeof subjectsTable.$inferSelect) {
  return {
    id: s.id,
    name: s.name,
    code: s.code,
    description: s.description,
    createdAt: s.createdAt.toISOString(),
  };
}

router.get("/subjects", async (_req, res) => {
  const rows = await db.select().from(subjectsTable).orderBy(desc(subjectsTable.createdAt));
  res.json(rows.map(serialize));
});

router.post("/subjects", async (req, res) => {
  const body = CreateSubjectBody.parse(req.body);
  const [row] = await db.insert(subjectsTable).values(body).returning();
  res.status(201).json(serialize(row));
});

router.put("/subjects/:id", async (req, res) => {
  const id = Number(req.params.id);
  const body = UpdateSubjectBody.parse(req.body);
  const [row] = await db.update(subjectsTable).set(body).where(eq(subjectsTable.id, id)).returning();
  if (!row) return res.status(404).json({ error: "Subject not found" });
  res.json(serialize(row));
});

router.delete("/subjects/:id", async (req, res) => {
  const id = Number(req.params.id);
  await db.delete(subjectsTable).where(eq(subjectsTable.id, id));
  res.status(204).send();
});

export default router;
