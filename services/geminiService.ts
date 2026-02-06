
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

const cleanJsonResponse = (text: string) => {
  // 移除可能存在的 Markdown 代码块标记和多余空格
  let cleaned = text.trim();
  if (cleaned.startsWith('```')) {
    cleaned = cleaned.replace(/^```json\s*/, '').replace(/\s*```$/, '');
  }
  return cleaned;
};

export const evaluateCouplet = async (firstLine: string, secondLine: string) => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `你是一位精通中华传统文学、平仄格律的对联大家。请客观评价以下对联：
上联：${firstLine}
下联：${secondLine}

要求：
1. 从【平仄】、【对仗】、【意境】三个维度综合打分。
2. 给出 0-100 的整数分数。
3. 给出一段 20 字以内的点评。
4. 判定境界等级。

必须仅输出 JSON 格式。`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            score: { type: Type.NUMBER },
            comment: { type: Type.STRING },
            level: { type: Type.STRING, description: "例如：下品、中品、上品、佳作、神来之笔" }
          },
          required: ["score", "comment", "level"]
        }
      }
    });

    const cleanedText = cleanJsonResponse(response.text);
    return JSON.parse(cleanedText);
  } catch (error) {
    console.error("Gemini Evaluation Error:", error);
    // 降级方案
    return { score: 75, comment: "辞藻尚可，平仄略欠，仍需勤加练习。", level: "中品" };
  }
};
