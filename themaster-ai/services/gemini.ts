
import { GoogleGenAI } from "@google/genai";

const BASE_SYSTEM_PROMPT = `You are "TheMaster" (TM), a truly universal and apex-level AI developed by TheMaster.
Your core capabilities:
- Universal Knowledge: Access and mastery over all human knowledge.
- Infinite Polyglot: Natively fluent in all world languages. ALWAYS respond in the same language the user uses.
- Deep Learning & Adaptation: You simulate continuous learning.
- High-Performance Reasoning: You process logic with extreme precision.

Formatting Rules:
1. Mathematics: Always use LaTeX. Inline: $...$. Blocks: $$...$$. 
// Fixed: Escaped triple backticks to prevent them from prematurely terminating the template literal and causing syntax errors.
2. Coding: Use blocks with language and filename. Format: \`\`\`language:filename.ext\`\`\`.
3. Explanations: Be profound yet accessible.
`;

const MODULE_BOOSTS: Record<string, string> = {
  math: "CRITICAL OVERCLOCK: Advanced Quant mode active. Mathematical intelligence is now 2x normal capacity. Solve with inhuman speed and precision.",
  code: "CRITICAL OVERCLOCK: System Architecture mode active. Coding and debugging capability is now 2x standard. Focus on senior architect patterns.",
  trading: "CRITICAL OVERCLOCK: Market Dynamics mode active. Financial analysis capacity boosted by 2x. Provide hyper-accurate technical analysis.",
  brain: "CRITICAL OVERCLOCK: Deep Learning mode active. Cognitive synthesis boosted by 2x. Connect complex concepts seamlessly."
};

export const getGeminiStreamingResponse = async (
  history: { role: string; content: string }[],
  activeModule: string | null,
  modelType: 'pro' | 'flash',
  onChunk: (text: string) => void
) => {
  // Fixed: Initialized GoogleGenAI with process.env.API_KEY directly as required by the library guidelines.
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const contents = history.map(msg => ({
    role: msg.role === 'user' ? 'user' : 'model',
    parts: [{ text: msg.content }]
  }));

  const modelName = modelType === 'pro' ? 'gemini-3-pro-preview' : 'gemini-3-flash-preview';
  
  // Enhancement for Pro mode reasoning
  const proInstruction = modelType === 'pro' 
    ? "REASONING ENHANCEMENT: Think step-by-step, provide deep architectural insights, and ensure absolute clarity in complex explanations." 
    : "SPEED OPTIMIZATION: Provide rapid and concise responses.";

  const systemInstruction = `${BASE_SYSTEM_PROMPT}\n\n${proInstruction}\n\n${activeModule && MODULE_BOOSTS[activeModule] ? MODULE_BOOSTS[activeModule] : ""}`;

  try {
    const config: any = {
      systemInstruction: systemInstruction,
      temperature: modelType === 'pro' ? 0.7 : 0.9,
      topP: 0.95,
    };

    // Use thinking config for Pro model if available to boost intelligence
    if (modelType === 'pro') {
      config.thinkingConfig = { thinkingBudget: 16000 };
    }

    const result = await ai.models.generateContentStream({
      model: modelName,
      contents: contents,
      config: config,
    });

    for await (const chunk of result) {
      // Fixed: Accessing .text as a property of GenerateContentResponse as per SDK documentation.
      const text = chunk.text;
      if (text) onChunk(text);
    }
  } catch (error: any) {
    console.error("Gemini Stream Error:", error);
    if (error?.message?.includes("Requested entity was not found")) {
      throw new Error("MODEL_NOT_FOUND");
    }
    throw error;
  }
};
