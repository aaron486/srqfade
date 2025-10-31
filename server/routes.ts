import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import OpenAI from "openai";

export async function registerRoutes(app: Express): Promise<Server> {
  // OCR endpoint for extracting bet details from images
  app.post("/api/extract-bet-from-image", async (req, res) => {
    try {
      const { imageBase64 } = req.body;

      if (!imageBase64) {
        return res.status(400).json({ error: 'No image provided' });
      }

      // This is using Replit's AI Integrations service, which provides OpenAI-compatible API access without requiring your own OpenAI API key.
      const openai = new OpenAI({
        baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
        apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY
      });

      const prompt = `You are an expert at reading sports betting slips. Analyze this betting slip image and extract the following information in JSON format:

{
  "sport": "NFL/NBA/MLB/NHL/Soccer/etc",
  "event_name": "Team A vs Team B or event description",
  "selection": "What was bet on (team name, player prop, etc)",
  "market": "ML (moneyline), Spread, O/U (over/under), Prop, Parlay, etc",
  "line": "The line if spread or O/U (e.g., -3.5, O 45.5), empty string if ML",
  "odds": "American odds format (e.g., -110, +150)",
  "stake_units": "Amount wagered as a number",
  "potential_payout": "Potential win amount (optional)",
  "sportsbook": "Name of sportsbook if visible (DraftKings, FanDuel, etc)",
  "notes": "Any additional details",
  "raw_text": "All text you can see on the slip",
  "confidence": "Your confidence level 0-100",
  "needs_confirmation": "true if confidence < 70, false otherwise"
}

Extract as much information as possible. If something is unclear, make your best guess but lower the confidence score and set needs_confirmation to true.`;

      // the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "user",
            content: [
              { type: "text", text: prompt },
              {
                type: "image_url",
                image_url: {
                  url: imageBase64,
                },
              },
            ],
          },
        ],
        max_tokens: 1000,
        response_format: { type: "json_object" },
      });

      const content = response.choices[0]?.message?.content;
      
      if (!content) {
        throw new Error('No response from OpenAI');
      }

      const betDetails = JSON.parse(content);

      res.json({ betDetails });

    } catch (error) {
      console.error('Error processing image:', error);
      res.status(500).json({ 
        error: error instanceof Error ? error.message : 'Failed to process image',
        details: String(error)
      });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
