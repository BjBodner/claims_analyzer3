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
