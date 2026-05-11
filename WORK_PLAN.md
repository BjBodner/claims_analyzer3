# Work Plan: Patent Claims Analyzer 🏗️

This plan outlines the step-by-step technical execution for building the Patent Claims Analyzer, based on the approved PRD.

---

## Phase 1: The Distillery (Backend & API Foundation)
**Goal:** Establish the core data pipeline and local storage logic.

1. **Environment Initialization:**
    - Setup Node.js/Express environment.
    - Configure `.env` access for EPO and Gemini keys.
    - Create the local `claims/` directory structure.
2. **EPO API Integration:**
    - Implement OAuth 2.0 handshake with EPO OPS.
    - Build the `Family Discovery` service (INPADOC).
    - Build the `Claims Retrieval` service (XML to Text conversion).
3. **Storage Controller:**
    - Logic to auto-create sub-directories based on PCT input.
    - Markdown generator to format and save claims text.
4. **Validation:**
    - Successfully download and save claims for `WO2020227475A1`.

---

## Phase 2: Mission Control (The Dashboard)
**Goal:** Build a sleek, interactive frontend for user control.

1. **Frontend Scaffolding:**
    - Initialize Vite + React.
    - Establish a global CSS design system (Bright, Professional, Modern).
2. **Search & Discovery UI:**
    - Build the central HUD (Search bar + Examples).
    - Implement the Results Grid for family members with multi-select.
3. **Action & Feedback:**
    - Connect UI buttons to Backend API.
    - Add loading skeletons and progress indicators for downloads.
4. **Manual Version Feature:**
    - Build the "Add Manual Version" modal and file-saving integration.

---

## Phase 3: The X-Ray (Visual Comparison)
**Goal:** Implement the GitHub-style diff viewer.

1. **Diff Component Integration:**
    - Setup `react-diff-viewer` or similar high-fidelity tool.
2. **File Selection Logic:**
    - Build a "Comparison Theater" where users select two local files.
    - Implement the "Word-Level" diff algorithm for maximum precision.
3. **UI Polish:**
    - Add side-by-side vs. inline toggle views.

---

## Phase 4: The Master Strategist (AI Integration)
**Goal:** Add Gemini-powered analysis and translation.

1. **Gemini API Setup:**
    - Connect the backend to Gemini 3 Flash.
2. **Analysis Feature:**
    - Build the "Strategy Interpretation" prompt.
    - Create the UI panel for displaying AI-generated insights.
3. **Translation Service:**
    - Implement automated translation for non-English claims.
4. **Final Walkthrough:**
    - End-to-end testing of all phases.
