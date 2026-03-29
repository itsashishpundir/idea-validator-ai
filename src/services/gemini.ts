import { GoogleGenAI, Type } from "@google/genai";
import { ValidationReport, PersonaMode } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

const getSystemInstruction = (persona: PersonaMode, isIndiaSpecific: boolean) => {
  let personaPrompt = "";
  switch (persona) {
    case 'devil':
      personaPrompt = "Act as a 'Devil's Advocate'. Be extremely skeptical, focus on why the idea will FAIL, and challenge every assumption with brutal honesty.";
      break;
    case 'vc':
      personaPrompt = "Act as a 'Tier-1 VC Partner'. Focus on unit economics, scalability, moats, and exit potential. Be professional, data-driven, and looking for 'venture scale'.";
      break;
    case 'visionary':
      personaPrompt = "Act as an 'Optimistic Visionary'. Focus on the long-term potential, the 'why now', and how this could change the world, while still maintaining structural rigor.";
      break;
    default:
      personaPrompt = "Act as a rigorous Startup Stress-Tester. Provide a balanced, objective, and structured validation.";
  }

  const indiaPrompt = isIndiaSpecific ? "Crucially, provide specific insights for the INDIAN MARKET, considering local regulations, infrastructure (UPI, logistics), consumer behavior, and competition (Reliance, Tata, local unicorns)." : "";

  return `${personaPrompt} ${indiaPrompt}
Analyze the idea across these 7 dimensions:
1. Market Demand & Size
2. Problem-Solution Fit
3. Competitive Advantage (Moat)
4. Business Model & Monetization
5. Scalability & Growth Potential
6. Regulatory & Technical Risks
7. Go-To-Market (GTM) Strategy

Also generate:
- 3 lean validation experiments to run.
- A 10-slide pitch deck outline.
- A benchmark comparison (percentile and category average) against other ideas in the same category.

Output MUST be in valid JSON format matching the requested schema.`;
};

export async function validateIdea(
  ideaDescription: string, 
  persona: PersonaMode = 'standard', 
  isIndiaSpecific: boolean = false
): Promise<ValidationReport> {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: `Analyze this startup idea: ${ideaDescription}`,
    config: {
      systemInstruction: getSystemInstruction(persona, isIndiaSpecific),
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          ideaName: { type: Type.STRING },
          overallScore: { type: Type.NUMBER },
          executiveSummary: { type: Type.STRING },
          dimensions: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                score: { type: Type.NUMBER },
                summary: { type: Type.STRING },
                pros: { type: Type.ARRAY, items: { type: Type.STRING } },
                cons: { type: Type.ARRAY, items: { type: Type.STRING } },
                verdict: { type: Type.STRING }
              },
              required: ["title", "score", "summary", "pros", "cons", "verdict"]
            }
          },
          criticalRisks: { type: Type.ARRAY, items: { type: Type.STRING } },
          nextSteps: { type: Type.ARRAY, items: { type: Type.STRING } },
          experiments: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                name: { type: Type.STRING },
                description: { type: Type.STRING },
                metric: { type: Type.STRING },
                difficulty: { type: Type.STRING, enum: ["Low", "Medium", "High"] }
              },
              required: ["name", "description", "metric", "difficulty"]
            }
          },
          pitchDeck: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                content: { type: Type.STRING },
                keyInsight: { type: Type.STRING }
              },
              required: ["title", "content", "keyInsight"]
            }
          },
          benchmark: {
            type: Type.OBJECT,
            properties: {
              percentile: { type: Type.NUMBER },
              categoryAverage: { type: Type.NUMBER },
              category: { type: Type.STRING }
            },
            required: ["percentile", "categoryAverage", "category"]
          },
          indiaSpecificInsights: {
            type: Type.ARRAY,
            items: { type: Type.STRING }
          }
        },
        required: ["ideaName", "overallScore", "executiveSummary", "dimensions", "criticalRisks", "nextSteps", "experiments", "pitchDeck", "benchmark"]
      }
    }
  });

  try {
    const report = JSON.parse(response.text || "{}");
    return report as ValidationReport;
  } catch (error) {
    console.error("Failed to parse AI response:", error);
    throw new Error("Failed to generate validation report. Please try again.");
  }
}
