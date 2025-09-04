
import { GoogleGenAI, Chat, Modality } from "@google/genai";
import type { GeminiService } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const geminiService: GeminiService = {
  createChat(systemInstruction: string): Chat {
    return ai.chats.create({
      model: 'gemini-2.5-flash',
      config: {
        systemInstruction: systemInstruction,
      },
    });
  },

  async *streamChat(chat: Chat, message: string): AsyncGenerator<string, void, unknown> {
    const result = await chat.sendMessageStream({ message });
    for await (const chunk of result) {
      yield chunk.text;
    }
  },

  async generateText(prompt: string, systemInstruction: string): Promise<string> {
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
          systemInstruction,
        },
      });
      return response.text;
    } catch (error) {
      console.error("Error generating text:", error);
      return "Sorry, I encountered an error while processing your request.";
    }
  },

  async generateImage(prompt: string, aspectRatio: string): Promise<string[]> {
    const response = await ai.models.generateImages({
      model: 'imagen-4.0-generate-001',
      prompt: prompt,
      config: {
        numberOfImages: 4,
        outputMimeType: 'image/jpeg',
        aspectRatio: aspectRatio as "1:1" | "3:4" | "4:3" | "9:16" | "16:9",
      },
    });
    return response.generatedImages.map(img => img.image.imageBytes);
  },

  async editImage(prompt: string, image: { data: string, mimeType: string }): Promise<{ text?: string, image?: { data: string, mimeType: string }}> {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image-preview',
        contents: {
          parts: [
            {
              inlineData: {
                data: image.data,
                mimeType: image.mimeType,
              },
            },
            {
              text: prompt,
            },
          ],
        },
        config: {
          responseModalities: [Modality.IMAGE, Modality.TEXT],
        },
      });

      const result: { text?: string, image?: { data: string, mimeType: string }} = {};

      for (const part of response.candidates[0].content.parts) {
        if (part.text) {
          result.text = part.text;
        } else if (part.inlineData) {
          result.image = {
            data: part.inlineData.data,
            mimeType: part.inlineData.mimeType,
          };
        }
      }
      return result;
  },
};
