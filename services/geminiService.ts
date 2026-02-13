
import { GoogleGenAI } from "@google/genai";
import { VideoResult, GroundingChunk } from "../types";

export class GeminiVideoAgent {
  private ai: GoogleGenAI;

  constructor() {
    this.ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });
  }

  async searchVideo(query: string): Promise<{
    text: string;
    sources: GroundingChunk[];
  }> {
    try {
      const response = await this.ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `I have a string of letters or a fragment of a YouTube video description/title/ID: "${query}". 
        Your goal is to identify the most likely YouTube video matching this input. 
        Explain what the video is and provide the direct YouTube link. 
        If it's a specific video ID (11 characters), focus on finding that exact video. 
        If it's a phrase, find the most relevant popular video.`,
        config: {
          tools: [{ googleSearch: {} }],
        },
      });

      const text = response.text || "I couldn't find a specific video for that input.";
      const sources = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];

      return {
        text,
        sources,
      };
    } catch (error) {
      console.error("Gemini Search Error:", error);
      throw new Error("The agent failed to process your request. Please try again.");
    }
  }
}
