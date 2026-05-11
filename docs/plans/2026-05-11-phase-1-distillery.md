# Phase 1: The Distillery Implementation Plan

> **For Antigravity:** REQUIRED WORKFLOW: Use `.agent/workflows/execute-plan.md` to execute this plan in single-flow mode.

**Goal:** Establish the backend API and data pipeline to fetch patent family data and claims from EPO OPS, and save them as Markdown files locally.

**Architecture:** A Node.js/Express backend acting as a proxy and processor. It handles OAuth2 authentication with EPO, normalizes publication numbers, parses XML responses using `fast-xml-parser`, and manages a local filesystem storage for claims.

**Tech Stack:** Node.js, Express, Axios, fast-xml-parser, fs-extra, dotenv, cors.

---

### Task 1: Environment & Project Initialization

**Files:**
- Create: `package.json`
- Create: `.gitignore`
- Create: `claims/.gitkeep`

**Step 1: Initialize npm and install dependencies**
Run: `npm init -y && npm install express axios dotenv fast-xml-parser fs-extra cors`
Expected: `package.json` created with dependencies.

**Step 2: Setup .gitignore**
Write:
```text
node_modules
.env
claims/*
!claims/.gitkeep
.DS_Store
```

**Step 3: Create claims directory**
Run: `mkdir -p claims && touch claims/.gitkeep`

**Step 4: Commit**
```bash
git add package.json .gitignore claims/.gitkeep
git commit -m "chore: initialize project and dependencies"
```

---

### Task 2: OAuth2 Token Manager

**Files:**
- Create: `src/services/epo-auth.js`

**Step 1: Implement Token Manager with caching**
```javascript
const axios = require('axios');
require('dotenv').config();

let token = null;
let expiry = 0;

async function getAccessToken() {
  const now = Date.now();
  if (token && now < expiry - 60000) {
    return token;
  }

  const auth = Buffer.from(`${process.env.EPO_CONSUMER_KEY}:${process.env.EPO_CONSUMER_SECRET}`).toString('base64');
  
  try {
    const response = await axios.post('https://ops.epo.org/3.2/auth/accesstoken', 
      'grant_type=client_credentials', 
      {
        headers: {
          'Authorization': `Basic ${auth}`,
          'Content-Type': 'application/x-www-form-urlencoded'
        }
      }
    );

    token = response.data.access_token;
    expiry = now + (parseInt(response.data.expires_in) * 1000);
    return token;
  } catch (error) {
    console.error('EPO Auth Error:', error.response?.data || error.message);
    throw new Error('Failed to authenticate with EPO');
  }
}

module.exports = { getAccessToken };
```

**Step 2: Commit**
```bash
git add src/services/epo-auth.js
git commit -m "feat: implement EPO OAuth2 token manager"
```

---

### Task 3: Normalization & Parsing Utilities

**Files:**
- Create: `src/utils/normalizer.js`
- Create: `src/utils/parser.js`

**Step 1: Implement Publication Number Normalizer**
```javascript
function normalizePublicationNumber(input) {
  // Matches WO2020227475A1, US12145846B2, etc.
  const clean = input.replace(/[\s/_,.\-]/g, "").toUpperCase();
  const match = clean.match(/^([A-Z]{2})(\d+)([A-Z]\d?)?$/);
  
  if (!match) return null;
  
  const [_, country, number, kind] = match;
  return {
    country,
    number,
    kind: kind || 'A', // Default to A if missing, as per lessons learned
    full: `${country}.${number}.${kind || 'A'}`
  };
}

module.exports = { normalizePublicationNumber };
```

**Step 2: Implement Claims XML Parser**
```javascript
const { XMLParser } = require('fast-xml-parser');

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "@_"
});

function parseClaims(xmlData) {
  const jsonObj = parser.parse(xmlData);
  // Extract claims text based on EPO OPS structure
  const worldData = jsonObj['ops:world-patent-data'];
  const claimsData = worldData?.['ops:claims-data']?.['ops:claims'];
  
  if (!claimsData) return "No claims found.";

  let claimsText = "";
  
  const claimList = Array.isArray(claimsData.claim) ? claimsData.claim : [claimsData.claim];
  
  claimList.forEach(claim => {
    const num = claim['@_num'];
    const textParts = claim['claim-text'];
    const fullText = extractText(textParts);
    claimsText += `### Claim ${num}\n${fullText}\n\n`;
  });

  return claimsText.trim();
}

function extractText(node) {
  if (typeof node === 'string') return node;
  if (Array.isArray(node)) return node.map(extractText).join(' ');
  if (typeof node === 'object' && node !== null) {
    if (node['#text']) return node['#text'];
    if (node['claim-text']) return extractText(node['claim-text']);
    return Object.values(node).map(extractText).join(' ');
  }
  return "";
}

module.exports = { parseClaims };
```

**Step 3: Commit**
```bash
git add src/utils/normalizer.js src/utils/parser.js
git commit -m "feat: add normalization and parsing utilities"
```

---

### Task 4: EPO Service (Family & Claims)

**Files:**
- Create: `src/services/epo-service.js`

**Step 1: Implement Family Discovery and Claims Retrieval**
```javascript
const axios = require('axios');
const { getAccessToken } = require('./epo-auth');
const { parseClaims } = require('../utils/parser');

const BASE_URL = 'https://ops.epo.org/3.2/rest-services';

async function getFamily(docId) {
  const token = await getAccessToken();
  const url = `${BASE_URL}/family/publication/docdb/${docId}/biblio`;
  
  const response = await axios.get(url, {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  
  return response.data;
}

async function getClaims(docId) {
  const token = await getAccessToken();
  const url = `${BASE_URL}/published-data/publication/docdb/${docId}/claims`;
  
  const response = await axios.get(url, {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  
  return parseClaims(response.data);
}

module.exports = { getFamily, getClaims };
```

**Step 2: Commit**
```bash
git add src/services/epo-service.js
git commit -m "feat: implement EPO family and claims services"
```

---

### Task 5: Storage Controller & Markdown Generator

**Files:**
- Create: `src/controllers/storage-controller.js`

**Step 1: Implement saveClaims logic**
```javascript
const fs = require('fs-extra');
const path = require('path');

async function saveClaims(inputId, memberId, claimsText) {
  const dir = path.join(__dirname, '../../claims', inputId);
  await fs.ensureDir(dir);
  
  const filePath = path.join(dir, `${memberId}.md`);
  const content = `# Claims for ${memberId}\n\n${claimsText}`;
  
  await fs.writeFile(filePath, content, 'utf8');
  return filePath;
}

module.exports = { saveClaims };
```

**Step 2: Commit**
```bash
git add src/controllers/storage-controller.js
git commit -m "feat: implement storage controller for claims"
```

---

### Task 6: API Server Entry Point

**Files:**
- Create: `src/index.js`

**Step 1: Setup Express server with endpoints**
```javascript
const express = require('express');
const cors = require('cors');
const { normalizePublicationNumber } = require('./utils/normalizer');
const { getFamily, getClaims } = require('./services/epo-service');
const { saveClaims } = require('./controllers/storage-controller');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3001;

app.get('/api/family/:id', async (req, res) => {
  try {
    const normalized = normalizePublicationNumber(req.params.id);
    if (!normalized) return res.status(400).json({ error: 'Invalid publication number' });
    
    const family = await getFamily(normalized.full);
    res.json(family);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/distill', async (req, res) => {
  const { inputId, memberIds } = req.body;
  const results = [];

  for (const memberId of memberIds) {
    try {
      const claims = await getClaims(memberId);
      const filePath = await saveClaims(inputId, memberId, claims);
      results.push({ memberId, success: true, path: filePath });
    } catch (error) {
      results.push({ memberId, success: false, error: error.message });
    }
  }

  res.json({ results });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
```

**Step 2: Commit**
```bash
git add src/index.js
git commit -m "feat: implement main API server"
```

---

### Task 7: Validation

**Step 1: Start the server**
Run: `node src/index.js`

**Step 2: Test with WO2020227475A1**
Run (in another terminal):
`curl http://localhost:3001/api/family/WO2020227475A1`
Expected: JSON response with family members.

**Step 3: Test distillation**
Run:
```bash
curl -X POST http://localhost:3001/api/distill \
  -H "Content-Type: application/json" \
  -d '{"inputId": "WO2020227475A1", "memberIds": ["WO.2020227475.A1"]}'
```
Expected: Success response and file created in `claims/WO2020227475A1/WO.2020227475.A1.md`.

**Step 4: Commit results**
```bash
git commit --allow-empty -m "test: validate Phase 1 completion"
```
