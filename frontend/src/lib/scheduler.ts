import { TimetableSlot } from "../components/types";

/**
 * Converts a time string (e.g., "09:00 AM", "02:30 PM") into minutes from midnight.
 */
export function timeToMinutes(timeStr: string): number {
  if (!timeStr) return 0;
  const match = timeStr.match(/^(\d+):(\d+)\s*(AM|PM)$/i);
  if (!match) return 0;

  let hours = parseInt(match[1], 10);
  const minutes = parseInt(match[2], 10);
  const ampm = match[3].toUpperCase();

  if (ampm === "PM" && hours < 12) {
    hours += 12;
  } else if (ampm === "AM" && hours === 12) {
    hours = 0;
  }

  return hours * 60 + minutes;
}

/**
 * Converts minutes from midnight back into a standard time string (e.g., "09:00 AM").
 */
export function minutesToTime(mins: number): string {
  const normMins = (mins + 1440) % 1440; // clamp to 24h
  let hours = Math.floor(normMins / 60);
  const minutes = normMins % 60;
  const ampm = hours >= 12 ? "PM" : "AM";

  hours = hours % 12;
  if (hours === 0) hours = 12;

  const minStr = minutes < 10 ? `0${minutes}` : `${minutes}`;
  const hrStr = hours < 10 ? `0${hours}` : `${hours}`;

  return `${hrStr}:${minStr} ${ampm}`;
}

const PRIORITY_RANK: Record<string, number> = { current: 4, high: 3, medium: 2, low: 1 };

/**
 * Detects if there is any overlapping collision between slots.
 * Returns the first conflicting slot that collides with another slot.
 */
export function detectConflict(slots: TimetableSlot[]): TimetableSlot | null {
  const dailySlots = slots.filter((s) => (s.horizon ?? "day") === "day" && s.status !== "pending");
  
  // Group by date to prevent tasks on different days from clashing
  const slotsByDate: Record<string, TimetableSlot[]> = {};
  for (const slot of dailySlots) {
    const d = slot.date || new Date().toISOString().split("T")[0];
    if (!slotsByDate[d]) slotsByDate[d] = [];
    slotsByDate[d].push(slot);
  }

  for (const dateSlots of Object.values(slotsByDate)) {
    const sorted = [...dateSlots].sort((a, b) => timeToMinutes(a.time) - timeToMinutes(b.time));

    for (let i = 0; i < sorted.length; i++) {
      const startA = timeToMinutes(sorted[i].time);
      const endA = startA + sorted[i].duration_minutes;

      for (let j = i + 1; j < sorted.length; j++) {
        const startB = timeToMinutes(sorted[j].time);
        if (startB < endA) {
          const aR = sorted[i].status === "current" ? PRIORITY_RANK.current : (PRIORITY_RANK[sorted[i].urgency] ?? 1);
          const bR = sorted[j].status === "current" ? PRIORITY_RANK.current : (PRIORITY_RANK[sorted[j].urgency] ?? 1);
          return aR >= bR ? sorted[j] : sorted[i];
        }
      }
    }
  }
  return null;
}

/**
 * Generates an optimized, collision-free schedule by dynamically shifting slots.
 * Prioritizes high-urgency or "current" tasks and shifts others down.
 */
export function resolveConflicts(
  slots: TimetableSlot[],
  conflictReason: string = "Calendar overlap detected"
): {
  proposedSlots: TimetableSlot[];
  proposal: {
    conflictReason: string;
    affectedSlots: {
      slotId: string;
      taskTitle: string;
      originalTime: string;
      proposedTime: string;
      shiftMinutes: number;
    }[];
  };
} {
  // 1. Separate daily slots from other horizons (week, month, year, or backlog)
  const nonDailySlots = slots.filter((s) => (s.horizon ?? "day") !== "day" || s.status === "pending");
  const dailySlots = slots.filter((s) => (s.horizon ?? "day") === "day" && s.status !== "pending");

  // 2. Group daily slots by date so scheduling only shifts items on the same day
  const slotsByDate: Record<string, TimetableSlot[]> = {};
  for (const slot of dailySlots) {
    const d = slot.date || new Date().toISOString().split("T")[0];
    if (!slotsByDate[d]) slotsByDate[d] = [];
    slotsByDate[d].push(slot);
  }

  const resolvedDailySlots: TimetableSlot[] = [];
  const affectedSlots: any[] = [];

  // 3. Resolve conflicts independently for each date
  for (const dateSlots of Object.values(slotsByDate)) {
    // Sort slots by priority descending, then by original start time ascending
    const sorted = [...dateSlots].sort((a, b) => {
      const pa = a.status === "current" ? PRIORITY_RANK.current : (PRIORITY_RANK[a.urgency] ?? 1);
      const pb = b.status === "current" ? PRIORITY_RANK.current : (PRIORITY_RANK[b.urgency] ?? 1);
      if (pb !== pa) return pb - pa;
      return timeToMinutes(a.time) - timeToMinutes(b.time);
    });

    const dateProposedSlots: TimetableSlot[] = [];

    for (const slot of sorted) {
      const originalTime = slot.time;
      let proposedTimeMins = timeToMinutes(slot.time);

      // If slot is current, it MUST be locked in place
      if (slot.status === "current") {
        dateProposedSlots.push({ ...slot, status: "current" });
        continue;
      }

      // Check overlap with already placed slots for this specific date
      let hasOverlap = true;
      let iterations = 0;

      while (hasOverlap && iterations < 100) {
        hasOverlap = false;
        const startA = proposedTimeMins;
        const endA = startA + slot.duration_minutes;

        for (const placed of dateProposedSlots) {
          const startP = timeToMinutes(placed.time);
          const endP = startP + placed.duration_minutes;

          // Overlap detected
          if (startA < endP && startP < endA) {
            proposedTimeMins = endP;
            hasOverlap = true;
            break;
          }
        }
        iterations++;
      }

      // If proposed placement exceeds the active work day limit (22:00 PM / 1320 minutes), move to pending pool
      const dayLimit = 22 * 60;
      if (proposedTimeMins + slot.duration_minutes > dayLimit) {
        dateProposedSlots.push({
          ...slot,
          status: "pending",
        });
        continue;
      }

      const proposedTimeStr = minutesToTime(proposedTimeMins);
      const shiftMinutes = proposedTimeMins - timeToMinutes(originalTime);
      const isShifted = shiftMinutes !== 0;

      dateProposedSlots.push({
        ...slot,
        time: proposedTimeStr,
        status: slot.status === "conflict" || isShifted ? "rearranged" : slot.status,
      });

      if (isShifted) {
        affectedSlots.push({
          slotId: slot.id,
          taskTitle: slot.task_title,
          originalTime,
          proposedTime: proposedTimeStr,
          shiftMinutes,
        });
      }
    }

    resolvedDailySlots.push(...dateProposedSlots);
  }

  // 4. Re-combine daily, non-daily, and pending slots back together
  const proposedSlots = [...nonDailySlots, ...resolvedDailySlots];

  // Sort back chronologically for output presentation
  proposedSlots.sort((a, b) => {
    if ((a.horizon ?? "day") !== (b.horizon ?? "day")) return 0;
    return timeToMinutes(a.time) - timeToMinutes(b.time);
  });

  return {
    proposedSlots,
    proposal: {
      conflictReason,
      affectedSlots,
    },
  };
}
