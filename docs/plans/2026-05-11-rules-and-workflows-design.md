# Design: Rules and Workflows Implementation

## Overview
Implement two agent rules and two workflows to personalize the assistant's behavior and provide automated project maintenance tools.

## Requirements
- **Global Rule**: Identify user as Benjy Bodner, ML Engineer.
- **Workspace Rule**: Explain actions before execution and summarize after.
- **Global Workflow**: "Security Scan" to detect vulnerabilities.
- **Local Workflow**: "Status Summary" to report project health.

## Architecture

### 1. Rules
Rules will be stored in `.agent/rules/` to be automatically picked up or referenced by the agent's core instructions.

- **Global Rule (`.agent/rules/global.md`)**: 
  - Purpose: Personalization.
  - Content: "The user is Benjy Bodner, an ML Engineer. Address him by name when appropriate and maintain a high technical standard suitable for an ML Engineer."

- **Workspace Rule (`.agent/rules/workspace.md`)**:
  - Purpose: Transparency and accountability.
  - Content: "You must explain what you are going to do and why before performing any implementation action. After completing a task, provide a concise summary of the changes and outcomes."

### 2. Workflows
Workflows will be stored in `.agent/workflows/` as executable markdown guides.

- **Security Scan (`.agent/workflows/security-scan.md`)**:
  - Steps:
    1. Search for sensitive patterns (API keys, secrets).
    2. Check for hardcoded credentials.
    3. Verify `.gitignore` covers sensitive files.
    4. Provide a report of potential risks.

- **Status Summary (`.agent/workflows/status-summary.md`)**:
  - Steps:
    1. Analyze `PRD.md` and `WORK_PLAN.md`.
    2. Cross-reference with the current codebase state.
    3. Summarize:
       - What works (completed features).
       - What doesn't (bugs, missing features).
       - Suggestions for improvement.

## Verification Plan
1. Manually trigger the workflows using the agent.
2. Verify that the agent acknowledges the user's name and role in subsequent turns.
3. Verify that the agent explains actions before performing them.
