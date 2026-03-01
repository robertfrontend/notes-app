export interface Note {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

export interface Task {
  id: string;
  title: string;
  description: string;
  scheduledAt: string;
  completed: boolean;
  notified: boolean;
  createdAt: string;
}
