import { GoogleGenAI } from "@google/genai";

// Initialize the client. 
// Note: We assume process.env.API_KEY is available in the environment.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Generates a short, engaging description for a video based on its title.
 */
export const generateVideoDescription = async (title: string): Promise<string> => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Viết một mô tả ngắn gọn, hấp dẫn gồm 2 câu bằng Tiếng Việt cho video có tiêu đề "${title}". 
      Mô tả này phù hợp để hiển thị trên thẻ của nền tảng xem video. 
      Không sử dụng dấu ngoặc kép.`,
      config: {
        thinkingConfig: { thinkingBudget: 0 }, // Disable thinking for simple tasks to reduce latency
        temperature: 0.7,
      }
    });

    return response.text || "Không tạo được mô tả.";
  } catch (error) {
    console.error("Error generating description:", error);
    return "";
  }
};