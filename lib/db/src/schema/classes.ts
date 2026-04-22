import { pgTable, serial, text, integer, timestamp } from "drizzle-orm/pg-core";
import { teachersTable } from "./teachers";
import { subjectsTable } from "./subjects";

export const classesTable = pgTable("classes", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  gradeLevel: integer("grade_level").notNull(),
  room: text("room"),
  teacherId: integer("teacher_id").references(() => teachersTable.id, { onDelete: "set null" }),
  subjectId: integer("subject_id").references(() => subjectsTable.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export type ClassRoom = typeof classesTable.$inferSelect;
export type InsertClass = typeof classesTable.$inferInsert;
