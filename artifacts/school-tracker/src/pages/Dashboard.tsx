import { useGetTasks, useGetNotes, useGetSubjects } from "@workspace/api-client-react";
import { format } from "date-fns";
import { Clock, CheckCircle2, BookOpen, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import { Link } from "wouter";
import { Badge } from "@/components/ui/Badge";

export default function Dashboard() {
  const { data: tasks, isLoading: tasksLoading } = useGetTasks();
  const { data: notes, isLoading: notesLoading } = useGetNotes();
  const { data: subjects } = useGetSubjects();

  if (tasksLoading || notesLoading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const pendingTasks = tasks?.filter(t => !t.completed) || [];
  const completedTasks = tasks?.filter(t => t.completed) || [];
  const recentNotes = notes?.slice(0, 3) || [];
  
  // Sort tasks by due date (nearest first)
  const upcomingTasks = [...pendingTasks]
    .filter(t => t.dueDate)
    .sort((a, b) => new Date(a.dueDate!).getTime() - new Date(b.dueDate!).getTime())
    .slice(0, 4);

  const container = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
  };

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-8 pb-20 md:pb-0">
      <div>
        <h1 className="text-4xl font-display font-extrabold text-foreground">Welcome back! 👋</h1>
        <p className="text-muted-foreground mt-2 text-lg">Here's what's happening with your classes today.</p>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <motion.div variants={item} className="bg-gradient-to-br from-indigo-500 to-indigo-600 rounded-3xl p-6 text-white shadow-lg shadow-indigo-500/20">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-indigo-100 font-medium mb-1">Pending Tasks</p>
              <h3 className="text-4xl font-display font-bold">{pendingTasks.length}</h3>
            </div>
            <div className="bg-white/20 p-3 rounded-2xl">
              <Clock className="w-6 h-6 text-white" />
            </div>
          </div>
        </motion.div>

        <motion.div variants={item} className="bg-gradient-to-br from-emerald-400 to-emerald-500 rounded-3xl p-6 text-white shadow-lg shadow-emerald-500/20">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-emerald-100 font-medium mb-1">Completed</p>
              <h3 className="text-4xl font-display font-bold">{completedTasks.length}</h3>
            </div>
            <div className="bg-white/20 p-3 rounded-2xl">
              <CheckCircle2 className="w-6 h-6 text-white" />
            </div>
          </div>
        </motion.div>

        <motion.div variants={item} className="bg-white rounded-3xl p-6 border border-border shadow-sm">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-muted-foreground font-medium mb-1">Total Notes</p>
              <h3 className="text-4xl font-display font-bold text-foreground">{notes?.length || 0}</h3>
            </div>
            <div className="bg-primary/10 p-3 rounded-2xl">
              <BookOpen className="w-6 h-6 text-primary" />
            </div>
          </div>
        </motion.div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Upcoming Tasks */}
        <motion.div variants={item} className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-display font-bold">Upcoming Deadlines</h2>
            <Link href="/tasks">
              <span className="text-primary font-medium flex items-center gap-1 hover:gap-2 transition-all cursor-pointer">
                View all <ArrowRight className="w-4 h-4" />
              </span>
            </Link>
          </div>
          
          <div className="space-y-3">
            {upcomingTasks.length === 0 ? (
              <div className="bg-card border-2 border-dashed border-border rounded-2xl p-8 text-center">
                <div className="bg-emerald-100 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3">
                  <CheckCircle2 className="w-6 h-6 text-emerald-600" />
                </div>
                <h3 className="text-lg font-bold">All caught up!</h3>
                <p className="text-muted-foreground text-sm">You have no upcoming deadlines.</p>
              </div>
            ) : (
              upcomingTasks.map(task => {
                const subject = subjects?.find(s => s.id === task.subjectId);
                return (
                  <div key={task.id} className="bg-card border rounded-2xl p-4 flex gap-4 items-center shadow-sm hover:shadow-md transition-all group">
                    <div className="w-2 h-12 rounded-full" style={{ backgroundColor: subject?.color || '#cbd5e1' }} />
                    <div className="flex-1 min-w-0">
                      <h4 className="font-semibold text-foreground truncate">{task.title}</h4>
                      <div className="flex items-center gap-2 mt-1 text-sm text-muted-foreground">
                        <span>{subject?.name || 'General'}</span>
                        <span>•</span>
                        <span className="text-destructive font-medium">Due {format(new Date(task.dueDate!), 'MMM d')}</span>
                      </div>
                    </div>
                    <Badge variant={task.priority === 'high' ? 'danger' : task.priority === 'medium' ? 'warning' : 'success'}>
                      {task.priority}
                    </Badge>
                  </div>
                );
              })
            )}
          </div>
        </motion.div>

        {/* Recent Notes */}
        <motion.div variants={item} className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-display font-bold">Recent Notes</h2>
            <Link href="/notes">
              <span className="text-primary font-medium flex items-center gap-1 hover:gap-2 transition-all cursor-pointer">
                View all <ArrowRight className="w-4 h-4" />
              </span>
            </Link>
          </div>

          <div className="space-y-3">
            {recentNotes.length === 0 ? (
              <div className="bg-card border-2 border-dashed border-border rounded-2xl p-8 text-center">
                <div className="bg-primary/10 w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-3">
                  <BookOpen className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-lg font-bold">No notes yet</h3>
                <p className="text-muted-foreground text-sm">Start documenting your classes.</p>
              </div>
            ) : (
              recentNotes.map(note => {
                const subject = subjects?.find(s => s.id === note.subjectId);
                return (
                  <div key={note.id} className="bg-card border rounded-2xl p-5 shadow-sm hover:shadow-md transition-all cursor-pointer">
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="font-bold text-lg text-foreground">{note.title}</h4>
                      {subject && (
                        <Badge style={{ backgroundColor: `${subject.color}20`, color: subject.color, borderColor: `${subject.color}40` }}>
                          {subject.name}
                        </Badge>
                      )}
                    </div>
                    <p className="text-muted-foreground text-sm line-clamp-2">{note.content}</p>
                  </div>
                );
              })
            )}
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
