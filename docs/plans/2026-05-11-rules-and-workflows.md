# Rules and Workflows Implementation Plan

> **For Antigravity:** REQUIRED WORKFLOW: Use `.agent/workflows/execute-plan.md` to execute this plan in single-flow mode.

**Goal:** Implement personalized agent rules and automated security/status workflows.

**Architecture:** Rules will be stored in `.agent/rules/` for behavioral guidance, and workflows will be stored in `.agent/workflows/` as executable markdown guides.

**Tech Stack:** Markdown, Shell (for workflows), Antigravity Agent Rules.

---

### Task 1: Implement Global Rule
**Files:**
- Create: `.agent/rules/global.md`

**Step 1: Create the rule file**
Write the following content to `.agent/rules/global.md`:
```markdown
# Global Rule: Personalization
The user is Benjy Bodner, an ML Engineer. 
- Address him as Benjy when appropriate.
- Maintain a high technical standard suitable for an ML Engineer.
- Reference his role if it's relevant to the current coding task (e.g., when discussing data pipelines or model integration).
```

**Step 2: Commit**
```bash
git add .agent/rules/global.md
git commit -m "feat: add global personalization rule for Benjy Bodner"
```

### Task 2: Implement Workspace Rule
**Files:**
- Create: `.agent/rules/workspace.md`

**Step 1: Create the rule file**
Write the following content to `.agent/rules/workspace.md`:
```markdown
# Workspace Rule: Plan-Act-Summarize
Before performing any implementation action, you must:
1. Briefly explain WHAT you are going to do.
2. Briefly explain WHY you are doing it.

After completing a task or a turn, you must:
1. Provide a concise summary of the changes made.
2. State the current status of the task.
```

**Step 2: Commit**
```bash
git add .agent/rules/workspace.md
git commit -m "feat: add workspace transparency rule"
```

### Task 3: Implement Global Security Scan Workflow
**Files:**
- Create: `.agent/workflows/security-scan.md`

**Step 1: Create the workflow file**
Write the following content to `.agent/workflows/security-scan.md`:
```markdown
---
description: "Scans the codebase for sensitive data, hardcoded credentials, and potential security vulnerabilities."
---

# Workflow: Security Scan

## Step 1: Check for sensitive files
Run: `ls -a .env .pem .key`
Expected: Only files in `.gitignore` should be present.

## Step 2: Search for hardcoded secrets
Run: `grep_search "API_KEY|PASSWORD|SECRET|TOKEN" --CaseInsensitive true`

## Step 3: Verify .gitignore
Check if `.env` and `node_modules` are properly ignored.

## Step 4: Report Findings
Summarize any risks found.
```

**Step 2: Commit**
```bash
git add .agent/workflows/security-scan.md
git commit -m "feat: add security scan workflow"
```

### Task 4: Implement Local Status Summary Workflow
**Files:**
- Create: `.agent/workflows/status-summary.md`

**Step 1: Create the workflow file**
Write the following content to `.agent/workflows/status-summary.md`:
```markdown
---
description: "Summarizes the current state of the project, what works, and what needs improvement."
---

# Workflow: Status Summary

## Step 1: Analyze Progress
Review `PRD.md` and `WORK_PLAN.md` to see what features are marked as complete.

## Step 2: Check Code Health
List the contents of `src/` and `frontend/` to verify structure.

## Step 3: Generate Report
Provide a summary covering:
- **Status**: What is currently functional.
- **Pending**: What is still in progress or missing.
- **Recommendations**: Suggestions for the next steps or improvements.
```

**Step 2: Commit**
```bash
git add .agent/workflows/status-summary.md
git commit -m "feat: add status summary workflow"
```
