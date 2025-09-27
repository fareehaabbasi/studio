export type Task = {
  id: string;
  title: string;
  description?: string;
  dueDate?: Date;
  isComplete: boolean;
  priority?: number;
  reason?: string;
};
