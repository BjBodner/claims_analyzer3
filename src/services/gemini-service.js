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
    1. Check if either version is in a language other than English. If so, provide a professional English translation.
    2. Provide a 3-sentence executive summary of the changes.
    3. Explain the legal strategy behind the changes (e.g., broadening vs. narrowing scope).
    
    Respond STRICTLY in JSON format with the following keys:
    {
      "summary": "A 3-sentence executive summary of the changes.",
      "strategy": "The legal strategy behind the changes.",
      "needsTranslation": true or false,
      "detectedLanguage": "The original language (if non-English, else 'English')",
      "translation": "The English translation of the claims (if needsTranslation is true, else null)"
    }
  `;

  try {
    const jsonModel = genAI.getGenerativeModel({ 
      model: "gemini-3-flash-preview",
      generationConfig: { responseMimeType: "application/json" }
    });
    const result = await jsonModel.generateContent(prompt);
    const response = await result.response;
    return JSON.parse(response.text());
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
