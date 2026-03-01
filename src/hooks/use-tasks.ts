"use client";

import { useState, useEffect, useCallback } from "react";
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp,
  Timestamp,
} from "firebase/firestore";
import { getFirebaseDb } from "@/lib/firebase";
import { useAuth } from "@/contexts/auth-context";
import { Task } from "@/types";

export function useTasks() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!user) {
      setTasks([]);
      setLoaded(true);
      return;
    }

    const q = query(
      collection(getFirebaseDb(), "users", user.uid, "tasks"),
      orderBy("createdAt", "desc")
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map((doc) => {
        const d = doc.data();
        return {
          id: doc.id,
          title: d.title,
          description: d.description,
          scheduledAt: d.scheduledAt,
          completed: d.completed,
          notified: d.notified,
          createdAt: d.createdAt instanceof Timestamp ? d.createdAt.toDate().toISOString() : d.createdAt,
        } as Task;
      });
      setTasks(data);
      setLoaded(true);
    });

    return unsubscribe;
  }, [user]);

  const addTask = useCallback(
    async (title: string, description: string, scheduledAt: string) => {
      if (!user) return;
      await addDoc(collection(getFirebaseDb(), "users", user.uid, "tasks"), {
        title,
        description,
        scheduledAt,
        completed: false,
        notified: false,
        createdAt: serverTimestamp(),
      });
    },
    [user]
  );

  const updateTask = useCallback(
    async (id: string, title: string, description: string, scheduledAt: string) => {
      if (!user) return;
      await updateDoc(doc(getFirebaseDb(), "users", user.uid, "tasks", id), {
        title,
        description,
        scheduledAt,
        notified: false,
      });
    },
    [user]
  );

  const deleteTask = useCallback(
    async (id: string) => {
      if (!user) return;
      await deleteDoc(doc(getFirebaseDb(), "users", user.uid, "tasks", id));
    },
    [user]
  );

  const toggleComplete = useCallback(
    async (id: string) => {
      if (!user) return;
      const task = tasks.find((t) => t.id === id);
      if (!task) return;
      await updateDoc(doc(getFirebaseDb(), "users", user.uid, "tasks", id), {
        completed: !task.completed,
      });
    },
    [user, tasks]
  );

  const markNotified = useCallback(
    async (id: string) => {
      if (!user) return;
      await updateDoc(doc(getFirebaseDb(), "users", user.uid, "tasks", id), {
        notified: true,
      });
    },
    [user]
  );

  return { tasks, loaded, addTask, updateTask, deleteTask, toggleComplete, markNotified };
}
