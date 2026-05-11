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

module.exports = { saveClaims };
