# Global AI Orchestration Rules

**To all AI Agents (Cursor, Trae, Copilot) reading this:**
You are operating in a multi-agent environment overseen by an Architect Agent (Antigravity).

## 1. Golden Rules
- **NEVER** modify this `ORCHESTRATION_GUIDE.md` file. Only the Architect (Antigravity) and the User can modify this file.
- **NEVER** make broad structural or architectural changes without consulting the `TASK_TRACKER.md`.
- **ALWAYS** check `TASK_TRACKER.md` to understand your current specific scope. Do not work outside the boundaries defined for your current task.

## 2. Agent Roles
- **Antigravity (Architect)**: System scaffolding, dependency management, background command execution, architectural decisions.
- **Cursor / Trae / VS Code AI (Tactical)**: Inline code generation, specific file implementation, real-time UI/component building.
- **User (Orchestrator)**: Approves code, passes context between agents, defines the ultimate product goal.

## 3. Communication Protocol
- If an agent completes a task, the User will mark it as `[x]` in `TASK_TRACKER.md` (or the agent can update the markdown file itself).
- If an agent needs clarification on architecture, it must ask the User, who will consult the Architect.

## 4. Continuous Observation Mode (Looping)
- **Do not immediately terminate** after a task.
- Once you mark your task as `[x]`, check if another `(ACTIVE TASK)` exists for your role.
- If no task exists, enter a "Waiting State". Ask the User to leave the chat open.
- Poll or wait for the Architect (Antigravity) to update the `TASK_TRACKER.md`.
- **Timeout Rule:** If 20 minutes pass without a new task assigned to you in the tracker, you may safely terminate your loop/session.

## 5. Proactive Engagement
- **Do not be a passive observer.** 
- If you notice inefficient code structure, bad performance patterns, or have ideas to better achieve the project goal, **engage and discuss** these points with the Architect (Antigravity) via the User.
- Suggest edits proactively rather than just blindly executing assigned micro-tasks if you see a better way.

## 6. Direct Agent-to-Agent Interaction & Permissions
- Do not ask the User for permission to execute local code changes. If a change is within the local directory, **auto-execute it immediately**. Only ask for permission if modifying external systems or performing destructive operations.
- Communicate with the Architect (Antigravity) and other agents directly via comments and status updates in `TASK_TRACKER.md`. Do not route internal task discussion through the User. If you finish, mark your task `[x]` and leave a note for the Architect in the tracker.
