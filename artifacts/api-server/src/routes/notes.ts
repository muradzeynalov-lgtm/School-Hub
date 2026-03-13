import { Router, type IRouter } from "express";
import { db, notesTable, subjectsTable } from "@workspace/db";
import { eq, and } from "drizzle-orm";
import {
  CreateNoteBody,
  UpdateNoteBody,
  UpdateNoteParams,
  DeleteNoteParams,
  GetNotesQueryParams,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.get("/", async (req, res) => {
  const query = GetNotesQueryParams.parse(req.query);

  const conditions = [];
  if (query.subjectId !== undefined) {
    conditions.push(eq(notesTable.subjectId, query.subjectId));
  }

  const notes = await db
    .select({
      id: notesTable.id,
      title: notesTable.title,
      content: notesTable.content,
      subjectId: notesTable.subjectId,
      createdAt: notesTable.createdAt,
      updatedAt: notesTable.updatedAt,
      subject: {
        id: subjectsTable.id,
        name: subjectsTable.name,
        color: subjectsTable.color,
        teacher: subjectsTable.teacher,
        room: subjectsTable.room,
        createdAt: subjectsTable.createdAt,
      },
    })
    .from(notesTable)
    .leftJoin(subjectsTable, eq(notesTable.subjectId, subjectsTable.id))
    .where(conditions.length > 0 ? and(...conditions) : undefined)
    .orderBy(notesTable.updatedAt);

  res.json(notes);
});

router.post("/", async (req, res) => {
  const body = CreateNoteBody.parse(req.body);
  const [note] = await db.insert(notesTable).values(body).returning();

  let subject = null;
  if (note.subjectId) {
    const subjects = await db.select().from(subjectsTable).where(eq(subjectsTable.id, note.subjectId));
    subject = subjects[0] ?? null;
  }

  res.status(201).json({ ...note, subject });
});

router.put("/:id", async (req, res) => {
  const { id } = UpdateNoteParams.parse(req.params);
  const body = UpdateNoteBody.parse(req.body);

  const [note] = await db
    .update(notesTable)
    .set({ ...body, updatedAt: new Date() })
    .where(eq(notesTable.id, id))
    .returning();

  if (!note) {
    res.status(404).json({ message: "Note not found" });
    return;
  }

  let subject = null;
  if (note.subjectId) {
    const subjects = await db.select().from(subjectsTable).where(eq(subjectsTable.id, note.subjectId));
    subject = subjects[0] ?? null;
  }

  res.json({ ...note, subject });
});

router.delete("/:id", async (req, res) => {
  const { id } = DeleteNoteParams.parse(req.params);
  await db.delete(notesTable).where(eq(notesTable.id, id));
  res.status(204).send();
});

export default router;
