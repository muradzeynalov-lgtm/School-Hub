import { useState } from "react";
import { 
  useGetNotes, useCreateNote, useUpdateNote, useDeleteNote, getGetNotesQueryKey, 
  useGetSubjects, Note 
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { format } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Trash2, Edit2, BookOpen, Search } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge } from "@/components/ui/Badge";
import { Modal } from "@/components/ui/Modal";

export default function Notes() {
  const queryClient = useQueryClient();
  const { data: notes, isLoading } = useGetNotes();
  const { data: subjects } = useGetSubjects();
  
  const { mutate: createNote, isPending: isCreating } = useCreateNote({
    mutation: { onSuccess: () => { queryClient.invalidateQueries({ queryKey: getGetNotesQueryKey() }); setIsModalOpen(false); resetForm(); } }
  });
  
  const { mutate: updateNote, isPending: isUpdating } = useUpdateNote({
    mutation: { onSuccess: () => { queryClient.invalidateQueries({ queryKey: getGetNotesQueryKey() }); setIsModalOpen(false); resetForm(); } }
  });

  const { mutate: deleteNote } = useDeleteNote({
    mutation: { onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetNotesQueryKey() }) }
  });

  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  
  // Form State
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [subjectId, setSubjectId] = useState("");

  const resetForm = () => {
    setTitle(""); setContent(""); setSubjectId(""); setEditingId(null);
  };

  const openEditModal = (note: Note) => {
    setTitle(note.title);
    setContent(note.content);
    setSubjectId(note.subjectId?.toString() || "");
    setEditingId(note.id);
    setIsModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const noteData = {
      title,
      content,
      subjectId: subjectId ? parseInt(subjectId) : null,
    };

    if (editingId) {
      updateNote({ id: editingId, data: noteData });
    } else {
      createNote({ data: noteData });
    }
  };

  const filteredNotes = notes?.filter(note => 
    note.title.toLowerCase().includes(search.toLowerCase()) || 
    note.content.toLowerCase().includes(search.toLowerCase())
  ).sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());

  return (
    <div className="space-y-8 pb-20 md:pb-0">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl font-display font-extrabold text-foreground">Notes</h1>
          <p className="text-muted-foreground mt-2">Document your learnings and class materials.</p>
        </div>
        <Button onClick={() => { resetForm(); setIsModalOpen(true); }} className="gap-2 shrink-0">
          <Plus className="w-5 h-5" /> New Note
        </Button>
      </div>

      <div className="relative max-w-md">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
        <input 
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search notes..."
          className="w-full pl-11 pr-4 py-3 rounded-2xl bg-card border shadow-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all"
        />
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20"><div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" /></div>
      ) : filteredNotes?.length === 0 ? (
        <div className="text-center py-20 bg-card border-2 border-dashed rounded-3xl">
          <div className="bg-primary/10 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
            <BookOpen className="w-8 h-8 text-primary" />
          </div>
          <h3 className="text-xl font-bold">No notes found</h3>
          <p className="text-muted-foreground mt-1">Start writing something brilliant.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <AnimatePresence>
            {filteredNotes?.map((note) => {
              const subject = subjects?.find(s => s.id === note.subjectId);
              return (
                <motion.div
                  layout
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  key={note.id} 
                  onClick={() => openEditModal(note)}
                  className="group bg-card border rounded-3xl p-6 shadow-sm hover:shadow-xl hover:-translate-y-1 hover:border-primary/30 transition-all cursor-pointer flex flex-col h-64 relative overflow-hidden"
                >
                  <div className="absolute top-0 left-0 w-full h-1" style={{ backgroundColor: subject?.color || 'transparent' }} />
                  
                  <div className="flex justify-between items-start mb-4">
                    <h3 className="text-xl font-bold text-foreground line-clamp-2 pr-4">{note.title}</h3>
                    <button 
                      onClick={(e) => { e.stopPropagation(); deleteNote({ id: note.id }); }}
                      className="p-2 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-full transition-colors opacity-0 group-hover:opacity-100 shrink-0"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  
                  <p className="text-muted-foreground text-sm flex-1 overflow-hidden whitespace-pre-wrap mask-image-bottom">
                    {note.content}
                  </p>
                  
                  <div className="mt-4 pt-4 border-t flex items-center justify-between">
                    {subject ? (
                      <Badge style={{ backgroundColor: `${subject.color}15`, color: subject.color, borderColor: `${subject.color}30` }}>
                        {subject.name}
                      </Badge>
                    ) : (
                      <span className="text-xs text-muted-foreground">General</span>
                    )}
                    <span className="text-xs font-medium text-muted-foreground">
                      {format(new Date(note.updatedAt), "MMM d")}
                    </span>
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
        title={editingId ? "Edit Note" : "Create Note"}
        className="max-w-2xl"
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold mb-1.5">Title *</label>
            <input 
              required
              value={title}
              onChange={e => setTitle(e.target.value)}
              className="w-full px-4 py-3 bg-secondary/50 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all text-lg font-bold"
              placeholder="Give your note a catchy title"
            />
          </div>
          
          <div>
            <label className="block text-sm font-semibold mb-1.5">Content *</label>
            <textarea 
              required
              value={content}
              onChange={e => setContent(e.target.value)}
              rows={8}
              className="w-full px-4 py-3 bg-secondary/50 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all resize-none"
              placeholder="Write down your thoughts..."
            />
          </div>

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

          <div className="pt-4 flex justify-end gap-3">
            <Button type="button" variant="ghost" onClick={() => setIsModalOpen(false)}>Cancel</Button>
            <Button type="submit" isLoading={isCreating || isUpdating}>
              {editingId ? "Save Note" : "Create Note"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
