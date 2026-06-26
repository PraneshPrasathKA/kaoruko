export interface Project {
  id: string;
  title: string;
  description?: string;
  startDate: Date;
  endDate: Date;
  progress: number; // 0 to 100
  status: "planned" | "active" | "completed";
  color: string; // hex or HSL glow token
}
