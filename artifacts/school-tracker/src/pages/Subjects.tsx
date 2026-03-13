import { useState } from "react";
import { 
  useGetSubjects, useCreateSubject, useUpdateSubject, useDeleteSubject, getGetSubjectsQueryKey, Subject 
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Trash2, Edit2, Library, User, MapPin } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Modal } from "@/components/ui/Modal";

// Academic color palette presets
const SUBJECT_COLORS = [
  "#ef4444", "#f97316", "#f59e0b", "#84cc16", "#10b981", 
  "#06b6d4", "#0ea5e9", "#0ea5e9", "#3b82f6", "#6366f1", 
  "#8b5cf6", "#a855f7", "#d946ef", "#ec4899", "#f43f5e"
];

export default function Subjects() {
  const queryClient = useQueryClient();
  const { data: subjects, isLoading } = useGetSubjects();
  
  const { mutate: createSubject, isPending: isCreating } = useCreateSubject({
    mutation: { onSuccess: () => { queryClient.invalidateQueries({ queryKey: getGetSubjectsQueryKey() }); setIsModalOpen(false); resetForm(); } }
  });
  
  const { mutate: updateSubject, isPending: isUpdating } = useUpdateSubject({
    mutation: { onSuccess: () => { queryClient.invalidateQueries({ queryKey: getGetSubjectsQueryKey() }); setIsModalOpen(false); resetForm(); } }
  });

  const { mutate: deleteSubject } = useDeleteSubject({
    mutation: { onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetSubjectsQueryKey() }) }
  });

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  
  // Form State
  const [name, setName] = useState("");
  const [color, setColor] = useState(SUBJECT_COLORS[0]);
  const [teacher, setTeacher] = useState("");
  const [room, setRoom] = useState("");

  const resetForm = () => {
    setName(""); setColor(SUBJECT_COLORS[0]); setTeacher(""); setRoom(""); setEditingId(null);
  };

  const openEditModal = (subject: Subject) => {
    setName(subject.name);
    setColor(subject.color);
    setTeacher(subject.teacher || "");
    setRoom(subject.room || "");
    setEditingId(subject.id);
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const subjectData = {
      name,
      color,
      teacher: teacher || null,
      room: room || null,
    };

    if (editingId) {
      updateSubject({ id: editingId, data: subjectData });
    } else {
      createSubject({ data: subjectData });
    }
  };

  return (
    <div className="space-y-8 pb-20 md:pb-0">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-display font-extrabold text-foreground">Subjects</h1>
          <p className="text-muted-foreground mt-2">Manage your classes and assign colors.</p>
        </div>
        <Button onClick={() => { resetForm(); setIsModalOpen(true); }} className="gap-2 shrink-0">
          <Plus className="w-5 h-5" /> Add Subject
        </Button>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20"><div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div>
      ) : subjects?.length === 0 ? (
        <div className="text-center py-20 bg-card border-2 border-dashed rounded-3xl">
          <div className="bg-indigo-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
            <Library className="w-8 h-8 text-indigo-600" />
          </div>
          <h3 className="text-xl font-bold">No subjects defined</h3>
          <p className="text-muted-foreground mt-1">Add your classes to organize tasks and notes.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <AnimatePresence>
            {subjects?.map((subject) => (
              <motion.div
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                key={subject.id} 
                className="group bg-card border rounded-3xl p-6 shadow-sm hover:shadow-xl transition-all relative overflow-hidden"
              >
                {/* Decorative background element */}
                <div 
                  className="absolute -right-8 -top-8 w-32 h-32 rounded-full opacity-10 transition-transform group-hover:scale-150" 
                  style={{ backgroundColor: subject.color }} 
                />
                
                <div className="flex justify-between items-start mb-6 relative z-10">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl shadow-inner flex items-center justify-center text-white font-bold text-lg" style={{ backgroundColor: subject.color }}>
                      {subject.name.charAt(0).toUpperCase()}
                    </div>
                    <h3 className="text-xl font-display font-bold text-foreground">{subject.name}</h3>
                  </div>
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => openEditModal(subject)} className="p-1.5 text-muted-foreground hover:text-primary bg-white rounded-lg shadow-sm border border-border transition-colors">
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button onClick={() => deleteSubject({ id: subject.id })} className="p-1.5 text-muted-foreground hover:text-destructive bg-white rounded-lg shadow-sm border border-border transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="space-y-3 relative z-10">
                  <div className="flex items-center gap-3 text-muted-foreground">
                    <div className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center shrink-0">
                      <User className="w-4 h-4" />
                    </div>
                    <span className="font-medium text-sm truncate">{subject.teacher || "No teacher assigned"}</span>
                  </div>
                  <div className="flex items-center gap-3 text-muted-foreground">
                    <div className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center shrink-0">
                      <MapPin className="w-4 h-4" />
                    </div>
                    <span className="font-medium text-sm truncate">{subject.room || "No room assigned"}</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title={editingId ? "Edit Subject" : "Create Subject"}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold mb-1.5">Subject Name *</label>
            <input 
              required
              value={name}
              onChange={e => setName(e.target.value)}
              className="w-full px-4 py-3 bg-secondary/50 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
              placeholder="e.g., Advanced Calculus"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold mb-2">Subject Color *</label>
            <div className="flex flex-wrap gap-3">
              {SUBJECT_COLORS.map(c => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setColor(c)}
                  className={`w-10 h-10 rounded-full shadow-inner transition-transform hover:scale-110 ${color === c ? 'ring-4 ring-offset-2 ring-primary scale-110' : ''}`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold mb-1.5">Teacher</label>
              <input 
                value={teacher}
                onChange={e => setTeacher(e.target.value)}
                className="w-full px-4 py-3 bg-secondary/50 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                placeholder="e.g., Prof. Smith"
              />
            </div>
            
            <div>
              <label className="block text-sm font-semibold mb-1.5">Room</label>
              <input 
                value={room}
                onChange={e => setRoom(e.target.value)}
                className="w-full px-4 py-3 bg-secondary/50 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
                placeholder="e.g., Room 402"
              />
            </div>
          </div>

          <div className="pt-4 flex justify-end gap-3">
            <Button type="button" variant="ghost" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="submit" isLoading={isCreating || isUpdating}>
              {editingId ? "Save Changes" : "Create Subject"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
