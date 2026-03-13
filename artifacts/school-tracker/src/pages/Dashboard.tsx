import { useGetTasks, useUpdateTask, getGetTasksQueryKey, useGetNotes, useGetSubjects, Task } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { format, isToday, isPast } from "date-fns";
import { motion } from "framer-motion";
import { Link } from "wouter";
import { CheckCircle2, BookOpen, ArrowRight, Check, AlertTriangle, Clock, Coins, Trophy } from "lucide-react";
import { cn } from "@/lib/utils";
import { useTokens, PRIORITY_TOKENS, TYPE_BONUS_TOKENS } from "@/contexts/TokenContext";
import { MotivationalQuote } from "@/components/MotivationalQuote";

const TYPE_LABELS: Record<string, string> = {
  homework: "Homework", project: "Project", exam: "Exam", reading: "Reading", other: "Other",
};

const PRIORITY_COLORS: Record<string, string> = {
  high: "#ef4444", medium: "#f59e0b", low: "#10b981",
};

export default function Dashboard() {
  const queryClient = useQueryClient();
  const { tokens, earnTokens } = useTokens();
  const { data: tasks, isLoading: tasksLoading } = useGetTasks();
  const { data: notes } = useGetNotes();
  const { data: subjects } = useGetSubjects();

  const { mutate: updateTask } = useUpdateTask({
    mutation: {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetTasksQueryKey() })
    }
  });

  const toggleComplete = (task: Task) => {
    const nowCompleted = !task.completed;
    updateTask({ id: task.id, data: { completed: nowCompleted } });
    if (nowCompleted) {
      const earned = PRIORITY_TOKENS[task.priority] + TYPE_BONUS_TOKENS[task.type];
      earnTokens(earned, `${TYPE_LABELS[task.type]} completed`);
    }
  };

  const pendingTasks = tasks?.filter(t => !t.completed) ?? [];
  const completedTasks = tasks?.filter(t => t.completed) ?? [];
  const total = tasks?.length ?? 0;
  const completionRate = total > 0 ? Math.round((completedTasks.length / total) * 100) : 0;

  const upcomingTasks = [...pendingTasks]
    .filter(t => t.dueDate)
    .sort((a, b) => new Date(a.dueDate!).getTime() - new Date(b.dueDate!).getTime())
    .slice(0, 5);

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-5 pb-20 md:pb-6">
      <MotivationalQuote />

      {/* Page Title */}
      <div>
        <h1 className="text-xl font-semibold text-foreground">Dashboard</h1>
        <p className="text-sm text-muted-foreground mt-0.5">Here's your school overview for today.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="bg-white border border-border rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs font-medium text-muted-foreground">Pending</p>
            <Clock className="w-4 h-4 text-muted-foreground" />
          </div>
          <p className="text-2xl font-bold text-foreground">{pendingTasks.length}</p>
          <p className="text-xs text-muted-foreground mt-1">tasks remaining</p>
        </div>

        <div className="bg-white border border-border rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs font-medium text-muted-foreground">Completed</p>
            <CheckCircle2 className="w-4 h-4 text-green-500" />
          </div>
          <p className="text-2xl font-bold text-green-600">{completedTasks.length}</p>
          <p className="text-xs text-muted-foreground mt-1">{completionRate}% complete</p>
        </div>

        <div className="bg-white border border-border rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs font-medium text-muted-foreground">Notes</p>
            <BookOpen className="w-4 h-4 text-muted-foreground" />
          </div>
          <p className="text-2xl font-bold text-foreground">{notes?.length ?? 0}</p>
          <p className="text-xs text-muted-foreground mt-1">class notes</p>
        </div>

        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs font-medium text-amber-700">Tokens</p>
            <Coins className="w-4 h-4 text-amber-500" />
          </div>
          <p className="text-2xl font-bold text-amber-700">{tokens.toLocaleString()}</p>
          <p className="text-xs text-amber-600 mt-1">earned so far</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Upcoming Checklist */}
        <div className="lg:col-span-2">
          <div className="bg-white border border-border rounded-lg overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-border">
              <h2 className="text-sm font-semibold text-foreground">Upcoming Tasks</h2>
              <Link href="/tasks">
                <span className="text-xs text-primary font-medium flex items-center gap-1 hover:underline cursor-pointer">
                  View all <ArrowRight className="w-3 h-3" />
                </span>
              </Link>
            </div>

            {tasksLoading ? (
              <div className="flex justify-center py-10">
                <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
              </div>
            ) : upcomingTasks.length === 0 ? (
              <div className="text-center py-10">
                <CheckCircle2 className="w-8 h-8 text-green-400 mx-auto mb-2" />
                <p className="text-sm font-medium text-foreground">All caught up!</p>
                <p className="text-xs text-muted-foreground">No upcoming deadlines.</p>
              </div>
            ) : (
              upcomingTasks.map((task) => {
                const subject = subjects?.find(s => s.id === task.subjectId);
                const overdue = task.dueDate && isPast(new Date(task.dueDate)) && !isToday(new Date(task.dueDate));
                const dueToday = task.dueDate && isToday(new Date(task.dueDate));

                return (
                  <div
                    key={task.id}
                    className={cn(
                      "checklist-item border-b border-border last:border-b-0",
                      "border-l-[3px]"
                    )}
                    style={{ borderLeftColor: PRIORITY_COLORS[task.priority] }}
                  >
                    <button
                      onClick={() => toggleComplete(task)}
                      className="custom-checkbox mt-0.5"
                      title="Mark complete"
                    >
                      <Check className="w-3 h-3 text-transparent" strokeWidth={3} />
                    </button>

                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-foreground truncate">{task.title}</p>
                      <div className="flex items-center gap-2 mt-0.5">
                        {subject && (
                          <span className="text-[11px]" style={{ color: subject.color }}>
                            {subject.name}
                          </span>
                        )}
                        {task.dueDate && (
                          <span className={cn(
                            "text-[11px] flex items-center gap-0.5",
                            overdue ? "text-red-500 font-medium" : dueToday ? "text-amber-600 font-medium" : "text-muted-foreground"
                          )}>
                            {overdue ? <AlertTriangle className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                            {format(new Date(task.dueDate), "MMM d")}
                          </span>
                        )}
                        <span className="text-[11px] text-amber-700">
                          🪙 +{PRIORITY_TOKENS[task.priority] + TYPE_BONUS_TOKENS[task.type]}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Right Panel */}
        <div className="space-y-4">
          {/* Progress */}
          <div className="bg-white border border-border rounded-lg p-4">
            <h3 className="text-sm font-semibold text-foreground mb-3">Progress</h3>
            <div className="h-2 bg-secondary rounded-full overflow-hidden">
              <div
                className="h-full bg-primary rounded-full transition-all duration-500"
                style={{ width: `${completionRate}%` }}
              />
            </div>
            <p className="text-xs text-muted-foreground mt-2">{completionRate}% tasks completed</p>

            <div className="mt-4 space-y-2">
              {subjects?.slice(0, 4).map(subject => {
                const subjectTasks = tasks?.filter(t => t.subjectId === subject.id) ?? [];
                const done = subjectTasks.filter(t => t.completed).length;
                const pct = subjectTasks.length > 0 ? Math.round((done / subjectTasks.length) * 100) : 0;
                return (
                  <div key={subject.id}>
                    <div className="flex items-center justify-between mb-0.5">
                      <span className="text-xs text-muted-foreground truncate">{subject.name}</span>
                      <span className="text-xs font-medium text-foreground">{done}/{subjectTasks.length}</span>
                    </div>
                    <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all"
                        style={{ width: `${pct}%`, backgroundColor: subject.color }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Token Milestone */}
          <div className="bg-gradient-to-br from-amber-400 to-orange-400 rounded-lg p-4 text-white">
            <div className="flex items-center gap-2 mb-2">
              <Trophy className="w-4 h-4" />
              <p className="text-xs font-semibold uppercase tracking-wide">Token Balance</p>
            </div>
            <p className="text-3xl font-bold">{tokens.toLocaleString()}</p>
            <p className="text-xs text-amber-100 mt-1">Complete tasks to earn more tokens!</p>
            <div className="mt-3 bg-white/20 rounded-full h-1.5">
              <div
                className="bg-white rounded-full h-1.5 transition-all"
                style={{ width: `${Math.min((tokens % 100), 100)}%` }}
              />
            </div>
            <p className="text-[10px] text-amber-100 mt-1">{100 - (tokens % 100)} to next milestone</p>
          </div>

          {/* Recent Notes */}
          <div className="bg-white border border-border rounded-lg overflow-hidden">
            <div className="flex items-center justify-between px-4 py-3 border-b border-border">
              <h2 className="text-sm font-semibold text-foreground">Recent Notes</h2>
              <Link href="/notes">
                <span className="text-xs text-primary font-medium flex items-center gap-1 hover:underline cursor-pointer">
                  All <ArrowRight className="w-3 h-3" />
                </span>
              </Link>
            </div>
            {(notes?.slice(0, 3) ?? []).map(note => {
              const subject = subjects?.find(s => s.id === note.subjectId);
              return (
                <div key={note.id} className="px-4 py-3 border-b border-border last:border-b-0 hover:bg-secondary/30 transition-colors cursor-pointer">
                  <p className="text-sm font-medium text-foreground truncate">{note.title}</p>
                  {subject && (
                    <span className="text-[11px]" style={{ color: subject.color }}>{subject.name}</span>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
