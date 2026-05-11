const { GoogleGenerativeAI } = require("@google/generative-ai");

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY, { apiVersion: "v1" });
const model = genAI.getGenerativeModel({ model: "gemini-3-flash-preview" });

async function analyzeClaimDifferences(leftId, leftClaims, rightId, rightClaims) {
  const prompt = `
    You are an expert patent attorney. I want you to analyze the differences between two versions of patent claims and provide strategic insights.
    
    Version 1 (ID: ${leftId}):
    ${leftClaims}
    
    Version 2 (ID: ${rightId}):
    ${rightClaims}
    
    Tasks:
    1. Identify the key technical differences between these two claim sets.
    2. Explain the legal strategy behind the changes (e.g., broadening vs. narrowing scope).
    3. Highlight any potential risks or strengths introduced in the newer version.
    4. Provide a 3-sentence executive summary of the changes.
    
    Please format your response in professional Markdown.
  `;

  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
  } catch (error) {
    console.error("Gemini Analysis Error:", error.message);
    throw new Error("Failed to generate AI analysis.");
  }
}

async function translateClaims(claimsText, targetLanguage = "English") {
  const prompt = `
    You are a professional patent translator. Translate the following patent claims into ${targetLanguage}.
    Ensure technical accuracy and maintain the legal structure of the claims.
    
    Claims:
    ${claimsText}
    
    Output only the translated text in Markdown format.
  `;

  try {
    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
  } catch (error) {
    console.error("Gemini Translation Error:", error.message);
    throw new Error("Failed to translate claims.");
  }
}

module.exports = { analyzeClaimDifferences, translateClaims };
