import type { Chat } from "@google/genai";

export enum AppMode {
  CHAT = 'Chat',
  IMAGE_GEN = 'Image Generator',
  IMAGE_EDIT = 'Image Editor',
  CODE = 'Code Helper',
  STORY = 'Story Maker',
  TOOLS = 'Tools',
}

export interface ChatMessage {
  role: 'user' | 'model';
  parts: { text: string }[];
  timestamp: string;
}

export interface GeneratedImage {
  src: string;
  prompt: string;
}

export interface Task {
  id: number;
  text: string;
  completed: boolean;
}

export interface GeminiService {
  createChat: (systemInstruction: string) => Chat;
  streamChat: (chat: Chat, message: string) => AsyncGenerator<string, void, unknown>;
  generateText: (prompt: string, systemInstruction: string) => Promise<string>;
  generateImage: (prompt: string, aspectRatio: string) => Promise<string[]>;
  editImage: (prompt: string, image: { data: string, mimeType: string }) => Promise<{ text?: string, image?: { data: string, mimeType: string }}>;
}