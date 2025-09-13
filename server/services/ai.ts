import { GoogleGenAI } from "@google/genai";
import OpenAI from "openai";

interface AIResponse {
  content: string;
  model: string;
}

export class AIService {
  private geminiClient: GoogleGenAI;
  private openaiClient: OpenAI;

  constructor() {
    this.geminiClient = new GoogleGenAI({ 
      apiKey: process.env.GEMINI_API_KEY || "" 
    });
    
    this.openaiClient = new OpenAI({ 
      apiKey: process.env.OPENAI_API_KEY || "" 
    });
  }

  async generateResponse(
    message: string,
    knowledgeBase: string,
    language: string = 'uz',
    provider: 'gemini' | 'openai' = 'gemini',
    userApiKey?: string
  ): Promise<AIResponse> {
    const systemPrompt = this.buildSystemPrompt(knowledgeBase, language);
    
    if (provider === 'openai') {
      return this.generateOpenAIResponse(message, systemPrompt, userApiKey);
    } else {
      return this.generateGeminiResponse(message, systemPrompt, userApiKey);
    }
  }

  private buildSystemPrompt(knowledgeBase: string, language: string): string {
    const languageInstructions = {
      uz: "Javobni o'zbek tilida bering. Rasmiy va hurmatli ohangda yozing.",
      ru: "Отвечайте на русском языке. Используйте формальный и вежливый тон.",
      en: "Respond in English. Use a formal and respectful tone."
    };

    return `
You are an AI assistant for a business. Use the following knowledge base to answer questions accurately.

Knowledge Base:
${knowledgeBase}

Language Instructions:
${languageInstructions[language as keyof typeof languageInstructions] || languageInstructions.uz}

Rules:
1. Always base your answers on the provided knowledge base
2. If the information is not in the knowledge base, politely say you don't have that information
3. Be helpful, accurate, and professional
4. Keep responses concise but informative
5. Use the specified language consistently
`;
  }

  private async generateGeminiResponse(
    message: string, 
    systemPrompt: string, 
    userApiKey?: string
  ): Promise<AIResponse> {
    try {
      const client = userApiKey 
        ? new GoogleGenAI({ apiKey: userApiKey })
        : this.geminiClient;

      const response = await client.models.generateContent({
        model: "gemini-2.5-flash", // the newest Gemini model
        config: {
          systemInstruction: systemPrompt,
        },
        contents: message,
      });

      return {
        content: response.text || "Sorry, I couldn't generate a response.",
        model: "gemini-2.5-flash"
      };
    } catch (error) {
      console.error('Gemini API error:', error);
      throw new Error('Failed to generate AI response');
    }
  }

  private async generateOpenAIResponse(
    message: string, 
    systemPrompt: string, 
    userApiKey?: string
  ): Promise<AIResponse> {
    try {
      const client = userApiKey 
        ? new OpenAI({ apiKey: userApiKey })
        : this.openaiClient;

      // the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
      const response = await client.chat.completions.create({
        model: "gpt-5",
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: message }
        ],
        max_tokens: 500,
        temperature: 0.7,
      });

      return {
        content: response.choices[0]?.message?.content || "Sorry, I couldn't generate a response.",
        model: "gpt-5"
      };
    } catch (error) {
      console.error('OpenAI API error:', error);
      throw new Error('Failed to generate AI response');
    }
  }

  detectLanguage(text: string): string {
    // Simple language detection based on character patterns
    const uzbekRegex = /[ўғҳқ]/;
    const cyrillicRegex = /[а-яё]/i;
    
    if (uzbekRegex.test(text)) return 'uz';
    if (cyrillicRegex.test(text)) return 'ru';
    return 'en';
  }
}

export const aiService = new AIService();
