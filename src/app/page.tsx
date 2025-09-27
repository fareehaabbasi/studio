"use client";

import * as React from "react";
import type { Task } from "@/lib/types";
import { getSmartSortedTasks } from "@/app/actions";
import { AppHeader } from "@/components/verdant-list/app-header";
import { TaskList } from "@/components/verdant-list/task-list";
import { AddTaskDialog } from "@/components/verdant-list/add-task-dialog";
import { TaskFilters } from "@/components/verdant-list/task-filters";
import { useToast } from "@/hooks/use-toast";
import { v4 as uuidv4 } from "uuid";
import { Button } from "@/components/ui/button";
import { Sparkles, Loader2 } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

export default function Home() {
  const [tasks, setTasks] = React.useState<Task[]>([]);
  const [filter, setFilter] = React.useState("all");
  const [isMounted, setIsMounted] = React.useState(false);
  const [isSorting, setIsSorting] = React.useState(false);
  const { toast } = useToast();

  React.useEffect(() => {
    try {
      const savedTasks = localStorage.getItem("verdant-tasks");
      if (savedTasks) {
        const parsedTasks = JSON.parse(savedTasks, (key, value) => {
          if (key === "dueDate" && value) {
            return new Date(value);
          }
          return value;
        });
        setTasks(parsedTasks);
      }
    } catch (error) {
      console.error("Failed to load tasks from localStorage", error);
    }
    setIsMounted(true);
  }, []);

  React.useEffect(() => {
    if (isMounted) {
      try {
        localStorage.setItem("verdant-tasks", JSON.stringify(tasks));
      } catch (error) {
        console.error("Failed to save tasks to localStorage", error);
      }
    }
  }, [tasks, isMounted]);

  const handleAddTask = (taskData: Omit<Task, "id" | "isComplete">) => {
    const newTask: Task = {
      ...taskData,
      id: uuidv4(),
      isComplete: false,
    };
    setTasks((prev) => [newTask, ...prev]);
  };

  const handleToggleComplete = (taskId: string) => {
    setTasks(
      tasks.map((task) =>
        task.id === taskId ? { ...task, isComplete: !task.isComplete } : task
      )
    );
  };

  const handleDeleteTask = (taskId: string) => {
    setTasks(tasks.filter((task) => task.id !== taskId));
  };

  const handleUpdateTask = (updatedTask: Task) => {
    setTasks(
      tasks.map((task) => (task.id === updatedTask.id ? updatedTask : task))
    );
  };

  const handleSmartSort = async () => {
    setIsSorting(true);
    try {
      const sortedTasks = await getSmartSortedTasks(tasks);
      setTasks(sortedTasks);
      toast({
        title: "Success",
        description: "Your tasks have been intelligently sorted.",
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Uh oh! Something went wrong.",
        description:
          error instanceof Error ? error.message : "An unknown error occurred.",
      });
    } finally {
      setIsSorting(false);
    }
  };

  const filteredTasks = React.useMemo(() => {
    if (filter === "completed") {
      return tasks.filter((task) => task.isComplete);
    }
    if (filter === "pending") {
      return tasks.filter((task) => !task.isComplete);
    }
    return tasks;
  }, [tasks, filter]);
  
  if (!isMounted) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <AppHeader />
      <main className="container mx-auto max-w-3xl p-4 sm:p-6 md:p-8">
        <div className="flex flex-col-reverse items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
          <TaskFilters currentFilter={filter} onFilterChange={setFilter} />
          <div className="flex w-full sm:w-auto items-center gap-2">
            <Button
              onClick={handleSmartSort}
              disabled={isSorting || tasks.filter(t => !t.isComplete).length === 0}
              className="w-full flex-1 sm:w-auto"
            >
              {isSorting ? (
                <Loader2 className="animate-spin" />
              ) : (
                <Sparkles />
              )}
              <span className="ml-2">Smart Sort</span>
            </Button>
            <AddTaskDialog onAddTask={handleAddTask} />
          </div>
        </div>

        <div className="mt-6">
          {filteredTasks.length > 0 ? (
            <TaskList
              tasks={filteredTasks}
              onToggleComplete={handleToggleComplete}
              onDeleteTask={handleDeleteTask}
              onUpdateTask={handleUpdateTask}
            />
          ) : (
            <div className="mt-16 text-center">
              <Alert className="max-w-md mx-auto">
                 <AlertTitle className="font-headline">
                  {filter === "all" && tasks.length === 0
                    ? "Your list is empty!"
                    : "No tasks found"}
                </AlertTitle>
                <AlertDescription>
                  {filter === "all" && tasks.length === 0
                    ? "Add a new task to get started."
                    : "There are no tasks matching your current filter."}
                </AlertDescription>
              </Alert>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
