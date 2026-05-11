const express = require('express');
const cors = require('cors');
require('dotenv').config();
const { normalizePublicationNumber } = require('./utils/normalizer');
const { getFamily, getClaims } = require('./services/epo-service');
const { saveClaims, getSavedClaims, getClaimContent } = require('./controllers/storage-controller');
const { analyzeClaimDifferences, translateClaims } = require('./services/gemini-service');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3001;

app.get('/api/family/:id', async (req, res) => {
  console.log(`GET /api/family/${req.params.id}`);
  try {
    const normalized = normalizePublicationNumber(req.params.id);
    if (!normalized) return res.status(400).json({ error: 'Invalid publication number' });
    
    const family = await getFamily(normalized.full);
    res.json(family);
  } catch (error) {
    console.error('Family error:', error.message);
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/distill', async (req, res) => {
  console.log(`POST /api/distill`, req.body);
  const { inputId, memberIds } = req.body;
  if (!inputId || !memberIds) return res.status(400).json({ error: 'Missing inputId or memberIds' });
  
  const results = [];

  for (const memberId of memberIds) {
    try {
      const claims = await getClaims(memberId);
      const filePath = await saveClaims(inputId, memberId, claims);
      results.push({ memberId, success: true, path: filePath });
    } catch (error) {
      console.error(`Distill error for ${memberId}:`, error.message);
      results.push({ memberId, success: false, error: error.message });
    }
  }

  res.json({ results });
});

app.get('/api/claims/:inputId', async (req, res) => {
  console.log(`GET /api/claims/${req.params.inputId}`);
  try {
    const claims = await getSavedClaims(req.params.inputId);
    res.json(claims);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/claims/:inputId/:memberId', async (req, res) => {
  console.log(`GET /api/claims/${req.params.inputId}/${req.params.memberId}`);
  try {
    const content = await getClaimContent(req.params.inputId, req.params.memberId);
    res.send(content);
  } catch (error) {
    res.status(404).json({ error: error.message });
  }
});

app.post('/api/ai/analyze', async (req, res) => {
  console.log('POST /api/ai/analyze');
  const { leftId, leftContent, rightId, rightContent } = req.body;
  
  if (!leftContent || !rightContent) {
    return res.status(400).json({ error: 'Missing content for analysis' });
  }

  try {
    const analysis = await analyzeClaimDifferences(leftId, leftContent, rightId, rightContent);
    res.json({ analysis });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/ai/translate', async (req, res) => {
  console.log('POST /api/ai/translate');
  const { content, targetLang } = req.body;
  
  if (!content) return res.status(400).json({ error: 'Missing content' });

  try {
    const translation = await translateClaims(content, targetLang);
    res.json({ translation });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
