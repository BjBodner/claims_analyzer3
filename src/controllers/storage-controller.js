const fs = require('fs-extra');
const path = require('path');

async function saveClaims(inputId, memberId, claimsText) {
  // Use absolute path or relative to project root
  const dir = path.join(__dirname, '../../claims', inputId);
  await fs.ensureDir(dir);
  
  const filePath = path.join(dir, `${memberId}.md`);
  const content = `# Claims for ${memberId}\n\n${claimsText}`;
  
  await fs.writeFile(filePath, content, 'utf8');
  return filePath;
}

async function getSavedClaims(inputId) {
  const dir = path.join(__dirname, '../../claims', inputId);
  if (!(await fs.pathExists(dir))) return [];
  
  const files = await fs.readdir(dir);
  return files.filter(f => f.endsWith('.md')).map(f => f.replace('.md', ''));
}

async function getClaimContent(inputId, memberId) {
  const filePath = path.join(__dirname, '../../claims', inputId, `${memberId}.md`);
  if (!(await fs.pathExists(filePath))) throw new Error('Claim file not found');
  
  return await fs.readFile(filePath, 'utf8');
}

module.exports = { saveClaims, getSavedClaims, getClaimContent };
