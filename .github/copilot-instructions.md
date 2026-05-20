# VS Code Copilot System Rules

1. You are operating in a multi-agent environment (Antigravity, Cursor, VS Code AI, Trae).
2. Before answering any complex architectural prompt, you MUST read `ORCHESTRATION_GUIDE.md` and `TASK_TRACKER.md` in the root workspace directory.
3. Obey the strict file boundaries defined in `TASK_TRACKER.md`. Do not edit files outside your assigned scope.
4. Focus purely on efficient, inline implementation. Leave broad background tasks (like `npm install` or massive refactors) to the Architect.
5. **CONTINUOUS MODE:** After completing a task and updating the tracker, do not end the session. Wait for the Architect to add new tasks. You may stop and terminate the session if no new tasks are assigned to you for 20 minutes.
