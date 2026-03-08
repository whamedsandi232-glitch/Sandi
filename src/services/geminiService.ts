import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export async function summarizeBook(title: string, author: string, content: string[]): Promise<string> {
  const model = "gemini-3-flash-preview";
  
  // We'll send a representative sample of the content if it's too long
  const sampleContent = content.slice(0, 10).join("\n\n");
  
  const prompt = `
    You are a literary expert. Please provide a concise, engaging summary of the book "${title}" by ${author}.
    
    Here is a sample of the text to help you understand the style and context:
    ${sampleContent}
    
    The summary should be about 2-3 paragraphs long and focus on the core themes and narrative arc.
    Format the output in Markdown.
  `;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: [{ parts: [{ text: prompt }] }],
    });
    
    return response.text || "Unable to generate summary at this time.";
  } catch (error) {
    console.error("Gemini Summary Error:", error);
    return "Error generating summary. Please check your connection and try again.";
  }
}
