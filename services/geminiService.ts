
import { GoogleGenAI, Type } from "@google/genai";

// Model Selection: Using gemini-3-flash-preview for basic text generation tasks

export const generateProductDescription = async (productName: string, category: string) => {
  // Always initialize with named apiKey parameter using process.env.API_KEY directly
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Generate a short, catchy, and professional product description for an Indian eCommerce store.
      Product: ${productName}
      Category: ${category}
      Tone: Persuasive, friendly. Keep it under 150 characters.`,
    });
    // response.text is a property, not a method
    return response.text?.trim() || "Amazing product for you!";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "High quality product for your daily needs.";
  }
};

export const suggestStoreTagline = async (storeName: string) => {
  // Re-instantiate to ensure the most up-to-date API key is used
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Suggest 3 catchy taglines for an Indian online store named "${storeName}". 
      Format as a JSON array of strings.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: { type: Type.STRING }
        }
      }
    });
    // response.text provides the generated string
    const taglines = JSON.parse(response.text || '[]');
    return taglines[0] || "Your favorite local shop online";
  } catch (error) {
    return "Quality and trust, delivered.";
  }
};
