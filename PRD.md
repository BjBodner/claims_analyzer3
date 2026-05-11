# PRD: Patent Claims Analyzer - The Master Blueprint 🚀

## 1. Executive Summary
The **Patent Claims Analyzer** is a sophisticated, AI-enhanced platform designed to bridge the gap between complex international patent filings. It transforms raw, multilingual patent data into organized, comparable, and insightful Markdown documents, enabling patent professionals to track the evolution of an invention's legal scope with surgical precision.

---

## 2. The User Journey (User Flow)

### Step 1: The Inquiry
- The user enters a starting patent identifier (PCT, US, EP, etc.) in the **Mission Control** search bar.
- *Examples for quick start:* WO2020227475A1, US12145846B2, WO9948028A2.

### Step 2: Family Discovery
- The app consults the **EPO OPS API** to find all siblings, cousins, and ancestors (INPADOC Family).
- A clean list appears, showing:
    - Publication Number
    - Country/Jurisdiction
    - Date of Publication
    - Language availability

### Step 3: Selection & Distillation
- The user selects specific members or clicks **"Select All"**.
- Upon clicking **"Download & Distill"**:
    - The backend fetches the claims for each selected member.
    - If English is available, it takes it. If not, it retrieves the original language.
    - Files are saved locally to `claims/[INPUT_ID]/[MEMBER_ID].md`.
    - The browser's local state is updated to track these downloads.

### Step 4: Manual Injection
- If the user has a draft or a specific version not in the API, they can click **"Add Manual Version"**.
- A modal opens for entering a Title and pasting the Claims text.
- This creates a new `.md` file in the same local directory.

### Step 5: The Comparison (X-Ray View)
- The app transitions to the **Comparison Dashboard**.
- The user selects **File A** and **File B**.
- A high-fidelity **Diff Viewer** highlights:
    - 🟢 Added words/limitations
    - 🔴 Removed words/features
    - ⚪ Unchanged text

### Step 6: AI Insight (The Master Strategist)
- The user clicks **"Analyze Strategy"**.
- **Gemini 3 Flash** processes the diff and provides:
    - **Summary of Changes:** What actually changed?
    - **Strategic Motivation:** Why did they add that limitation? (e.g., "To avoid prior art related to [X]").
    - **Translation:** (If needed) A professional-grade translation of non-English versions.

---

## 3. UI/UX Specifications (The Look & Feel)

### Aesthetics
- **Vibe:** Minimalist, bright, medical-grade precision.
- **Colors:** White/Light Grey backgrounds, sleek Indigo accents, vibrant Red/Green for diffs.
- **Typography:** Modern Sans-Serif (Inter or Roboto) for high readability.
- **Animations:** Smooth transitions between search and comparison views; subtle hover states.

### Key Components
1. **The Search HUD:** A central, prominent search bar with "Ghost Text" examples.
2. **The Family Grid:** A responsive list with checkboxes and country flags.
3. **The Local Vault:** A sidebar showing recently analyzed PCTs for quick jumping.
4. **The Comparison Theatre:** A full-width view for side-by-side claim analysis.

---

## 4. Technical Architecture (The Backbone)

### Backend (Node.js/Express)
- **CORS Proxy:** All EPO requests routed through the server to bypass browser restrictions.
- **Auth Manager:** Handles automatic OAuth 2.0 token renewal with EPO.
- **File System Controller:** Uses `fs-extra` to manage the `claims/` hierarchy.

### Frontend (React + Vite)
- **State Management:** LocalStorage for UI persistence; React hooks for live data.
- **Diff Logic:** Integration of `diff` and `react-diff-viewer` for GitHub-style rendering.

### AI Layer (Gemini)
- **Model:** `gemini-3-flash-preview` (Free tier).
- **Prompt Engineering:** Specialized prompts for legal claim interpretation and comparative analysis.

---

## 5. Future Roadmap
- **Phase 5:** Automated monitoring (get alerts when new family members are published).
- **Phase 6:** Export to PDF/Word for official reports.
- **Phase 7:** Integration with citation maps.
