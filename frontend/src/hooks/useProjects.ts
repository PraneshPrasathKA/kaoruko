"use client";

import { useCalendarStore } from "../store/calendarStore";
import { useMemo } from "react";
import { Project } from "../types/calendar/project";

export function useProjects() {
  const { projects, tasks, updateProject, deleteProject, addProject } = useCalendarStore();

  // Aggregate project intelligence and task relationship stats
  const projectStats = useMemo(() => {
    return projects.map((p) => {
      // Map tasks belonging to this project (matching by title keywords in description/title for demonstration)
      const projectTasks = tasks.filter((t) => {
        const titleMatch = t.title.toLowerCase().includes(p.title.toLowerCase());
        const descMatch = t.description?.toLowerCase().includes(p.title.toLowerCase()) || false;
        return titleMatch || descMatch;
      });

      const totalTasks = projectTasks.length;
      const completedTasks = projectTasks.filter((t) => t.completed).length;
      const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : p.progress;

      // Project span calculation in days
      const durationDays = Math.ceil((p.endDate.getTime() - p.startDate.getTime()) / (1000 * 60 * 60 * 24));
      
      // Estimated remaining days
      const today = new Date();
      let remainingDays = 0;
      if (today < p.endDate) {
        const activeStart = today > p.startDate ? today : p.startDate;
        remainingDays = Math.ceil((p.endDate.getTime() - activeStart.getTime()) / (1000 * 60 * 60 * 24));
      }

      return {
        ...p,
        totalTasks,
        completedTasks,
        completionRate,
        durationDays,
        remainingDays: Math.max(0, remainingDays),
      };
    });
  }, [projects, tasks]);

  // Bulk status update trigger
  const setProjectProgress = (id: string, progress: number) => {
    const match = projects.find((p) => p.id === id);
    if (match) {
      const nextStatus = progress === 100 ? "completed" : progress > 0 ? "active" : "planned";
      updateProject({
        ...match,
        progress,
        status: nextStatus,
      });
    }
  };

  return {
    projects: projectStats,
    addProject,
    updateProject,
    deleteProject,
    setProjectProgress,
  };
}
