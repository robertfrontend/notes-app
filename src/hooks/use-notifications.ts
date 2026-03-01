"use client";

import { useEffect, useCallback, useRef } from "react";
import { Task } from "@/types";

export function useNotifications(
  tasks: Task[],
  markNotified: (id: string) => void
) {
  const tasksRef = useRef(tasks);
  tasksRef.current = tasks;

  const requestPermission = useCallback(async () => {
    if (typeof window === "undefined" || !("Notification" in window)) return;
    if (Notification.permission === "default") {
      await Notification.requestPermission();
    }
  }, []);

  useEffect(() => {
    requestPermission();
  }, [requestPermission]);

  useEffect(() => {
    const interval = setInterval(() => {
      if (typeof window === "undefined" || !("Notification" in window)) return;
      if (Notification.permission !== "granted") return;

      const now = new Date();
      for (const task of tasksRef.current) {
        if (task.completed || task.notified) continue;
        const scheduled = new Date(task.scheduledAt);
        if (scheduled <= now) {
          new Notification(`Tarea: ${task.title}`, {
            body: task.description || "Tu tarea programada está lista.",
            icon: "/favicon.ico",
          });
          markNotified(task.id);
        }
      }
    }, 30_000);

    return () => clearInterval(interval);
  }, [markNotified]);
}
