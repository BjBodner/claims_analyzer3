# Phase 4: The Master Strategist Implementation Plan

> **For Antigravity:** REQUIRED WORKFLOW: Use `.agent/workflows/execute-plan.md` to execute this plan in single-flow mode.

**Goal:** Integrate Gemini 3 Flash to provide AI-powered legal analysis, strategic insights, and automated translations for patent claims.

**Architecture:**
Add a new `/api/analyze` endpoint on the backend that communicates with Google's Generative AI API. Create a dedicated AI panel in the frontend to display analysis results and trigger translations.

**Tech Stack:** Node.js/Express, `@google/generative-ai`, React, Lucide React.

---

### Task 1: Backend: Gemini AI Analysis Endpoint

**Files:**
- Create: `src/services/gemini-service.js`
- Modify: `src/index.js`

**Step 1: Install `@google/generative-ai`**
Run `npm install @google/generative-ai` in the project root.

**Step 2: Create gemini-service.js**
Implement a service to send claims text to Gemini for strategic analysis.

**Step 3: Add the /api/analyze route to index.js**
Expose an endpoint that takes two claim contents (or one) and returns strategic insights.

**Step 4: Verify Backend AI Endpoint**
Use a test script or `curl` to verify that Gemini returns a coherent analysis.

**Step 5: Commit**
```bash
git add src/services/gemini-service.js src/index.js package.json package-lock.json
git commit -m "feat: add Gemini AI analysis service and endpoint"
```

### Task 2: Frontend: Analyze Strategy UI & AI Panel

**Files:**
- Modify: `frontend/src/App.jsx`
- Modify: `frontend/src/index.css`

**Step 1: Build the "Analyze Strategy" Button**
Add a button in the Comparison Theater to trigger the AI analysis.

**Step 2: Create the AI Analysis Panel**
Build a sleek, retractable side panel or overlay in the theater to display AI results with professional markdown formatting.

**Step 3: Commit**
```bash
git add frontend/src/App.jsx frontend/src/index.css
git commit -m "feat: implement AI analysis panel in comparison theater"
```

### Task 3: Translation Service for Non-English Claims

**Files:**
- Modify: `src/services/gemini-service.js`
- Modify: `src/index.js`
- Modify: `frontend/src/App.jsx`

**Step 1: Add Translation Logic to gemini-service.js**
Implement a specialized prompt for translating technical patent claims into English.

**Step 2: Add /api/translate Route**
Expose an endpoint for translation.

**Step 3: Implement Translation Trigger in UI**
Add a "Translate to English" button on member cards or within the viewer if the language is detected as non-English.

**Step 4: Commit**
```bash
git add src/services/gemini-service.js src/index.js frontend/src/App.jsx
git commit -m "feat: add automated claim translation service"
```

### Task 4: Final Verification & Polish

**Step 1: End-to-end Test**
Verify the entire flow: Search -> Distill -> Compare -> Analyze -> Translate.

**Step 2: Final UI Polish**
Ensure transitions are smooth and the AI insights feel premium and integrated.

**Step 3: Verify with @[/systematic-debugging] if issues arise.**
