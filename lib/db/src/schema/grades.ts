import { pgTable, serial, integer, text, timestamp, numeric } from "drizzle-orm/pg-core";
import { studentsTable } from "./students";
import { subjectsTable } from "./subjects";

export const gradesTable = pgTable("grades", {
  id: serial("id").primaryKey(),
  studentId: integer("student_id").notNull().references(() => studentsTable.id, { onDelete: "cascade" }),
  subjectId: integer("subject_id").notNull().references(() => subjectsTable.id, { onDelete: "cascade" }),
  score: numeric("score").notNull(),
  maxScore: numeric("max_score").notNull(),
  term: text("term").notNull(),
  notes: text("notes"),
  recordedAt: timestamp("recorded_at", { withTimezone: true }).defaultNow().notNull(),
});

export type Grade = typeof gradesTable.$inferSelect;
export type InsertGrade = typeof gradesTable.$inferInsert;
