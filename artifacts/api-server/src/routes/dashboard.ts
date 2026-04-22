import { Router, type IRouter } from "express";
import { db, studentsTable, teachersTable, classesTable, subjectsTable, gradesTable, attendanceTable, enrollmentsTable } from "@workspace/db";
import { sql, desc, gte } from "drizzle-orm";

const router: IRouter = Router();

router.get("/dashboard/summary", async (_req, res) => {
  const [counts] = await db
    .select({
      studentsCount: sql<number>`(select count(*)::int from ${studentsTable})`,
      teachersCount: sql<number>`(select count(*)::int from ${teachersTable})`,
      classesCount: sql<number>`(select count(*)::int from ${classesTable})`,
      subjectsCount: sql<number>`(select count(*)::int from ${subjectsTable})`,
      averageGrade: sql<number>`coalesce((select avg(${gradesTable.score}::numeric / nullif(${gradesTable.maxScore}::numeric, 0)) * 100 from ${gradesTable}), 0)`,
      attendanceRate: sql<number>`coalesce((select (count(*) filter (where status = 'present'))::numeric * 100.0 / nullif(count(*), 0) from ${attendanceTable}), 0)`,
    })
    .from(sql`(select 1) as _`);

  res.json({
    studentsCount: Number(counts.studentsCount),
    teachersCount: Number(counts.teachersCount),
    classesCount: Number(counts.classesCount),
    subjectsCount: Number(counts.subjectsCount),
    averageGrade: Number(counts.averageGrade),
    attendanceRate: Number(counts.attendanceRate),
  });
});

router.get("/dashboard/grade-distribution", async (_req, res) => {
  const rows = await db
    .select({
      gradeLevel: studentsTable.gradeLevel,
      count: sql<number>`count(*)::int`,
    })
    .from(studentsTable)
    .groupBy(studentsTable.gradeLevel)
    .orderBy(studentsTable.gradeLevel);
  res.json(rows.map((r) => ({ gradeLevel: r.gradeLevel, count: Number(r.count) })));
});

router.get("/dashboard/attendance-overview", async (_req, res) => {
  const since = new Date();
  since.setDate(since.getDate() - 30);
  const sinceStr = since.toISOString().split("T")[0];
  const rows = await db
    .select({
      status: attendanceTable.status,
      count: sql<number>`count(*)::int`,
    })
    .from(attendanceTable)
    .where(gte(attendanceTable.date, sinceStr))
    .groupBy(attendanceTable.status);
  res.json(rows.map((r) => ({ status: r.status, count: Number(r.count) })));
});

router.get("/dashboard/top-students", async (_req, res) => {
  const rows = await db
    .select({
      studentId: studentsTable.id,
      firstName: studentsTable.firstName,
      lastName: studentsTable.lastName,
      gradeLevel: studentsTable.gradeLevel,
      averageScore: sql<number>`avg(${gradesTable.score}::numeric / nullif(${gradesTable.maxScore}::numeric, 0)) * 100`,
    })
    .from(gradesTable)
    .innerJoin(studentsTable, sql`${gradesTable.studentId} = ${studentsTable.id}`)
    .groupBy(studentsTable.id)
    .orderBy(desc(sql`avg(${gradesTable.score}::numeric / nullif(${gradesTable.maxScore}::numeric, 0))`))
    .limit(5);
  res.json(
    rows.map((r) => ({
      studentId: r.studentId,
      firstName: r.firstName,
      lastName: r.lastName,
      gradeLevel: r.gradeLevel,
      averageScore: Number(r.averageScore),
    })),
  );
});

router.get("/dashboard/recent-activity", async (_req, res) => {
  const enrollments = await db
    .select({
      id: enrollmentsTable.id,
      studentFirstName: studentsTable.firstName,
      studentLastName: studentsTable.lastName,
      className: classesTable.name,
      enrolledAt: enrollmentsTable.enrolledAt,
    })
    .from(enrollmentsTable)
    .innerJoin(studentsTable, sql`${enrollmentsTable.studentId} = ${studentsTable.id}`)
    .innerJoin(classesTable, sql`${enrollmentsTable.classId} = ${classesTable.id}`)
    .orderBy(desc(enrollmentsTable.enrolledAt))
    .limit(10);

  const grades = await db
    .select({
      id: gradesTable.id,
      studentFirstName: studentsTable.firstName,
      studentLastName: studentsTable.lastName,
      subjectName: subjectsTable.name,
      score: gradesTable.score,
      maxScore: gradesTable.maxScore,
      recordedAt: gradesTable.recordedAt,
    })
    .from(gradesTable)
    .innerJoin(studentsTable, sql`${gradesTable.studentId} = ${studentsTable.id}`)
    .innerJoin(subjectsTable, sql`${gradesTable.subjectId} = ${subjectsTable.id}`)
    .orderBy(desc(gradesTable.recordedAt))
    .limit(10);

  const items = [
    ...enrollments.map((e) => ({
      id: `enr-${e.id}`,
      type: "enrollment" as const,
      description: `تم تسجيل ${e.studentFirstName} ${e.studentLastName} في ${e.className}`,
      timestamp: e.enrolledAt.toISOString(),
    })),
    ...grades.map((g) => ({
      id: `grd-${g.id}`,
      type: "grade" as const,
      description: `تم تسجيل درجة ${Number(g.score)}/${Number(g.maxScore)} للطالب ${g.studentFirstName} ${g.studentLastName} في ${g.subjectName}`,
      timestamp: g.recordedAt.toISOString(),
    })),
  ]
    .sort((a, b) => b.timestamp.localeCompare(a.timestamp))
    .slice(0, 12);

  res.json(items);
});

export default router;
