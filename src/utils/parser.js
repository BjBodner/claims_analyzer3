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
    // Handle cases where node might have other nested structures or keys
    return Object.values(node).map(extractText).join(' ');
  }
  return "";
}

module.exports = { parseClaims };
