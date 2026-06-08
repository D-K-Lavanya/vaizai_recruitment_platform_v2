import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from 'dotenv';
dotenv.config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

/**
 * AI Parser Utility for Skill Gap Analysis
 */
export const analyzeSkillGap = async (candidateSkills, jobRequirements) => {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

    const systemPrompt = `You are an AI parser who need to validate the candidates. 
Input: candidate resume profile text + job requirement specifications (e.g. python, git, etc.). 
Output: Strict minified JSON only filtering their mismatch profiling. 

The JSON should have the following structure:
{
  "missingSkills": ["skill1", "skill2"],
  "severityScale": 1-10, // 10 being critical mismatch
  "actionableLinks": [
    { "skill": "skill1", "link": "[Documentation for skill1](https://link-to-documentation)" }
  ]
}`;

    const prompt = `Candidate Skills: ${JSON.stringify(candidateSkills)}
Job Requirements: ${JSON.stringify(jobRequirements)}

Analyze the gap and return the JSON.`;

    const result = await model.generateContent([systemPrompt, prompt]);
    const response = await result.response;
    let text = response.text();
    
    // Clean up potential markdown formatting from AI response
    text = text.replace(/```json/g, '').replace(/```/g, '').trim();
    
    return JSON.parse(text);
  } catch (error) {
    console.error("Gemini Analysis Error:", error.message);
    
    // Deterministic Fallback Mechanism (Ensures Pipeline Stability)
    console.log("[GEMINI_FALLBACK] API Unavailable or Rate Limited. Triggering deterministic analysis...");
    
    const missingSkills = jobRequirements.filter(
      req => !candidateSkills.some(skill => skill.toLowerCase().includes(req.toLowerCase()))
    );

    const severityScale = Math.min(10, Math.max(1, Math.round((missingSkills.length / jobRequirements.length) * 10)));
    
    const actionableLinks = missingSkills.map(skill => ({
      skill,
      link: `[Learn ${skill}](https://www.google.com/search?q=${encodeURIComponent(skill + ' documentation')})`
    }));

    return {
      missingSkills,
      severityScale,
      actionableLinks,
      isFallback: true
    };
  }
};
