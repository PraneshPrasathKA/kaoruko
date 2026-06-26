"use client";

import { useCalendarStore } from "../store/calendarStore";
import { useMemo } from "react";
import { Event } from "../types/calendar/event";
import { Task } from "../types/calendar/task";
import { Project } from "../types/calendar/project";

export function useCalendar() {
  const store = useCalendarStore();
  const { events, tasks, projects, currentDate, searchQuery, filters } = store;

  // 1. Central Filtered Items
  const filteredEvents = useMemo(() => {
    if (!filters.showEvents) return [];
    return events.filter((e) => {
      const matchSearch =
        e.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (e.description && e.description.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchSearch;
    });
  }, [events, searchQuery, filters.showEvents]);

  const filteredTasks = useMemo(() => {
    if (!filters.showTasks) return [];
    return tasks.filter((t) => {
      const matchSearch =
        t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (t.description && t.description.toLowerCase().includes(searchQuery.toLowerCase()));
      
      const matchPriority = filters.priority === "all" || t.priority === filters.priority;
      
      return matchSearch && matchPriority;
    });
  }, [tasks, searchQuery, filters.showTasks, filters.priority]);

  const filteredProjects = useMemo(() => {
    if (!filters.showProjects) return [];
    return projects.filter((p) => {
      const matchSearch =
        p.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (p.description && p.description.toLowerCase().includes(searchQuery.toLowerCase()));
      
      const matchStatus = filters.status === "all" || p.status === filters.status;
      
      return matchSearch && matchStatus;
    });
  }, [projects, searchQuery, filters.showProjects, filters.status]);

  // 2. Active Date Range Helpers (Day, Week, Month bounds)
  const rangeBounds = useMemo(() => {
    const y = currentDate.getFullYear();
    const m = currentDate.getMonth();
    const d = currentDate.getDate();

    // Day Range bounds
    const dayStart = new Date(y, m, d, 0, 0, 0, 0);
    const dayEnd = new Date(y, m, d, 23, 59, 59, 999);

    // Week Range bounds (Sunday to Saturday)
    const currentDayOfWeek = currentDate.getDay();
    const weekStart = new Date(currentDate);
    weekStart.setDate(d - currentDayOfWeek);
    weekStart.setHours(0, 0, 0, 0);
    
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 6);
    weekEnd.setHours(23, 59, 59, 999);

    // Month Range bounds
    const monthStart = new Date(y, m, 1, 0, 0, 0, 0);
    const monthEnd = new Date(y, m + 1, 0, 23, 59, 59, 999);

    return {
      day: { start: dayStart, end: dayEnd },
      week: { start: weekStart, end: weekEnd },
      month: { start: monthStart, end: monthEnd },
    };
  }, [currentDate]);

  // Navigate view range increments
  const navigateNext = () => {
    const copy = new Date(currentDate);
    if (store.view === "month") {
      copy.setMonth(copy.getMonth() + 1);
    } else if (store.view === "week") {
      copy.setDate(copy.getDate() + 7);
    } else if (store.view === "day") {
      copy.setDate(copy.getDate() + 1);
    } else {
      copy.setMonth(copy.getMonth() + 3); // timeline scrolls quarterly
    }
    store.setCurrentDate(copy);
  };

  const navigatePrev = () => {
    const copy = new Date(currentDate);
    if (store.view === "month") {
      copy.setMonth(copy.getMonth() - 1);
    } else if (store.view === "week") {
      copy.setDate(copy.getDate() - 7);
    } else if (store.view === "day") {
      copy.setDate(copy.getDate() - 1);
    } else {
      copy.setMonth(copy.getMonth() - 3);
    }
    store.setCurrentDate(copy);
  };

  const navigateToday = () => {
    store.setCurrentDate(new Date());
  };

  return {
    ...store,
    filteredEvents,
    filteredTasks,
    filteredProjects,
    rangeBounds,
    navigateNext,
    navigatePrev,
    navigateToday,
  };
}
