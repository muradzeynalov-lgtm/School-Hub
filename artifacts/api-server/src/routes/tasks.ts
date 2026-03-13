import { Router, type IRouter } from "express";
import { db, tasksTable, subjectsTable } from "@workspace/db";
import { eq, and, isNull, isNotNull } from "drizzle-orm";
import {
  CreateTaskBody,
  UpdateTaskBody,
  UpdateTaskParams,
  DeleteTaskParams,
  GetTasksQueryParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/", async (req, res) => {
  const query = GetTasksQueryParams.parse(req.query);

  const conditions = [];
  if (query.subjectId !== undefined) {
    conditions.push(eq(tasksTable.subjectId, query.subjectId));
  }
  if (query.completed !== undefined) {
    conditions.push(eq(tasksTable.completed, query.completed));
  }

  const tasks = await db
    .select({
      id: tasksTable.id,
      title: tasksTable.title,
      description: tasksTable.description,
      subjectId: tasksTable.subjectId,
      dueDate: tasksTable.dueDate,
      priority: tasksTable.priority,
      completed: tasksTable.completed,
      type: tasksTable.type,
      createdAt: tasksTable.createdAt,
      subject: {
        id: subjectsTable.id,
        name: subjectsTable.name,
        color: subjectsTable.color,
        teacher: subjectsTable.teacher,
        room: subjectsTable.room,
        createdAt: subjectsTable.createdAt,
      },
    })
    .from(tasksTable)
    .leftJoin(subjectsTable, eq(tasksTable.subjectId, subjectsTable.id))
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(tasksTable.createdAt);

  res.json(tasks);
});

function coerceDates(raw: Record<string, unknown>) {
  return {
    ...raw,
    dueDate: raw.dueDate ? new Date(raw.dueDate as string) : raw.dueDate,
  };
}

router.post("/", async (req, res) => {
  const body = CreateTaskBody.parse(coerceDates(req.body));
  const [task] = await db.insert(tasksTable).values(body).returning();

  let subject = null;
  if (task.subjectId) {
    const subjects = await db.select().from(subjectsTable).where(eq(subjectsTable.id, task.subjectId));
    subject = subjects[0] ?? null;
  }

  res.status(201).json({ ...task, subject });
});

router.put("/:id", async (req, res) => {
  const { id } = UpdateTaskParams.parse(req.params);
  const body = UpdateTaskBody.parse(coerceDates(req.body));

  const updateData: Record<string, unknown> = {};
  if (body.title !== undefined) updateData.title = body.title;
  if (body.description !== undefined) updateData.description = body.description;
  if (body.subjectId !== undefined) updateData.subjectId = body.subjectId;
  if (body.dueDate !== undefined) updateData.dueDate = body.dueDate;
  if (body.priority !== undefined) updateData.priority = body.priority;
  if (body.type !== undefined) updateData.type = body.type;
  if (body.completed !== undefined) updateData.completed = body.completed;

  const [task] = await db
    .update(tasksTable)
    .set(updateData)
    .where(eq(tasksTable.id, id))
    .returning();

  if (!task) {
    res.status(404).json({ message: "Task not found" });
    return;
  }

  let subject = null;
  if (task.subjectId) {
    const subjects = await db.select().from(subjectsTable).where(eq(subjectsTable.id, task.subjectId));
    subject = subjects[0] ?? null;
  }

  res.json({ ...task, subject });
});

router.delete("/:id", async (req, res) => {
  const { id } = DeleteTaskParams.parse(req.params);
  await db.delete(tasksTable).where(eq(tasksTable.id, id));
  res.status(204).send();
});

export default router;
