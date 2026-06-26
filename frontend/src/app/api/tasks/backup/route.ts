import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

const BACKUP_FILE = path.join(process.cwd(), "src/lib/tasks-backup.json");

export async function GET() {
  try {
    if (fs.existsSync(BACKUP_FILE)) {
      const fileContent = fs.readFileSync(BACKUP_FILE, "utf8");
      const tasks = JSON.parse(fileContent);
      return NextResponse.json({ success: true, tasks });
    }
    return NextResponse.json({ success: true, tasks: [] });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { tasks } = body;
    if (!tasks || !Array.isArray(tasks)) {
      return NextResponse.json({ success: false, error: "Invalid tasks array" }, { status: 400 });
    }

    const dir = path.dirname(BACKUP_FILE);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(BACKUP_FILE, JSON.stringify(tasks, null, 2), "utf8");
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
