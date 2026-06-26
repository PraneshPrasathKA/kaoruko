export interface Task {
  id: string;
  title: string;
  description?: string;
  dueDate: Date;
  completed: boolean;
  priority: "low" | "medium" | "high";
  horizon?: "day" | "week" | "month";
}
