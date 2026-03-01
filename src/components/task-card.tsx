"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Pencil, Trash2, CheckCircle2, Circle } from "lucide-react";
import { Task } from "@/types";

interface TaskCardProps {
  task: Task;
  onEdit: (task: Task) => void;
  onDelete: (id: string) => void;
  onToggleComplete: (id: string) => void;
}

function getStatus(task: Task): { label: string; variant: "default" | "secondary" | "destructive" | "outline" } {
  if (task.completed) return { label: "Completada", variant: "secondary" };
  if (new Date(task.scheduledAt) <= new Date()) return { label: "Vencida", variant: "destructive" };
  return { label: "Pendiente", variant: "outline" };
}

export function TaskCard({ task, onEdit, onDelete, onToggleComplete }: TaskCardProps) {
  const status = getStatus(task);
  const scheduled = new Date(task.scheduledAt).toLocaleDateString("es-ES", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <Card className={task.completed ? "opacity-60" : undefined}>
      <CardHeader className="pb-2">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-start gap-2">
            <Button
              variant="ghost"
              size="icon"
              className="mt-0.5 h-6 w-6 shrink-0"
              onClick={() => onToggleComplete(task.id)}
            >
              {task.completed ? (
                <CheckCircle2 className="h-4 w-4 text-primary" />
              ) : (
                <Circle className="h-4 w-4" />
              )}
            </Button>
            <CardTitle
              className={`text-base leading-tight ${task.completed ? "line-through" : ""}`}
            >
              {task.title}
            </CardTitle>
          </div>
          <Badge variant={status.variant} className="shrink-0 text-xs">
            {status.label}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="pl-12">
        {task.description && (
          <p className="text-sm text-muted-foreground line-clamp-2">{task.description}</p>
        )}
        <div className="mt-3 flex items-center justify-between">
          <p className="text-xs text-muted-foreground/60">{scheduled}</p>
          <div className="flex gap-1">
            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => onEdit(task)}>
              <Pencil className="h-3.5 w-3.5" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 text-destructive"
              onClick={() => onDelete(task.id)}
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
