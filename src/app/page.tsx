"use client";

import { useState, useMemo } from "react";
import { Header } from "@/components/header";
import { NoteForm } from "@/components/note-form";
import { NoteList } from "@/components/note-list";
import { TaskForm } from "@/components/task-form";
import { TaskList } from "@/components/task-list";
import { useNotes } from "@/hooks/use-notes";
import { useTasks } from "@/hooks/use-tasks";
import { useNotifications } from "@/hooks/use-notifications";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Plus, Search } from "lucide-react";
import { AuthGuard } from "@/components/auth-guard";
import { Note, Task } from "@/types";

export default function Home() {
  const { notes, addNote, updateNote, deleteNote } = useNotes();
  const { tasks, addTask, updateTask, deleteTask, toggleComplete, markNotified } = useTasks();
  useNotifications(tasks, markNotified);

  const [activeTab, setActiveTab] = useState("notes");
  const [search, setSearch] = useState("");

  // Note form state
  const [noteFormOpen, setNoteFormOpen] = useState(false);
  const [editingNote, setEditingNote] = useState<Note | null>(null);

  // Task form state
  const [taskFormOpen, setTaskFormOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  const filteredNotes = useMemo(() => {
    if (!search.trim()) return notes;
    const q = search.toLowerCase();
    return notes.filter(
      (n) => n.title.toLowerCase().includes(q) || n.content.toLowerCase().includes(q)
    );
  }, [notes, search]);

  const filteredTasks = useMemo(() => {
    if (!search.trim()) return tasks;
    const q = search.toLowerCase();
    return tasks.filter(
      (t) => t.title.toLowerCase().includes(q) || t.description.toLowerCase().includes(q)
    );
  }, [tasks, search]);

  function handleNoteSubmit(title: string, content: string) {
    if (editingNote) {
      updateNote(editingNote.id, title, content);
    } else {
      addNote(title, content);
    }
    setEditingNote(null);
  }

  function handleEditNote(note: Note) {
    setEditingNote(note);
    setNoteFormOpen(true);
  }

  function handleTaskSubmit(title: string, description: string, scheduledAt: string) {
    if (editingTask) {
      updateTask(editingTask.id, title, description, scheduledAt);
    } else {
      addTask(title, description, scheduledAt);
    }
    setEditingTask(null);
  }

  function handleEditTask(task: Task) {
    setEditingTask(task);
    setTaskFormOpen(true);
  }

  function handleNewClick() {
    if (activeTab === "notes") {
      setEditingNote(null);
      setNoteFormOpen(true);
    } else {
      setEditingTask(null);
      setTaskFormOpen(true);
    }
  }

  return (
    <AuthGuard>
    <div className="min-h-screen bg-background">
      <Header />
      <main className="container mx-auto max-w-3xl px-4 py-6">
        <div className="mb-6 flex items-center gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Buscar..."
              className="pl-9"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <Button onClick={handleNewClick}>
            <Plus className="mr-1 h-4 w-4" />
            {activeTab === "notes" ? "Nota" : "Tarea"}
          </Button>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="mb-4 w-full">
            <TabsTrigger value="notes" className="flex-1">
              Notas ({notes.length})
            </TabsTrigger>
            <TabsTrigger value="tasks" className="flex-1">
              Tareas ({tasks.length})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="notes">
            <NoteList notes={filteredNotes} onEdit={handleEditNote} onDelete={deleteNote} />
          </TabsContent>

          <TabsContent value="tasks">
            <TaskList
              tasks={filteredTasks}
              onEdit={handleEditTask}
              onDelete={deleteTask}
              onToggleComplete={toggleComplete}
            />
          </TabsContent>
        </Tabs>
      </main>

      <NoteForm
        open={noteFormOpen}
        onOpenChange={(open) => {
          setNoteFormOpen(open);
          if (!open) setEditingNote(null);
        }}
        onSubmit={handleNoteSubmit}
        editingNote={editingNote}
      />

      <TaskForm
        open={taskFormOpen}
        onOpenChange={(open) => {
          setTaskFormOpen(open);
          if (!open) setEditingTask(null);
        }}
        onSubmit={handleTaskSubmit}
        editingTask={editingTask}
      />
    </div>
    </AuthGuard>
  );
}
