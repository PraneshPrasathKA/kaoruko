import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";

const PROJECTS_DIR = "C:\\Project";

// GET - Scan C:\Project subdirectories and read or generate .kaoruko telemetry context
export async function GET() {
  try {
    if (!fs.existsSync(PROJECTS_DIR)) {
      return NextResponse.json({ success: false, error: `Directory ${PROJECTS_DIR} not found.` }, { status: 404 });
    }

    const files = fs.readdirSync(PROJECTS_DIR);
    const projectsList = [];

    for (const file of files) {
      const fullPath = path.join(PROJECTS_DIR, file);
      const stat = fs.statSync(fullPath);

      if (stat.isDirectory() && !file.startsWith(".") && file !== "node_modules") {
        const kaorukoPath = path.join(fullPath, ".kaoruko");
        const hasKaoruko = fs.existsSync(kaorukoPath) && fs.statSync(kaorukoPath).isDirectory();

        let projectJson: any = {};
        const jsonPath = path.join(kaorukoPath, "project.json");
        const validationErrors: string[] = [];
        let hasValidationIssues = false;

        if (hasKaoruko && fs.existsSync(jsonPath)) {
          try {
            const rawContent = fs.readFileSync(jsonPath, "utf8");
            if (!rawContent.trim()) {
              hasValidationIssues = true;
              validationErrors.push("Metadata file project.json is empty.");
            } else {
              projectJson = JSON.parse(rawContent);
              // Validate schema fields inside parsed json
              const requiredFields = ["id", "title", "status", "priority", "milestones"];
              for (const field of requiredFields) {
                if (projectJson[field] === undefined) {
                  hasValidationIssues = true;
                  validationErrors.push(`Outdated schema in project.json: missing parameter '${field}'`);
                }
              }
            }
          } catch (e) {
            hasValidationIssues = true;
            validationErrors.push("Corrupted metadata file: project.json has invalid JSON syntax.");
            console.error(`Error parsing project.json for ${file}`, e);
          }
        } else if (hasKaoruko) {
          hasValidationIssues = true;
          validationErrors.push("Missing critical metadata file: project.json");
        }

        // Validate markdown files
        if (hasKaoruko) {
          const mdFileNamesToCheck = ["project.md", "roadmap.md", "tasks.md", "notes.md", "context.md"];
          for (const mdName of mdFileNamesToCheck) {
            const mdPath = path.join(kaorukoPath, mdName);
            if (!fs.existsSync(mdPath)) {
              hasValidationIssues = true;
              validationErrors.push(`Missing workspace document: ${mdName}`);
            }
          }
        }

        // 1. Read files if they exist, or build mock fallbacks
        const mdFileNames = ["project.md", "roadmap.md", "tasks.md", "notes.md", "context.md"];
        const virtualFiles: Record<string, string> = {};

        for (const mdName of mdFileNames) {
          const mdPath = path.join(kaorukoPath, mdName);
          if (hasKaoruko && fs.existsSync(mdPath)) {
            virtualFiles[mdName] = fs.readFileSync(mdPath, "utf8");
          } else {
            // Build nice defaults
            if (mdName === "project.md") {
              virtualFiles[mdName] = `# ${file}
Workspace repository scanned dynamically under \`C:\\Project\\${file}\`.

## Context Explorer Status
No active \`.kaoruko/\` directory detected. You can use the AI Projects Cockpit control panel below to automatically scaffold a secure, local \`.kaoruko/\` tracking context directly within this workspace.`;
            } else if (mdName === "roadmap.md") {
              virtualFiles[mdName] = `# Roadmap Timeline - ${file}
- [ ] Initialize \`.kaoruko/\` tracker folder
- [ ] Establish standard local Git watch scripts
- [ ] Configure milestone schedules`;
            } else if (mdName === "tasks.md") {
              virtualFiles[mdName] = `# Tasks Checklist
- [ ] Seed default context guidelines
- [ ] Run initial compiler verify bounds`;
            } else if (mdName === "notes.md") {
              virtualFiles[mdName] = `# Notes & Brainstorming
Use this space to store local notes and architectural findings.`;
            } else {
              virtualFiles[mdName] = `# Workspace Context
Detected path: \`C:\\Project\\${file}\`
Status: Mock sandbox fallback`;
            }
          }
        }

        // Dynamic createdDate and lastUpdated calculation (Method 1: Local Filesystem Stats)
        let dynamicCreatedDate = "Jan 2026";
        let dynamicLastUpdated = "2 Hours Ago";
        try {
          // 1. Get birthtime for Created Date
          const birthtimeDate = stat.birthtime;
          dynamicCreatedDate = birthtimeDate.toLocaleDateString("en-US", {
            year: "numeric",
            month: "short"
          });

          // 2. Identify latest modification among directory and its .kaoruko tracking files
          let lastActiveTime = stat.mtime;

          if (hasKaoruko) {
            const filesInKaoruko = ["project.json", "notes.md", "tasks.md", "project.md", "roadmap.md"];
            for (const f of filesInKaoruko) {
              const fPath = path.join(kaorukoPath, f);
              if (fs.existsSync(fPath)) {
                const fStat = fs.statSync(fPath);
                if (fStat.mtime.getTime() > lastActiveTime.getTime()) {
                  lastActiveTime = fStat.mtime;
                }
              }
            }
          }

          // 3. Format dynamic relative active time indicator
          const diffMs = Date.now() - lastActiveTime.getTime();
          const diffMins = Math.floor(diffMs / 60000);

          if (diffMins < 1) {
            dynamicLastUpdated = "Just now";
          } else if (diffMins === 1) {
            dynamicLastUpdated = "1 minute ago";
          } else if (diffMins < 60) {
            dynamicLastUpdated = `${diffMins} minutes ago`;
          } else {
            const diffHours = Math.floor(diffMins / 60);
            if (diffHours === 1) {
              dynamicLastUpdated = "1 hour ago";
            } else if (diffHours < 24) {
              dynamicLastUpdated = `${diffHours} hours ago`;
            } else {
              const diffDays = Math.floor(diffHours / 24);
              if (diffDays === 1) {
                dynamicLastUpdated = "Yesterday";
              } else {
                dynamicLastUpdated = `${diffDays} days ago`;
              }
            }
          }
        } catch (e) {
          console.error("Failed to calculate filesystem stats dynamically:", e);
        }

        // Merge attributes
        const id = file.toLowerCase().replace(/[^a-z0-9]/g, "-");
        const mergedProject = {
          id: projectJson.id || id,
          folderName: file,
          title: projectJson.title || file,
          description: projectJson.description || `Workspace repository scanned dynamically under ${file}.`,
          local_edits: projectJson.local_edits !== undefined ? projectJson.local_edits : 5,
          git_commits: projectJson.git_commits !== undefined ? projectJson.git_commits : 1,
          build_percentage: projectJson.build_percentage !== undefined ? projectJson.build_percentage : 100,
          progress_percentage: projectJson.progress_percentage !== undefined ? projectJson.progress_percentage : 15,
          status: projectJson.status || "Planning",
          priority: projectJson.priority || "Medium",
          tags: projectJson.tags || ["Workspace", "Detected"],
          current_focus: projectJson.current_focus || "Define architectural bounds and initialize .kaoruko context config.",
          deadline: projectJson.deadline || "2026-09-30",
          start_date: projectJson.start_date || new Date().toISOString().split("T")[0],
          goals: projectJson.goals || [
            `Scaffold base layout modules for ${file}`,
            "Set up continuous integration pipeline benchmarks",
            "Draft roadmap timeline goals"
          ],
          milestones: projectJson.milestones || [
            { title: "Initialize Repository Context", deadline: new Date().toISOString().split("T")[0], completed: false },
            { title: "Build Architecture Layout Specs", deadline: "2026-07-15", completed: false }
          ],
          category: projectJson.category || (file === "personal agent" ? "AI Productivity Platform" : "Software Engineering Module"),
          owner: projectJson.owner || "Operator (Local Dev)",
          createdDate: projectJson.createdDate || dynamicCreatedDate,
          lastUpdated: projectJson.lastUpdated || dynamicLastUpdated,
          hasKaorukoFolder: hasKaoruko,
          hasValidationIssues,
          validationErrors,
          virtualFiles
        };

        projectsList.push(mergedProject);
      }
    }

    return NextResponse.json({ success: true, projects: projectsList });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

// POST - Scaffold the .kaoruko directory inside a project
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { folderName } = body;

    if (!folderName) {
      return NextResponse.json({ success: false, error: "Missing folderName parameter." }, { status: 400 });
    }

    // Security Gate: Enforce that directory resides strictly within C:\Project (no traversals)
    const targetProjectDir = path.resolve(PROJECTS_DIR, folderName);
    if (!targetProjectDir.startsWith(path.resolve(PROJECTS_DIR)) || targetProjectDir === path.resolve(PROJECTS_DIR)) {
      return NextResponse.json({ success: false, error: "Access Denied: Path escapes sandbox boundaries." }, { status: 403 });
    }

    if (!fs.existsSync(targetProjectDir)) {
      return NextResponse.json({ success: false, error: `Directory ${targetProjectDir} does not exist.` }, { status: 404 });
    }

    const kaorukoPath = path.join(targetProjectDir, ".kaoruko");
    if (!fs.existsSync(kaorukoPath)) {
      fs.mkdirSync(kaorukoPath, { recursive: true });
    }

    // Scaffold default project.json
    const id = folderName.toLowerCase().replace(/[^a-z0-9]/g, "-");
    const initialJson = {
      id,
      title: folderName,
      description: `Decoupled operational tracking configurations for ${folderName}.`,
      local_edits: 0,
      git_commits: 0,
      build_percentage: 100,
      progress_percentage: 10,
      status: "Active",
      priority: "Medium",
      tags: ["Scaffolded", "TypeScript"],
      current_focus: "Configure .kaoruko context scopes and outline core sprints.",
      deadline: "2026-09-30",
      start_date: new Date().toISOString().split("T")[0],
      goals: [
        "Initialize project modules",
        "Define target sprint deliverables",
        "Benchmark build latencies"
      ],
      milestones: [
        { title: "Initialize .kaoruko Core Tracker", deadline: new Date().toISOString().split("T")[0], completed: true },
        { title: "Complete Layout Foundations", deadline: "2026-07-25", completed: false }
      ]
    };

    fs.writeFileSync(path.join(kaorukoPath, "project.json"), JSON.stringify(initialJson, null, 2), "utf8");

    // Scaffold markdown scripts
    fs.writeFileSync(
      path.join(kaorukoPath, "project.md"),
      `# ${folderName}
AI operational telemetry and architectural intelligence config.

## Sprints Core
- [x] Create .kaoruko tracker framework configuration
- [ ] Connect repository local index buffers
- [ ] Review performance pipeline constraints`,
      "utf8"
    );

    fs.writeFileSync(
      path.join(kaorukoPath, "roadmap.md"),
      `# Roadmap - ${folderName}
Detailed milestones and timeline boundaries.

## Phase 1: Core Framework Setup
- [x] Design layout specifications
- [x] Configure compiler environments

## Phase 2: Implementation & Tests
- [ ] Code functional core triggers
- [ ] Run test scripts suite`,
      "utf8"
    );

    fs.writeFileSync(
      path.join(kaorukoPath, "tasks.md"),
      `# Active Tasks Log
- [x] Initialize project files
- [/] Build main logic structures
- [ ] Document internal interfaces`,
      "utf8"
    );

    fs.writeFileSync(
      path.join(kaorukoPath, "notes.md"),
      `# Engineering Notes
Store developer guides, visual reference lists, or vector schemas here.`,
      "utf8"
    );

    fs.writeFileSync(
      path.join(kaorukoPath, "context.md"),
      `# 🏛️ Kaoruko Workspace Specification & AI Editing Guardrails

Local repository path: \`C:\\Project\\${folderName}\`
Telemetry status: OPERATIONAL

## 1. Directory Blueprint & Purposes
* **\`.kaoruko/project.json\`** (Structured Telemetry Configuration)
  * **Use:** The primary state engine file for the project's dashboard attributes. Parsed directly by the API.
  * **System Requirement:** Must be valid JSON matching the exact \`ProjectProgress\` schema.
* **\`.kaoruko/project.md\`** (AI Roadmap Strategy)
  * **Use:** High-level strategic roadmap goals, warnings, and architectural specs parsed by the LLM.
* **\`.kaoruko/roadmap.md\`** (Milestone Checklist Log)
  * **Use:** Core milestones timeline and deadlines checked in the interactive tracker grid.
* **\`.kaoruko/tasks.md\`** (Sprint Checklists)
  * **Use:** Task cards grouped into columns (*Completed*, *In Progress*, *Pending*) on the active sprint board.
* **\`.kaoruko/notes.md\`** (Engineering Watcher Saves Activity Feed)
  * **Use:** Terminal log appending real-time file saves and git VCS actions, newest first.
* **\`.kaoruko/context.md\`** (Local OS Boundaries & AI Guardrails)
  * **Use:** The rulebook governing safety limits, path sandbox boundaries, and AI editing rules.

---

## 2. Strict Parameters Specs (Schemas)
* **\`project.json\` Parameters:**
  * \`id\` (\`string\`, required): Unique lowercase identifier.
  * \`title\` (\`string\`, required): Display title of the project workspace.
  * \`description\` (\`string\`, optional): Structural description.
  * \`local_edits\` (\`number\`, default 0): Integer counter of watcher file saves.
  * \`git_commits\` (\`number\`, default 0): Integer counter of VCS commits.
  * \`progress_percentage\` (\`number\` [0-100]): Progress tracking level.
  * \`status\` (\`"Planning" | "Active" | "Paused" | "Completed" | "Archived"\`): Current development status.
  * \`priority\` (\`"Low" | "Medium" | "High" | "Critical"\`): Priority rank.
  * \`tags\` (\`string[]\`): Tag descriptors list.
  * \`current_focus\` (\`string\`): Description of active task.
  * \`deadline\` (\`string\` "YYYY-MM-DD"): Project completion deadline.
  * \`start_date\` (\`string\` "YYYY-MM-DD"): Scaffolding start date.
  * \`goals\` (\`string[]\`): List of high-level sprint goals.
  * \`milestones\` (\`Array<{title: string, deadline: string, completed: boolean}>\`): Ordered checklist of sprint deadlines.

---

## 3. AI Safety Bounds & Guardrail Rules (MANDATORY FOR EDITING AI)
To prevent agentic AI loops from corrupting workspace structures or writing unsafe commands:
1. **No Out-of-Sandbox Operations**: The editing AI must **NEVER** edit files, compile targets, or execute commands outside the project directory root (\`C:\\Project\\${folderName}\`).
2. **Never Edit node_modules or .git**: Paths containing \`node_modules\`, \`.next\`, \`dist\`, \`.git\`, or compiled binaries are strictly restricted.
3. **Persist Comments & Formatting**: When editing typescript files, preserve all existing docstrings, parameters, comments, and styles unless explicitly requested.
4. **Interactive Checkout Gates**: Telemetry modifications to \`project.json\` or checklist statuses on physical disk must go through the **Security Authorization Gate Overlay** to obtain explicit user signature approvals prior to execution.
5. **No Auto-Destruct Commands**: Never run recursive deletes (\`rm -rf\`) or clean commands on workspace dependencies unless manually performed by the developer.`,
      "utf8"
    );

    return NextResponse.json({ success: true, message: `Scaffolded .kaoruko context in ${folderName} successfully.` });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

// PUT - Update project.json telemetry directly on disk
export async function PUT(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      folderName,
      local_edits,
      git_commits,
      progress_percentage,
      status,
      priority,
      milestones,
      fileName,
      fileContent,
      title,
      description,
      category,
      owner,
      createdDate,
      lastUpdated
    } = body;

    if (!folderName) {
      return NextResponse.json({ success: false, error: "Missing folderName parameter." }, { status: 400 });
    }

    // Security Gate: Enforce that directory resides strictly within C:\Project (no traversals)
    const targetProjectDir = path.resolve(PROJECTS_DIR, folderName);
    if (!targetProjectDir.startsWith(path.resolve(PROJECTS_DIR)) || targetProjectDir === path.resolve(PROJECTS_DIR)) {
      return NextResponse.json({ success: false, error: "Access Denied: Path escapes sandbox boundaries." }, { status: 403 });
    }

    const kaorukoPath = path.join(targetProjectDir, ".kaoruko");
    const jsonPath = path.join(kaorukoPath, "project.json");

    if (!fs.existsSync(kaorukoPath)) {
      return NextResponse.json({ success: false, error: "Project has not been scaffolded with .kaoruko context yet." }, { status: 400 });
    }

    // Write markdown file edits to disk if requested
    if (fileName && fileContent !== undefined) {
      const filePath = path.resolve(kaorukoPath, fileName);
      // Ensure file resides strictly inside .kaoruko folder sandbox
      if (filePath.startsWith(kaorukoPath)) {
        fs.writeFileSync(filePath, fileContent, "utf8");
      }
    }

    // Read current project.json to preserve other fields like tags, description, goals
    let currentData = {};
    if (fs.existsSync(jsonPath)) {
      try {
        currentData = JSON.parse(fs.readFileSync(jsonPath, "utf8"));
      } catch (e) { }
    }

    const updatedData = {
      ...currentData,
      local_edits: local_edits !== undefined ? local_edits : (currentData as any).local_edits,
      git_commits: git_commits !== undefined ? git_commits : (currentData as any).git_commits,
      progress_percentage: progress_percentage !== undefined ? progress_percentage : (currentData as any).progress_percentage,
      status: status !== undefined ? status : (currentData as any).status,
      priority: priority !== undefined ? priority : (currentData as any).priority,
      milestones: milestones !== undefined ? milestones : (currentData as any).milestones,
      title: title !== undefined ? title : (currentData as any).title,
      description: description !== undefined ? description : (currentData as any).description,
      category: category !== undefined ? category : (currentData as any).category,
      owner: owner !== undefined ? owner : (currentData as any).owner,
      createdDate: createdDate !== undefined ? createdDate : (currentData as any).createdDate,
      lastUpdated: lastUpdated !== undefined ? lastUpdated : (currentData as any).lastUpdated
    };

    fs.writeFileSync(jsonPath, JSON.stringify(updatedData, null, 2), "utf8");
    return NextResponse.json({ success: true, project: updatedData });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}

// PATCH - Securely repair missing or corrupted telemetry files in .kaoruko folder
export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json();
    const { folderName } = body;

    if (!folderName) {
      return NextResponse.json({ success: false, error: "Missing folderName parameter." }, { status: 400 });
    }

    const targetProjectDir = path.resolve(PROJECTS_DIR, folderName);
    if (!targetProjectDir.startsWith(path.resolve(PROJECTS_DIR)) || targetProjectDir === path.resolve(PROJECTS_DIR)) {
      return NextResponse.json({ success: false, error: "Access Denied: Path escapes sandbox boundaries." }, { status: 403 });
    }

    const kaorukoPath = path.join(targetProjectDir, ".kaoruko");
    if (!fs.existsSync(kaorukoPath)) {
      return NextResponse.json({ success: false, error: "Telemetry folder does not exist." }, { status: 400 });
    }

    // 1. Repair project.json
    const jsonPath = path.join(kaorukoPath, "project.json");
    let currentData: any = {};
    if (fs.existsSync(jsonPath)) {
      try {
        currentData = JSON.parse(fs.readFileSync(jsonPath, "utf8"));
      } catch (e) { }
    }

    const id = folderName.toLowerCase().replace(/[^a-z0-9]/g, "-");
    const repairedData = {
      id: currentData.id || id,
      title: currentData.title || folderName,
      description: currentData.description || `Decoupled operational tracking configurations for ${folderName}.`,
      local_edits: currentData.local_edits !== undefined ? currentData.local_edits : 0,
      git_commits: currentData.git_commits !== undefined ? currentData.git_commits : 0,
      build_percentage: currentData.build_percentage !== undefined ? currentData.build_percentage : 100,
      progress_percentage: currentData.progress_percentage !== undefined ? currentData.progress_percentage : 10,
      status: currentData.status || "Active",
      priority: currentData.priority || "Medium",
      tags: currentData.tags || ["Scaffolded", "TypeScript"],
      current_focus: currentData.current_focus || "Configure .kaoruko context scopes and outline core sprints.",
      deadline: currentData.deadline || "2026-09-30",
      start_date: currentData.start_date || new Date().toISOString().split("T")[0],
      goals: currentData.goals || ["Initialize project modules", "Define target sprint deliverables", "Benchmark build latencies"],
      milestones: currentData.milestones || [
        { title: "Initialize .kaoruko Core Tracker", deadline: new Date().toISOString().split("T")[0], completed: true },
        { title: "Complete Layout Foundations", deadline: "2026-07-25", completed: false }
      ]
    };

    fs.writeFileSync(jsonPath, JSON.stringify(repairedData, null, 2), "utf8");

    // 2. Restore missing Markdown files
    const mdFiles = {
      "project.md": `# ${folderName}
AI operational telemetry and architectural intelligence config.

## Sprints Core
- [x] Create .kaoruko tracker framework configuration
- [ ] Connect repository local index buffers
- [ ] Review performance pipeline constraints`,
      "roadmap.md": `# Roadmap - ${folderName}
Detailed milestones and timeline boundaries.

## Phase 1: Core Framework Setup
- [x] Design layout specifications
- [x] Configure compiler environments

## Phase 2: Implementation & Tests
- [ ] Code functional core triggers
- [ ] Run test scripts suite`,
      "tasks.md": `# Active Tasks Log
- [x] Initialize project files
- [/] Build main logic structures
- [ ] Document internal interfaces`,
      "notes.md": `# Engineering Notes
Store developer guides, visual reference lists, or vector schemas here.`,
      "context.md": `# 🏛️ Kaoruko Workspace Specification & AI Editing Guardrails

Local repository path: \`C:\\Project\\${folderName}\`
Telemetry status: OPERATIONAL

## 1. Directory Blueprint & Purposes
* **\`.kaoruko/project.json\`** (Structured Telemetry Configuration)
  * **Use:** The primary state engine file for the project's dashboard attributes. Parsed directly by the API.
  * **System Requirement:** Must be valid JSON matching the exact \`ProjectProgress\` schema.
* **\`.kaoruko/project.md\`** (AI Roadmap Strategy)
  * **Use:** High-level strategic roadmap goals, warnings, and architectural specs parsed by the LLM.
* **\`.kaoruko/roadmap.md\`** (Milestone Checklist Log)
  * **Use:** Core milestones timeline and deadlines checked in the interactive tracker grid.
* **\`.kaoruko/tasks.md\`** (Sprint Checklists)
  * **Use:** Task cards grouped into columns (*Completed*, *In Progress*, *Pending*) on the active sprint board.
* **\`.kaoruko/notes.md\`** (Engineering Watcher Saves Activity Feed)
  * **Use:** Terminal log appending real-time file saves and git VCS actions, newest first.
* **\`.kaoruko/context.md\`** (Local OS Boundaries & AI Guardrails)
  * **Use:** The rulebook governing safety limits, path sandbox boundaries, and AI editing rules.

---

## 2. Strict Parameters Specs (Schemas)
* **\`project.json\` Parameters:**
  * \`id\` (\`string\`, required): Unique lowercase identifier.
  * \`title\` (\`string\`, required): Display title of the project workspace.
  * \`description\` (\`string\`, optional): Structural description.
  * \`local_edits\` (\`number\`, default 0): Integer counter of watcher file saves.
  * \`git_commits\` (\`number\`, default 0): Integer counter of VCS commits.
  * \`progress_percentage\` (\`number\` [0-100]): Progress tracking level.
  * \`status\` (\`"Planning" | "Active" | "Paused" | "Completed" | "Archived"\`): Current development status.
  * \`priority\` (\`"Low" | "Medium" | "High" | "Critical"\`): Priority rank.
  * \`tags\` (\`string[]\`): Tag descriptors list.
  * \`current_focus\` (\`string\`): Description of active task.
  * \`deadline\` (\`string\` "YYYY-MM-DD"): Project completion deadline.
  * \`start_date\` (\`string\` "YYYY-MM-DD"): Scaffolding start date.
  * \`goals\` (\`string[]\`): List of high-level sprint goals.
  * \`milestones\` (\`Array<{title: string, deadline: string, completed: boolean}>\`): Ordered checklist of sprint deadlines.

---

## 3. AI Safety Bounds & Guardrail Rules (MANDATORY FOR EDITING AI)
To prevent agentic AI loops from corrupting workspace structures or writing unsafe commands:
1. **No Out-of-Sandbox Operations**: The editing AI must **NEVER** edit files, compile targets, or execute commands outside the project directory root (\`C:\\Project\\${folderName}\`).
2. **Never Edit node_modules or .git**: Paths containing \`node_modules\`, \`.next\`, \`dist\`, \`.git\`, or compiled binaries are strictly restricted.
3. **Persist Comments & Formatting**: When editing typescript files, preserve all existing docstrings, parameters, comments, and styles unless explicitly requested.
4. **Interactive Checkout Gates**: Telemetry modifications to \`project.json\` or checklist statuses on physical disk must go through the **Security Authorization Gate Overlay** to obtain explicit user signature approvals prior to execution.
5. **No Auto-Destruct Commands**: Never run recursive deletes (\`rm -rf\`) or clean commands on workspace dependencies unless manually performed by the developer.`
    };

    for (const [mdName, defaultContent] of Object.entries(mdFiles)) {
      const filePath = path.join(kaorukoPath, mdName);
      if (!fs.existsSync(filePath)) {
        fs.writeFileSync(filePath, defaultContent, "utf8");
      }
    }

    return NextResponse.json({ success: true, message: `Repaired .kaoruko context in ${folderName} successfully.` });
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message }, { status: 500 });
  }
}
