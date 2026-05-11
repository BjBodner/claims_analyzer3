const { XMLParser } = require('fast-xml-parser');

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "@_"
});

function parseClaims(jsonObj) {
  const worldData = jsonObj['ops:world-patent-data'];
  if (!worldData) return "No data found.";

  // Try to find claims in different possible paths (ftxt vs ops namespaces)
  let claimsContainer = worldData['ftxt:fulltext-documents']?.['ftxt:fulltext-document'];
  if (Array.isArray(claimsContainer)) claimsContainer = claimsContainer[0];
  
  let claimsNode = claimsContainer?.['ftxt:claims'] || claimsContainer?.['claims'];
  if (Array.isArray(claimsNode)) claimsNode = claimsNode[0];

  // Fallback for biblio-based structure
  if (!claimsNode) {
    claimsNode = worldData['ops:claims-data']?.['ops:claims'];
  }

  if (!claimsNode) return "No claims found in response.";

  // Extract all text from claim-text or claim nodes
  let rawText = extractText(claimsNode['claim-text'] || claimsNode['claim']);
  
  // Normalize newlines before splitting (handle concatenated claims)
  rawText = rawText.replace(/\. (\d{1,4})\. /g, '.\n$1. ');

  const claims = [];
  const regex = /(?:^|\n)\s*(\d{1,4})\.\s+/g;
  let match;
  let lastIndex = 0;
  let lastClaimNum = null;

  while ((match = regex.exec(rawText)) !== null) {
    if (lastClaimNum !== null) {
      claims.push({
        num: lastClaimNum,
        text: rawText.substring(lastIndex, match.index).trim()
      });
    }
    lastClaimNum = match[1];
    lastIndex = match.index + match[0].length;
  }
  
  if (lastClaimNum !== null) {
    claims.push({
      num: lastClaimNum,
      text: rawText.substring(lastIndex).trim()
    });
  }

  if (claims.length === 0) {
    return rawText.trim() || "Empty claims text.";
  }

  return claims.map(c => `### Claim ${c.num}\n${c.text}`).join('\n\n');
}

function extractText(node) {
  if (typeof node === 'string') return node;
  if (Array.isArray(node)) return node.map(extractText).join(' ');
  if (typeof node === 'object' && node !== null) {
    if (node['#text']) return node['#text'];
    if (node['claim-text']) return extractText(node['claim-text']);
    if (node['claim']) return extractText(node['claim']);
    return Object.values(node).map(extractText).join(' ');
  }
  return "";
}

module.exports = { parseClaims };
