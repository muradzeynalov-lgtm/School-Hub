import { Router, type IRouter } from "express";
import healthRouter from "./health";
import subjectsRouter from "./subjects";
import tasksRouter from "./tasks";
import notesRouter from "./notes";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/subjects", subjectsRouter);
router.use("/tasks", tasksRouter);
router.use("/notes", notesRouter);

export default router;
