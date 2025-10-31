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

      const prompt = `You are an expert at reading sports betting slips from DraftKings, FanDuel, BetMGM, Caesars, and other sportsbooks. 

CRITICAL: You MUST extract ALL required fields. A bet cannot be saved without complete information.

Analyze this betting slip image and extract the following information in JSON format:

{
  "sport": "REQUIRED - NFL, NBA, MLB, NHL, Soccer, Tennis, UFC, etc. Look for league logos or team names",
  "event_name": "REQUIRED - Full event like 'Chiefs vs Ravens' or 'Lakers @ Warriors'. Include both teams or players",
  "selection": "REQUIRED - What was bet on: team name (e.g., 'Kansas City Chiefs'), player name with prop (e.g., 'Patrick Mahomes Over 2.5 TD'), or outcome",
  "market": "REQUIRED - ML (moneyline), Spread, O/U (over/under), Prop, Parlay, Teaser, etc",
  "line": "The point spread or total line (e.g., '-3.5', '+7', 'O 45.5', 'U 215'). Empty string if moneyline",
  "odds": "REQUIRED - American odds format like -110, +150, -200, +320. Look for numbers with + or - signs",
  "stake_units": "REQUIRED - Amount wagered as a number (e.g., if it says $10, return '10'; if $100, return '100')",
  "potential_payout": "Potential return/win amount if visible (not including stake)",
  "sportsbook": "Sportsbook name if visible: DraftKings, FanDuel, BetMGM, Caesars, BetRivers, etc",
  "notes": "Any bet type details, special conditions, or boost information",
  "raw_text": "All visible text on the betting slip",
  "confidence": "Your confidence level 0-100 based on image clarity",
  "needs_confirmation": "true if confidence < 70 OR any required field is unclear, false otherwise"
}

EXTRACTION RULES:
1. For sport: Look at team logos, league names, or team names. Common patterns: NFL (football teams), NBA (basketball), MLB (baseball), NHL (hockey)
2. For event_name: Format as "Team A vs Team B" or "Team A @ Team B". Extract both team names fully
3. For selection: This is WHAT the bet is on - the team, player, or outcome chosen
4. For market: 
   - "ML" if betting on who wins straight up
   - "Spread" if there's a point spread (like -3.5)
   - "O/U" if betting over/under a total
   - "Prop" for player props or game props
5. For odds: MUST be American format with + or - (e.g., -110, +150, never decimals)
6. For stake_units: Extract the dollar amount wagered as a plain number

If image quality is poor or text is unclear:
- Make your best educated guess based on context
- Set confidence lower (30-60)
- Set needs_confirmation to true
- Still provide ALL required fields with best guesses

Return valid JSON with all fields filled.`;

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
