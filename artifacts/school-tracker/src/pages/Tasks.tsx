import { useState } from "react";
import { 
  useGetTasks, useCreateTask, useUpdateTask, useDeleteTask, getGetTasksQueryKey, 
  useGetSubjects, Task, CreateTaskPriority, CreateTaskType 
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Trash2, Calendar, Edit2, Filter, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";
import { cn } from "@/lib/utils";

export default function Tasks() {
  const queryClient = useQueryClient();
  const { data: tasks, isLoading } = useGetTasks();
  const { data: subjects } = useGetSubjects();
  
  const { mutate: createTask, isPending: isCreating } = useCreateTask({
    mutation: { onSuccess: () => { queryClient.invalidateQueries({ queryKey: getGetTasksQueryKey() }); setIsModalOpen(false); resetForm(); } }
  });
  
  const { mutate: updateTask, isPending: isUpdating } = useUpdateTask({
    mutation: { onSuccess: () => { queryClient.invalidateQueries({ queryKey: getGetTasksQueryKey() }); setIsModalOpen(false); resetForm(); } }
  });

  const { mutate: deleteTask } = useDeleteTask({
    mutation: { onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetTasksQueryKey() }) }
  });

  const [filter, setFilter] = useState<"all" | "pending" | "completed">("all");
  const [subjectFilter, setSubjectFilter] = useState<number | "all">("all");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  
  // Form State
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [subjectId, setSubjectId] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [priority, setPriority] = useState<typeof CreateTaskPriority[keyof typeof CreateTaskPriority]>("medium");
  const [type, setType] = useState<typeof CreateTaskType[keyof typeof CreateTaskType]>("homework");

  const resetForm = () => {
    setTitle(""); setDescription(""); setSubjectId(""); setDueDate(""); setPriority("medium"); setType("homework"); setEditingId(null);
  };

  const openEditModal = (task: Task) => {
    setTitle(task.title);
    setDescription(task.description || "");
    setSubjectId(task.subjectId?.toString() || "");
    setDueDate(task.dueDate ? new Date(task.dueDate).toISOString().split('T')[0] : "");
    setPriority(task.priority);
    setType(task.type);
    setEditingId(task.id);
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
      type
    };

    if (editingId) {
      updateTask({ id: editingId, data: taskData });
    } else {
      createTask({ data: taskData });
    }
  };

  const toggleComplete = (task: Task) => {
    updateTask({ id: task.id, data: { completed: !task.completed } });
  };

  const filteredTasks = tasks?.filter(task => {
    if (filter === "pending" && task.completed) return false;
    if (filter === "completed" && !task.completed) return false;
    if (subjectFilter !== "all" && task.subjectId !== subjectFilter) return false;
    return true;
  }).sort((a, b) => {
    if (a.completed !== b.completed) return a.completed ? 1 : -1;
    if (a.dueDate && b.dueDate) return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
    return 0;
  });

  return (
    <div className="space-y-8 pb-20 md:pb-0">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-display font-extrabold text-foreground">Tasks</h1>
          <p className="text-muted-foreground mt-2">Manage your assignments and deadlines.</p>
        </div>
        <Button onClick={() => { resetForm(); setIsModalOpen(true); }} className="gap-2 shrink-0">
          <Plus className="w-5 h-5" /> New Task
        </Button>
      </div>

      <div className="flex flex-wrap gap-3 items-center bg-card p-2 rounded-2xl border shadow-sm">
        <div className="flex gap-1 bg-secondary/50 p-1 rounded-xl">
          {(["all", "pending", "completed"] as const).map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={cn(
                "px-4 py-2 rounded-lg text-sm font-semibold capitalize transition-all",
                filter === f ? "bg-white text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground hover:bg-white/50"
              )}
            >
              {f}
            </button>
          ))}
        </div>

        <div className="h-8 w-px bg-border mx-2 hidden sm:block" />

        <div className="flex items-center gap-2 flex-1 min-w-[200px]">
          <Filter className="w-4 h-4 text-muted-foreground shrink-0 ml-2" />
          <select 
            className="bg-transparent border-none text-sm font-medium focus:ring-0 w-full cursor-pointer text-foreground outline-none"
            value={subjectFilter}
            onChange={(e) => setSubjectFilter(e.target.value === "all" ? "all" : parseInt(e.target.value))}
          >
            <option value="all">All Subjects</option>
            {subjects?.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
        </div>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20"><div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div>
      ) : filteredTasks?.length === 0 ? (
        <div className="text-center py-20 bg-card border-2 border-dashed rounded-3xl">
          <div className="bg-secondary w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckSquare className="w-8 h-8 text-muted-foreground" />
          </div>
          <h3 className="text-xl font-bold">No tasks found</h3>
          <p className="text-muted-foreground mt-1">You're all caught up! Enjoy your free time.</p>
        </div>
      ) : (
        <div className="space-y-3">
          <AnimatePresence>
            {filteredTasks?.map((task) => {
              const subject = subjects?.find(s => s.id === task.subjectId);
              return (
                <motion.div
                  key={task.id}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className={cn(
                    "group bg-card border rounded-2xl p-4 sm:p-5 flex gap-4 transition-all shadow-sm",
                    task.completed ? "opacity-60 bg-secondary/30" : "hover:shadow-md hover:border-primary/30"
                  )}
                >
                  <button 
                    onClick={() => toggleComplete(task)}
                    className={cn(
                      "w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 mt-0.5 transition-colors",
                      task.completed ? "bg-emerald-500 border-emerald-500 text-white" : "border-muted-foreground/40 hover:border-primary hover:bg-primary/5"
                    )}
                  >
                    {task.completed && <CheckSquare className="w-4 h-4" />}
                  </button>

                  <div className="flex-1 min-w-0">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2">
                      <div>
                        <h3 className={cn("text-lg font-bold transition-all", task.completed ? "line-through text-muted-foreground" : "text-foreground")}>
                          {task.title}
                        </h3>
                        {task.description && <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{task.description}</p>}
                      </div>
                      
                      <div className="flex flex-wrap gap-2 shrink-0">
                        {subject && (
                          <Badge style={{ backgroundColor: `${subject.color}15`, color: subject.color, borderColor: `${subject.color}30` }}>
                            {subject.name}
                          </Badge>
                        )}
                        <Badge variant="outline" className="capitalize">{task.type}</Badge>
                        {!task.completed && (
                          <Badge variant={task.priority === 'high' ? 'danger' : task.priority === 'medium' ? 'warning' : 'success'} className="capitalize">
                            {task.priority}
                          </Badge>
                        )}
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between text-sm">
                      <div className="flex items-center gap-4 text-muted-foreground">
                        {task.dueDate && (
                          <span className={cn("flex items-center gap-1.5", !task.completed && new Date(task.dueDate) < new Date() ? "text-destructive font-medium" : "")}>
                            <Calendar className="w-4 h-4" />
                            {format(new Date(task.dueDate), "MMM d, yyyy")}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-2 opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity">
                        <button onClick={() => openEditModal(task)} className="p-2 text-muted-foreground hover:text-primary hover:bg-primary/10 rounded-lg transition-colors">
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button onClick={() => deleteTask({ id: task.id })} className="p-2 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-lg transition-colors">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>
      )}

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title={editingId ? "Edit Task" : "Create Task"}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold mb-1.5">Task Title *</label>
            <input 
              required
              value={title}
              onChange={e => setTitle(e.target.value)}
              className="w-full px-4 py-3 bg-secondary/50 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
              placeholder="e.g., Read Chapter 4"
            />
          </div>
          
          <div>
            <label className="block text-sm font-semibold mb-1.5">Description</label>
            <textarea 
              value={description}
              onChange={e => setDescription(e.target.value)}
              rows={3}
              className="w-full px-4 py-3 bg-secondary/50 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all resize-none"
              placeholder="Add details..."
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold mb-1.5">Subject</label>
              <select 
                value={subjectId}
                onChange={e => setSubjectId(e.target.value)}
                className="w-full px-4 py-3 bg-secondary/50 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all appearance-none"
              >
                <option value="">None</option>
                {subjects?.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-semibold mb-1.5">Due Date</label>
              <input 
                type="date"
                value={dueDate}
                onChange={e => setDueDate(e.target.value)}
                className="w-full px-4 py-3 bg-secondary/50 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold mb-1.5">Priority</label>
              <select 
                value={priority}
                onChange={e => setPriority(e.target.value as any)}
                className="w-full px-4 py-3 bg-secondary/50 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all appearance-none capitalize"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold mb-1.5">Type</label>
              <select 
                value={type}
                onChange={e => setType(e.target.value as any)}
                className="w-full px-4 py-3 bg-secondary/50 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all appearance-none capitalize"
              >
                <option value="homework">Homework</option>
                <option value="project">Project</option>
                <option value="exam">Exam</option>
                <option value="reading">Reading</option>
                <option value="other">Other</option>
              </select>
            </div>
          </div>

          <div className="pt-4 flex justify-end gap-3">
            <Button type="button" variant="ghost" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="submit" isLoading={isCreating || isUpdating}>
              {editingId ? "Save Changes" : "Create Task"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
