"use server";

import {
  smartTaskPrioritization,
  SmartTaskPrioritizationInput,
} from "@/ai/flows/smart-task-prioritization";
import type { Task } from "@/lib/types";
import { format } from "date-fns";

export async function getSmartSortedTasks(tasks: Task[]): Promise<Task[]> {
  try {
    const incompleteTasks = tasks.filter((task) => !task.isComplete);

    if (incompleteTasks.length === 0) {
      return tasks;
    }

    const aiInputTasks = incompleteTasks.map((task) => ({
      ...task,
      dueDate: task.dueDate ? format(task.dueDate, "yyyy-MM-dd") : undefined,
    }));

    const prioritizedTasks = await smartTaskPrioritization({
      tasks: aiInputTasks,
    });
    
    prioritizedTasks.sort((a, b) => a.priority - b.priority);

    const sortedIncompleteTasks: Task[] = prioritizedTasks.map((pTask) => ({
      ...pTask,
      dueDate: pTask.dueDate ? new Date(pTask.dueDate) : undefined,
    }));

    const completedTasks = tasks.filter((task) => task.isComplete);

    return [...sortedIncompleteTasks, ...completedTasks];
  } catch (error) {
    console.error("Error during smart task prioritization:", error);
    throw new Error("Failed to sort tasks using AI. Please try again.");
  }
}
