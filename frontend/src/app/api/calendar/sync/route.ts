import { NextRequest, NextResponse } from "next/server";
import { getValidAccessToken } from "@/lib/calendarTokenManager";
import { supabase } from "@/lib/supabase";
import { TimetableSlot } from "@/components/types";

// Helper to format Date to "10:30 AM" format with zero padding
function formatTime12h(date: Date): string {
  let hours = date.getHours();
  const minutes = date.getMinutes();
  const ampm = hours >= 12 ? "PM" : "AM";
  hours = hours % 12;
  hours = hours ? hours : 12;
  const strMinutes = minutes < 10 ? "0" + minutes : minutes;
  const strHours = hours < 10 ? "0" + hours : hours;
  return `${strHours}:${strMinutes} ${ampm}`;
}

export async function GET() {
  try {
    const accessToken = await getValidAccessToken();
    if (!accessToken) {
      return NextResponse.json({ authenticated: false, message: "Calendar link not authenticated" });
    }

    const now = new Date();
    // Start from beginning of current year to populate all horizons
    const timeMin = new Date(now.getFullYear(), 0, 1).toISOString();
    const timeMax = new Date(now.getFullYear(), 11, 31, 23, 59, 59).toISOString();

    const url = `https://www.googleapis.com/calendar/v3/calendars/primary/events?timeMin=${encodeURIComponent(timeMin)}&timeMax=${encodeURIComponent(timeMax)}&singleEvents=true&orderBy=startTime&maxResults=250`;
    
    const response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    if (!response.ok) {
      const errText = await response.text();
      return NextResponse.json({ error: "Failed to fetch Google Calendar events", details: errText }, { status: response.status });
    }

    const data = await response.json();
    const googleEvents = data.items || [];

    // Filter out Google events representing tasks, and map events to TimetableSlot items
    const mappedSlots: TimetableSlot[] = googleEvents
      .filter((evt: any) => {
        const desc = evt.description || "";
        return !desc.includes("Type: Task");
      })
      .map((evt: any) => {
        const start = new Date(evt.start.dateTime || evt.start.date);
        const end = new Date(evt.end.dateTime || evt.end.date);
        const duration = Math.round((end.getTime() - start.getTime()) / 60000) || 60;
        
        const timeStr = formatTime12h(start);
        const desc = evt.description || "";
        
        let horizon: "day" | "week" | "month" | "year" = "day";
        if (desc.includes("Horizon: week")) horizon = "week";
        else if (desc.includes("Horizon: month")) horizon = "month";
        else if (desc.includes("Horizon: year")) horizon = "year";

        let project = "Google Sync";
        const projectMatch = desc.match(/Project:\s*(.+)/i);
        if (projectMatch) {
          project = projectMatch[1].trim().split("\n")[0];
        }

        let urgency: "low" | "medium" | "high" = "medium";
        const urgencyMatch = desc.match(/Sync Priority:\s*(low|medium|high)/i);
        if (urgencyMatch) {
          urgency = urgencyMatch[1].trim().toLowerCase() as "low" | "medium" | "high";
        }

        const eventIsoDate = start.getFullYear() + "-" + String(start.getMonth() + 1).padStart(2, "0") + "-" + String(start.getDate()).padStart(2, "0");

        return {
          id: evt.id, // Using Google event ID directly
          time: timeStr,
          task_title: evt.summary || "Untitled Event",
          project,
          duration_minutes: duration,
          urgency,
          status: "planned" as const,
          horizon,
          date: eventIsoDate,
        };
      });

    return NextResponse.json({ authenticated: true, slots: mappedSlots });
  } catch (error: any) {
    return NextResponse.json({ error: "Sync error", details: error.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const accessToken = await getValidAccessToken();
    if (!accessToken) {
      return NextResponse.json({ authenticated: false, message: "Calendar link not authenticated" }, { status: 401 });
    }

    const body = await request.json();
    const { slots } = body; // Array of TimetableSlots to push/sync

    if (!slots || !Array.isArray(slots)) {
      return NextResponse.json({ error: "Invalid slot data format" }, { status: 400 });
    }

    const createdSlots: TimetableSlot[] = [];

    // Find new local event slots (non-UUID ids starting with 'e-')
    const localSlots = slots.filter((slot: TimetableSlot) => slot.id && slot.id.startsWith("e-"));

    for (const slot of localSlots) {
      // Build start/end Dates for Google Calendar Event
      let startAt = slot.date ? new Date(slot.date + "T00:00:00") : new Date();
      
      if (slot.horizon === "day") {
        // Convert "10:30 AM" to actual today's Date
        const timeParts = slot.time.match(/(\d+):(\d+)\s*(AM|PM)/i);
        if (timeParts) {
          let hours = parseInt(timeParts[1]);
          const minutes = parseInt(timeParts[2]);
          const ampm = timeParts[3].toUpperCase();
          if (ampm === "PM" && hours < 12) hours += 12;
          if (ampm === "AM" && hours === 12) hours = 0;
          startAt.setHours(hours, minutes, 0, 0);
        }
      } else if (slot.horizon === "week") {
        // Find weekday relative to this week
        const weekdays = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
        const targetDayIdx = weekdays.indexOf(slot.time);
        if (targetDayIdx !== -1) {
          const currentDayIdx = startAt.getDay();
          const diff = targetDayIdx - currentDayIdx;
          startAt.setDate(startAt.getDate() + diff);
          startAt.setHours(9, 0, 0, 0); // Default to 9:00 AM on that day
        }
      } else if (slot.horizon === "month") {
        // Map "Week 1", "Week 2", etc.
        const weekMatch = slot.time.match(/Week\s*(\d)/i);
        if (weekMatch) {
          const targetWeek = parseInt(weekMatch[1]);
          // Set to target week's Monday
          const targetDay = (targetWeek - 1) * 7 + 1;
          startAt.setDate(targetDay);
          startAt.setHours(9, 0, 0, 0);
        }
      } else if (slot.horizon === "year") {
        // Map "Quarter 1", etc.
        const quarterMatch = slot.time.match(/Quarter\s*(\d)/i);
        if (quarterMatch) {
          const targetQuarter = parseInt(quarterMatch[1]);
          const targetMonth = (targetQuarter - 1) * 3; // Jan, Apr, Jul, Oct
          startAt.setMonth(targetMonth, 1);
          startAt.setHours(9, 0, 0, 0);
        }
      }

      const endAt = new Date(startAt.getTime() + slot.duration_minutes * 60000);

      // Create Event on Google Calendar
      const eventBody = {
        summary: slot.task_title,
        description: `Type: Event\nHorizon: ${slot.horizon || "day"}\nProject: ${slot.project}\nSync Priority: ${slot.urgency.toUpperCase()}`,
        start: {
          dateTime: startAt.toISOString(),
          timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC",
        },
        end: {
          dateTime: endAt.toISOString(),
          timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC",
        },
      };

      const createResponse = await fetch("https://www.googleapis.com/calendar/v3/calendars/primary/events", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(eventBody),
      });

      if (createResponse.ok) {
        const createdEvt = await createResponse.json();
        createdSlots.push({
          ...slot,
          id: createdEvt.id, // Update the temporary 'e-' id to Google event ID!
          status: "planned",
        });
      } else {
        const errText = await createResponse.text();
        console.error("Failed to push slot to Google Calendar:", errText);
      }
    }

    return NextResponse.json({ success: true, createdSlots });
  } catch (error: any) {
    return NextResponse.json({ error: "Push sync error", details: error.message }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const accessToken = await getValidAccessToken();
    if (!accessToken) {
      return NextResponse.json({ authenticated: false, message: "Calendar link not authenticated" }, { status: 401 });
    }

    const body = await request.json();
    const { slot } = body; // The updated TimetableSlot object

    if (!slot || !slot.id) {
      return NextResponse.json({ error: "Invalid slot data or missing event ID" }, { status: 400 });
    }

    const isGoogleEvent = slot.id.length > 8 && !slot.id.startsWith("t-") && !slot.id.startsWith("w-") && !slot.id.startsWith("m-") && !slot.id.startsWith("y-");
    if (!isGoogleEvent) {
      return NextResponse.json({ success: true, message: "Local slot updated offline" });
    }

    let startAt = slot.date ? new Date(slot.date + "T00:00:00") : new Date();
    
    if (slot.horizon === "day") {
      const timeParts = slot.time.match(/(\d+):(\d+)\s*(AM|PM)/i);
      if (timeParts) {
        let hours = parseInt(timeParts[1]);
        const minutes = parseInt(timeParts[2]);
        const ampm = timeParts[3].toUpperCase();
        if (ampm === "PM" && hours < 12) hours += 12;
        if (ampm === "AM" && hours === 12) hours = 0;
        startAt.setHours(hours, minutes, 0, 0);
      }
    } else if (slot.horizon === "week") {
      const weekdays = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
      const targetDayIdx = weekdays.indexOf(slot.time);
      if (targetDayIdx !== -1) {
        const currentDayIdx = startAt.getDay();
        const diff = targetDayIdx - currentDayIdx;
        startAt.setDate(startAt.getDate() + diff);
        startAt.setHours(9, 0, 0, 0);
      }
    }

    const endAt = new Date(startAt.getTime() + slot.duration_minutes * 60000);

    const isTask = slot.project === "Task" || slot.status === "pending" || slot.id.startsWith("t-");
    const eventBody = {
      summary: slot.task_title,
      description: `Type: ${isTask ? "Task" : "Event"}\nHorizon: ${slot.horizon || "day"}\nProject: ${slot.project}\nSync Priority: ${slot.urgency.toUpperCase()}`,
      start: {
        dateTime: startAt.toISOString(),
        timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC",
      },
      end: {
        dateTime: endAt.toISOString(),
        timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC",
      },
    };

    const updateResponse = await fetch(`https://www.googleapis.com/calendar/v3/calendars/primary/events/${slot.id}`, {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(eventBody),
    });

    if (updateResponse.ok) {
      return NextResponse.json({ success: true });
    } else {
      const errText = await updateResponse.text();
      console.error("Failed to update Google Calendar event:", errText);
      return NextResponse.json({ error: "Google Calendar API error", details: errText }, { status: updateResponse.status });
    }
  } catch (error: any) {
    return NextResponse.json({ error: "PATCH update sync error", details: error.message }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const accessToken = await getValidAccessToken();
    if (!accessToken) {
      return NextResponse.json({ authenticated: false, message: "Calendar link not authenticated" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ error: "Missing event ID" }, { status: 400 });
    }

    const isGoogleEvent = id.length > 8 && !id.startsWith("t-") && !id.startsWith("w-") && !id.startsWith("m-") && !id.startsWith("y-");
    if (!isGoogleEvent) {
      return NextResponse.json({ success: true, message: "Local slot deleted offline" });
    }

    const deleteResponse = await fetch(`https://www.googleapis.com/calendar/v3/calendars/primary/events/${id}`, {
      method: "DELETE",
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    if (deleteResponse.ok || deleteResponse.status === 404) {
      return NextResponse.json({ success: true });
    } else {
      const errText = await deleteResponse.text();
      console.error("Failed to delete Google Calendar event:", errText);
      return NextResponse.json({ error: "Google Calendar API error", details: errText }, { status: deleteResponse.status });
    }
  } catch (error: any) {
    return NextResponse.json({ error: "DELETE sync error", details: error.message }, { status: 500 });
  }
}
