import { useState } from "react";
import {
  useGetTasks, useCreateTask, useUpdateTask, useDeleteTask, getGetTasksQueryKey,
  useGetSubjects, Task, CreateTaskPriority, CreateTaskType
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { format, isPast, isToday } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Trash2, Calendar, Edit2, Filter, Check, AlertTriangle, Clock, ChevronDown, ChevronUp } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";
import { useTokens, PRIORITY_TOKENS, TYPE_BONUS_TOKENS } from "@/contexts/TokenContext";
import { MotivationalQuote } from "@/components/MotivationalQuote";

const PRIORITY_COLORS: Record<string, string> = {
  high: "#ef4444",
  medium: "#f59e0b",
  low: "#10b981",
};

const TYPE_LABELS: Record<string, string> = {
  homework: "Homework",
  project: "Project",
  exam: "Exam",
  reading: "Reading",
  other: "Other",
};

export default function Tasks() {
  const queryClient = useQueryClient();
  const { earnTokens } = useTokens();
  const { data: tasks, isLoading } = useGetTasks();
  const { data: subjects } = useGetSubjects();

  const { mutate: createTask, isPending: isCreating } = useCreateTask({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetTasksQueryKey() });
        setIsModalOpen(false);
        resetForm();
      }
    }
  });

  const { mutate: updateTask } = useUpdateTask({
    mutation: {
      onSuccess: (data, variables) => {
        queryClient.invalidateQueries({ queryKey: getGetTasksQueryKey() });
        setIsModalOpen(false);
        resetForm();
      }
    }
  });

  const { mutate: deleteTask } = useDeleteTask({
    mutation: { onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetTasksQueryKey() }) }
  });

  const [filter, setFilter] = useState<"all" | "pending" | "completed">("pending");
  const [subjectFilter, setSubjectFilter] = useState<number | "all">("all");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [showFilters, setShowFilters] = useState(false);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [subjectId, setSubjectId] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [priority, setPriority] = useState<typeof CreateTaskPriority[keyof typeof CreateTaskPriority]>("medium");
  const [type, setType] = useState<typeof CreateTaskType[keyof typeof CreateTaskType]>("homework");

  const resetForm = () => {
    setTitle(""); setDescription(""); setSubjectId(""); setDueDate("");
    setPriority("medium"); setType("homework"); setEditingTask(null);
  };

  const openEditModal = (task: Task) => {
    setTitle(task.title);
    setDescription(task.description || "");
    setSubjectId(task.subjectId?.toString() || "");
    setDueDate(task.dueDate ? new Date(task.dueDate).toISOString().split("T")[0] : "");
    setPriority(task.priority);
    setType(task.type);
    setEditingTask(task);
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const taskData = {
      title,
      description: description || null,
      subjectId: subjectId ? parseInt(subjectId) : null,
      dueDate: dueDate ? new Date(dueDate).toISOString() : null,
      priority,
      type,
    };
    if (editingTask) {
      updateTask({ id: editingTask.id, data: taskData });
    } else {
      createTask({ data: taskData });
    }
  };

  const toggleComplete = (task: Task) => {
    const nowCompleted = !task.completed;
    updateTask({ id: task.id, data: { completed: nowCompleted } });
    if (nowCompleted) {
      const tokens = PRIORITY_TOKENS[task.priority] + TYPE_BONUS_TOKENS[task.type];
      earnTokens(tokens, `${TYPE_LABELS[task.type]} completed`);
    }
  };

  const filteredTasks = tasks?.filter(task => {
    if (filter === "pending" && task.completed) return false;
    if (filter === "completed" && !task.completed) return false;
    if (subjectFilter !== "all" && task.subjectId !== subjectFilter) return false;
    return true;
  }).sort((a, b) => {
    if (a.completed !== b.completed) return a.completed ? 1 : -1;
    if (a.dueDate && b.dueDate) return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
    if (a.dueDate && !b.dueDate) return -1;
    if (!a.dueDate && b.dueDate) return 1;
    const priorityOrder = { high: 0, medium: 1, low: 2 };
    return priorityOrder[a.priority] - priorityOrder[b.priority];
  }) ?? [];

  const pendingCount = tasks?.filter(t => !t.completed).length ?? 0;
  const completedCount = tasks?.filter(t => t.completed).length ?? 0;

  return (
    <div className="space-y-5 pb-20 md:pb-6">
      <MotivationalQuote />

      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-semibold text-foreground">Tasks</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {pendingCount} pending · {completedCount} completed
          </p>
        </div>
        <button
          onClick={() => { resetForm(); setIsModalOpen(true); }}
          className="flex items-center gap-1.5 bg-primary text-white text-sm font-medium px-4 py-2 rounded-md hover:bg-primary/90 transition-colors"
        >
          <Plus className="w-4 h-4" />
          Add Task
        </button>
      </div>

      {/* Filter Bar */}
      <div className="bg-white border border-border rounded-lg overflow-hidden">
        <div className="flex items-center justify-between px-4 py-2.5 border-b border-border">
          <div className="flex gap-1">
            {(["all", "pending", "completed"] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={cn(
                  "px-3 py-1.5 rounded text-xs font-medium capitalize transition-colors",
                  filter === f
                    ? "bg-primary text-white"
                    : "text-muted-foreground hover:bg-secondary"
                )}
              >
                {f}
                <span className="ml-1.5 opacity-70">
                  {f === "all" ? tasks?.length : f === "pending" ? pendingCount : completedCount}
                </span>
              </button>
            ))}
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
          >
            <Filter className="w-3.5 h-3.5" />
            Filter
            {showFilters ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
          </button>
        </div>

        {showFilters && (
          <div className="px-4 py-3 border-b border-border bg-secondary/30">
            <div className="flex items-center gap-2">
              <label className="text-xs font-medium text-muted-foreground whitespace-nowrap">Subject:</label>
              <select
                className="text-xs border border-border rounded px-2 py-1 bg-white focus:outline-none focus:ring-1 focus:ring-primary"
                value={subjectFilter}
                onChange={(e) => setSubjectFilter(e.target.value === "all" ? "all" : parseInt(e.target.value))}
              >
                <option value="all">All Subjects</option>
                {subjects?.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
          </div>
        )}

        {/* Checklist */}
        {isLoading ? (
          <div className="flex justify-center py-16">
            <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
          </div>
        ) : filteredTasks.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-12 h-12 bg-secondary rounded-full flex items-center justify-center mx-auto mb-3">
              <Check className="w-6 h-6 text-muted-foreground" />
            </div>
            <p className="text-sm font-medium text-foreground">
              {filter === "completed" ? "No completed tasks yet" : "No tasks here!"}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              {filter === "pending" ? "You're all caught up!" : "Try a different filter."}
            </p>
          </div>
        ) : (
          <AnimatePresence initial={false}>
            {filteredTasks.map((task, index) => {
              const subject = subjects?.find(s => s.id === task.subjectId);
              const overdue = task.dueDate && !task.completed && isPast(new Date(task.dueDate)) && !isToday(new Date(task.dueDate));
              const dueToday = task.dueDate && isToday(new Date(task.dueDate));

              return (
                <motion.div
                  key={task.id}
                  layout
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0, height: 0 }}
                  className={cn(
                    "checklist-item group",
                    task.completed && "completed",
                    index < filteredTasks.length - 1 && "border-b-0 border-t-0",
                    !task.completed && "border-l-[3px]"
                  )}
                  style={!task.completed ? { borderLeftColor: PRIORITY_COLORS[task.priority] } : undefined}
                >
                  {/* Checkbox */}
                  <button
                    onClick={() => toggleComplete(task)}
                    className={cn("custom-checkbox mt-0.5", task.completed && "checked")}
                    title={task.completed ? "Mark incomplete" : "Mark complete"}
                  >
                    {task.completed && <Check className="w-3 h-3 text-white" strokeWidth={3} />}
                  </button>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1 min-w-0">
                        <span className={cn(
                          "text-sm font-medium leading-snug",
                          task.completed ? "line-through text-muted-foreground" : "text-foreground"
                        )}>
                          {task.title}
                        </span>
                        {task.description && (
                          <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{task.description}</p>
                        )}
                        <div className="flex flex-wrap items-center gap-2 mt-1.5">
                          {subject && (
                            <span
                              className="text-[11px] font-medium px-2 py-0.5 rounded-full"
                              style={{ backgroundColor: `${subject.color}18`, color: subject.color }}
                            >
                              {subject.name}
                            </span>
                          )}
                          <span className="text-[11px] text-muted-foreground bg-secondary px-2 py-0.5 rounded-full capitalize">
                            {TYPE_LABELS[task.type]}
                          </span>
                          {task.dueDate && (
                            <span className={cn(
                              "text-[11px] flex items-center gap-1",
                              overdue ? "text-red-500 font-medium" : dueToday ? "text-amber-600 font-medium" : "text-muted-foreground"
                            )}>
                              {overdue ? <AlertTriangle className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                              {overdue ? "Overdue · " : dueToday ? "Due today · " : ""}
                              {format(new Date(task.dueDate), "MMM d")}
                            </span>
                          )}
                          {!task.completed && (
                            <span className="text-[11px] text-amber-700 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full font-medium">
                              🪙 +{PRIORITY_TOKENS[task.priority] + TYPE_BONUS_TOKENS[task.type]}
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity shrink-0">
                        <button
                          onClick={() => openEditModal(task)}
                          className="p-1.5 text-muted-foreground hover:text-primary hover:bg-primary/8 rounded transition-colors"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => deleteTask({ id: task.id })}
                          className="p-1.5 text-muted-foreground hover:text-destructive hover:bg-destructive/8 rounded transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        )}
      </div>

      {/* Add Task Modal */}
      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={editingTask ? "Edit Task" : "Add Task"}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-muted-foreground mb-1.5 uppercase tracking-wide">Title *</label>
            <input
              required
              value={title}
              onChange={e => setTitle(e.target.value)}
              className="w-full px-3 py-2.5 border border-border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
              placeholder="e.g., Read Chapter 4"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-muted-foreground mb-1.5 uppercase tracking-wide">Description</label>
            <textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              rows={2}
              className="w-full px-3 py-2.5 border border-border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all resize-none"
              placeholder="Optional details..."
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1.5 uppercase tracking-wide">Subject</label>
              <select
                value={subjectId}
                onChange={e => setSubjectId(e.target.value)}
                className="w-full px-3 py-2.5 border border-border rounded-md text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
              >
                <option value="">None</option>
                {subjects?.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1.5 uppercase tracking-wide">Due Date</label>
              <input
                type="date"
                value={dueDate}
                onChange={e => setDueDate(e.target.value)}
                className="w-full px-3 py-2.5 border border-border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1.5 uppercase tracking-wide">Priority</label>
              <select
                value={priority}
                onChange={e => setPriority(e.target.value as any)}
                className="w-full px-3 py-2.5 border border-border rounded-md text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
              >
                <option value="low">Low (+{PRIORITY_TOKENS.low} tokens)</option>
                <option value="medium">Medium (+{PRIORITY_TOKENS.medium} tokens)</option>
                <option value="high">High (+{PRIORITY_TOKENS.high} tokens)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-muted-foreground mb-1.5 uppercase tracking-wide">Type</label>
              <select
                value={type}
                onChange={e => setType(e.target.value as any)}
                className="w-full px-3 py-2.5 border border-border rounded-md text-sm bg-white focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
              >
                <option value="homework">Homework (+{TYPE_BONUS_TOKENS.homework})</option>
                <option value="project">Project (+{TYPE_BONUS_TOKENS.project})</option>
                <option value="exam">Exam (+{TYPE_BONUS_TOKENS.exam})</option>
                <option value="reading">Reading (+{TYPE_BONUS_TOKENS.reading})</option>
                <option value="other">Other (+{TYPE_BONUS_TOKENS.other})</option>
              </select>
            </div>
          </div>

          <div className="pt-2 flex justify-end gap-2">
            <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-sm font-medium text-muted-foreground hover:text-foreground border border-border rounded-md transition-colors">
              Cancel
            </button>
            <button type="submit" className="px-4 py-2 text-sm font-medium bg-primary text-white rounded-md hover:bg-primary/90 transition-colors">
              {editingTask ? "Save Changes" : "Add Task"}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
