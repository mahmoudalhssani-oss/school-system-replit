import { Router, type IRouter, type ErrorRequestHandler } from "express";
import healthRouter from "./health";
import dashboardRouter from "./dashboard";
import studentsRouter from "./students";
import teachersRouter from "./teachers";
import subjectsRouter from "./subjects";
import classesRouter from "./classes";
import enrollmentsRouter from "./enrollments";
import gradesRouter from "./grades";
import attendanceRouter from "./attendance";

const router: IRouter = Router();

router.use(healthRouter);
router.use(dashboardRouter);
router.use(studentsRouter);
router.use(teachersRouter);
router.use(subjectsRouter);
router.use(classesRouter);
router.use(enrollmentsRouter);
router.use(gradesRouter);
router.use(attendanceRouter);

const errorHandler: ErrorRequestHandler = (err, req, res, _next) => {
  if (err && typeof err === "object" && "issues" in err && Array.isArray((err as { issues?: unknown }).issues)) {
    res.status(400).json({ error: "Validation error", issues: (err as { issues: unknown[] }).issues });
    return;
  }
  req.log?.error({ err }, "Unhandled route error");
  res.status(500).json({ error: (err as Error)?.message ?? "Internal server error" });
};

router.use(errorHandler);

export default router;
