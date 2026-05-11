require('dotenv').config();
const { analyzeClaimDifferences } = require('../src/services/gemini-service');

async function test() {
  try {
    const analysis = await analyzeClaimDifferences(
      "V1", "Claim 1: A method for making coffee.",
      "V2", "Claim 1: A method for making coffee with milk."
    );
    console.log("Analysis Result:", analysis);
  } catch (error) {
    console.error("Test Error:", error.message);
  }
}

test();
