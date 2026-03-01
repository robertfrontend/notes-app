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
import { Note } from "@/types";

export function useNotes() {
  const { user } = useAuth();
  const [notes, setNotes] = useState<Note[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!user) {
      setNotes([]);
      setLoaded(true);
      return;
    }

    const q = query(
      collection(getFirebaseDb(), "users", user.uid, "notes"),
      orderBy("createdAt", "desc")
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map((doc) => {
        const d = doc.data();
        return {
          id: doc.id,
          title: d.title,
          content: d.content,
          createdAt: d.createdAt instanceof Timestamp ? d.createdAt.toDate().toISOString() : d.createdAt,
          updatedAt: d.updatedAt instanceof Timestamp ? d.updatedAt.toDate().toISOString() : d.updatedAt,
        } as Note;
      });
      setNotes(data);
      setLoaded(true);
    });

    return unsubscribe;
  }, [user]);

  const addNote = useCallback(
    async (title: string, content: string) => {
      if (!user) return;
      await addDoc(collection(getFirebaseDb(), "users", user.uid, "notes"), {
        title,
        content,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    },
    [user]
  );

  const updateNote = useCallback(
    async (id: string, title: string, content: string) => {
      if (!user) return;
      await updateDoc(doc(getFirebaseDb(), "users", user.uid, "notes", id), {
        title,
        content,
        updatedAt: serverTimestamp(),
      });
    },
    [user]
  );

  const deleteNote = useCallback(
    async (id: string) => {
      if (!user) return;
      await deleteDoc(doc(getFirebaseDb(), "users", user.uid, "notes", id));
    },
    [user]
  );

  return { notes, loaded, addNote, updateNote, deleteNote };
}
