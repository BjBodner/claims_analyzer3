require('dotenv').config();
const { GoogleGenerativeAI } = require("@google/generative-ai");

async function listModels() {
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY, { apiVersion: "v1" });
  try {
    // There isn't a direct listModels in the client SDK usually, 
    // but let's try to see if we can get some info or just try a different model.
    console.log("Checking GEMINI_API_KEY presence:", !!process.env.GEMINI_API_KEY);
    
    const model = genAI.getGenerativeModel({ model: "gemini-3-flash-preview" });
    const result = await model.generateContent("Say hello");
    console.log("Response:", result.response.text());
  } catch (error) {
    console.error("Error:", error.message);
  }
}

listModels();
