import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import OpenAI from "openai";
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY || '';

console.log('[Supabase Init] URL exists:', !!supabaseUrl);
console.log('[Supabase Init] Key exists:', !!supabaseAnonKey);

const supabase = createClient(supabaseUrl, supabaseAnonKey);

// HTML escape function to prevent XSS
function escapeHtml(unsafe: string): string {
  return unsafe
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Server-side rendered bet card page with Open Graph tags for link unfurling
  app.get("/c/:betId", async (req, res) => {
    try {
      const { betId } = req.params;
      
      // Validate and sanitize betId (should be a UUID)
      if (!betId || typeof betId !== 'string' || betId.length > 100) {
        return res.status(400).send('Invalid bet ID');
      }

      // Serve server-rendered HTML with Open Graph tags for all requests
      // For bots/crawlers: They see the static HTML with Open Graph tags for unfurling
      // For browsers: JavaScript redirects them to the interactive React app
      // baseUrl comes from trusted environment variables (PUBLIC_BASE_URL, REPL_SLUG, REPL_OWNER)
      // These should never contain user input, but are controlled by the deployment environment
      const baseUrl = process.env.PUBLIC_BASE_URL ?? (
        process.env.REPL_SLUG 
          ? `https://${process.env.REPL_SLUG}.${process.env.REPL_OWNER}.repl.co`
          : 'http://localhost:5000'
      );

      // Fetch bet with user profile data
      console.log(`[/c/:betId] Fetching bet: ${betId}`);
      const { data: bet, error: betError } = await supabase
        .from('bets')
        .select('*')
        .eq('id', betId)
        .single();

      console.log(`[/c/:betId] Bet found:`, !!bet);
      console.log(`[/c/:betId] Error:`, betError?.message || 'none');

      if (betError || !bet) {
        // Return 404 page with noindex meta
        res.setHeader('Cache-Control', 'public, max-age=300, s-maxage=300');
        return res.status(404).send(`
          <!DOCTYPE html>
          <html lang="en">
          <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <meta name="robots" content="noindex">
            <title>Bet Not Found - FADE</title>
            <style>
              body {
                margin: 0;
                padding: 0;
                font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
                background: #000;
                color: #fff;
                display: flex;
                align-items: center;
                justify-content: center;
                min-height: 100vh;
                text-align: center;
              }
              .container {
                padding: 2rem;
              }
              h1 {
                font-size: 2rem;
                margin-bottom: 1rem;
              }
              p {
                color: #888;
                margin-bottom: 2rem;
              }
              a {
                display: inline-block;
                padding: 0.75rem 2rem;
                background: linear-gradient(135deg, #3B82F6 0%, #EF4444 100%);
                color: white;
                text-decoration: none;
                border-radius: 0.5rem;
                font-weight: 600;
              }
            </style>
          </head>
          <body>
            <div class="container">
              <h1>Bet Not Found</h1>
              <p>This bet doesn't exist or has been removed.</p>
              <a href="${baseUrl}" data-testid="button-open-fade">Open FADE</a>
            </div>
          </body>
          </html>
        `);
      }

      // Fetch user profile
      const { data: profile } = await supabase
        .from('profiles')
        .select('user_id, username, display_name, avatar_url, wins, losses, total_bets, fade_score')
        .eq('user_id', bet.user_id)
        .single();

      // Build Open Graph meta tags with proper HTML escaping
      const username = escapeHtml(profile?.display_name || profile?.username || 'Anonymous');
      const fadeScore = profile?.fade_score || 5.0;
      const tier = fadeScore >= 9.6 ? 'Elite' : fadeScore >= 8.6 ? 'Sharp' : fadeScore >= 7.0 ? 'Hot' : fadeScore >= 4.0 ? 'Active' : 'Cold';
      
      const title = escapeHtml(`${profile?.display_name || profile?.username || 'Anonymous'}'s ${bet.selection} Pick`);
      const description = escapeHtml(`${bet.sport} • ${bet.event_name} • ${bet.market} ${bet.odds > 0 ? '+' : ''}${String(bet.odds)} • ${tier} ${String(fadeScore)}`);
      
      // Use card image if available, otherwise use a default FADE logo
      // Validate URL to prevent XSS via javascript: URLs
      const ogImage = (bet.card_image_url && (bet.card_image_url.startsWith('http://') || bet.card_image_url.startsWith('https://')))
        ? escapeHtml(bet.card_image_url)
        : `${baseUrl}/og-default.png`;
      
      // Calculate potential payout
      const stake = bet.wager_amount || bet.stake_units;
      let potentialWin = 0;
      if (bet.odds > 0) {
        potentialWin = stake * (bet.odds / 100);
      } else {
        potentialWin = stake * (100 / Math.abs(bet.odds));
      }
      const totalReturn = stake + potentialWin;

      // Set cache headers
      res.setHeader('Cache-Control', 'public, max-age=300, s-maxage=300');
      res.setHeader('Content-Type', 'text/html; charset=utf-8');

      // Return server-side rendered HTML with Open Graph tags
      res.send(`
        <!DOCTYPE html>
        <html lang="en">
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          
          <!-- Redirect browsers to interactive React app (bots ignore this) -->
          <meta http-equiv="refresh" content="0; url=/bet/${encodeURIComponent(betId)}">
          
          <!-- Open Graph Meta Tags -->
          <meta property="og:type" content="website">
          <meta property="og:url" content="${escapeHtml(`${baseUrl}/c/${encodeURIComponent(betId)}`)}">
          <meta property="og:title" content="${title}">
          <meta property="og:description" content="${description}">
          <meta property="og:image" content="${ogImage}">
          <meta property="og:image:width" content="1200">
          <meta property="og:image:height" content="630">
          <meta property="og:site_name" content="FADE">
          
          <!-- Twitter Card Meta Tags -->
          <meta name="twitter:card" content="summary_large_image">
          <meta name="twitter:url" content="${escapeHtml(`${baseUrl}/c/${encodeURIComponent(betId)}`)}">
          <meta name="twitter:title" content="${title}">
          <meta name="twitter:description" content="${description}">
          <meta name="twitter:image" content="${ogImage}">
          
          <title>${title} - FADE</title>
          
          <style>
            * {
              margin: 0;
              padding: 0;
              box-sizing: border-box;
            }
            body {
              font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', sans-serif;
              background: #000;
              color: #fff;
              min-height: 100vh;
              display: flex;
              flex-direction: column;
              align-items: center;
              justify-content: center;
              padding: 1rem;
            }
            .container {
              max-width: 600px;
              width: 100%;
              text-align: center;
            }
            .card-image {
              width: 100%;
              max-width: 600px;
              height: auto;
              border-radius: 1rem;
              margin-bottom: 2rem;
              box-shadow: 0 10px 40px rgba(59, 130, 246, 0.3);
            }
            .bet-info {
              background: rgba(255, 255, 255, 0.05);
              backdrop-filter: blur(10px);
              border: 1px solid rgba(255, 255, 255, 0.1);
              border-radius: 1rem;
              padding: 2rem;
              margin-bottom: 2rem;
            }
            .user-info {
              display: flex;
              align-items: center;
              justify-content: center;
              gap: 1rem;
              margin-bottom: 1.5rem;
            }
            .avatar {
              width: 48px;
              height: 48px;
              border-radius: 50%;
              background: linear-gradient(135deg, #3B82F6, #EF4444);
            }
            .username {
              font-size: 1.25rem;
              font-weight: 600;
            }
            .fade-score {
              display: inline-block;
              padding: 0.25rem 0.75rem;
              background: linear-gradient(135deg, #3B82F6, #EF4444);
              border-radius: 0.5rem;
              font-size: 0.875rem;
              font-weight: 600;
            }
            .bet-details {
              margin-top: 1rem;
              font-size: 1rem;
              line-height: 1.6;
              color: #bbb;
            }
            .bet-details strong {
              color: #fff;
            }
            .selection {
              font-size: 1.5rem;
              font-weight: 700;
              margin: 1rem 0;
              color: #3B82F6;
            }
            .odds {
              font-size: 1.25rem;
              color: ${bet.odds > 0 ? '#10B981' : '#EF4444'};
              font-weight: 600;
            }
            .cta-button {
              display: inline-block;
              padding: 1rem 3rem;
              background: linear-gradient(135deg, #3B82F6 0%, #EF4444 100%);
              color: white;
              text-decoration: none;
              border-radius: 0.75rem;
              font-weight: 700;
              font-size: 1.125rem;
              transition: transform 0.2s;
              box-shadow: 0 4px 20px rgba(59, 130, 246, 0.4);
            }
            .cta-button:hover {
              transform: translateY(-2px);
            }
            .footer {
              margin-top: 2rem;
              font-size: 0.875rem;
              color: #666;
            }
          </style>
        </head>
        <body>
          <div class="container">
            ${bet.card_image_url && (bet.card_image_url.startsWith('http://') || bet.card_image_url.startsWith('https://')) 
              ? `<img src="${escapeHtml(bet.card_image_url)}" alt="Bet Card" class="card-image">` 
              : ''}
            
            <div class="bet-info">
              <div class="user-info">
                ${profile?.avatar_url && (profile.avatar_url.startsWith('http://') || profile.avatar_url.startsWith('https://')) 
                  ? `<img src="${escapeHtml(profile.avatar_url)}" alt="${username}" class="avatar">` 
                  : '<div class="avatar"></div>'}
                <div>
                  <div class="username">${username}</div>
                  <div class="fade-score">${escapeHtml(tier)} • ${escapeHtml(String(fadeScore))}</div>
                </div>
              </div>
              
              <div class="selection">${escapeHtml(bet.selection)}</div>
              <div class="odds">${bet.odds > 0 ? '+' : ''}${escapeHtml(String(bet.odds))}</div>
              
              <div class="bet-details">
                <strong>${escapeHtml(bet.sport)}</strong><br>
                ${escapeHtml(bet.event_name)}<br>
                ${escapeHtml(bet.market)}${bet.market === 'Spread' || bet.market === 'O/U' ? ` (${escapeHtml(bet.selection.match(/[+-]?\d+\.?\d*/)?.[0] || '')})` : ''}<br>
                <br>
                Stake: $${escapeHtml(stake.toFixed(2))}<br>
                To Win: $${escapeHtml(potentialWin.toFixed(2))}<br>
                Total Return: $${escapeHtml(totalReturn.toFixed(2))}
              </div>
            </div>
            
            <a href="${baseUrl}" class="cta-button" data-testid="button-open-fade">Open FADE</a>
            
            <div class="footer">
              Share your picks • Track your edge • Build your FADE Score
            </div>
          </div>
          
          <script>
            // Fallback JavaScript redirect for browsers (meta refresh is primary)
            // Bots/crawlers won't execute this and will see the server-rendered HTML
            window.location.replace('/bet/${encodeURIComponent(betId)}');
          </script>
        </body>
        </html>
      `);

    } catch (error) {
      console.error('Error rendering bet card:', error);
      res.status(500).send('Internal Server Error');
    }
  });

  // Public endpoint to fetch a bet by ID (for sharing)
  app.get("/api/bets/public/:betId", async (req, res) => {
    try {
      const { betId } = req.params;

      if (!betId) {
        return res.status(400).json({ error: 'Bet ID is required' });
      }

      // Fetch bet with user profile data
      console.log(`[/c/:betId] Fetching bet: ${betId}`);
      const { data: bet, error: betError } = await supabase
        .from('bets')
        .select('*')
        .eq('id', betId)
        .single();

      console.log(`[/c/:betId] Bet found:`, !!bet);
      console.log(`[/c/:betId] Error:`, betError?.message || 'none');

      if (betError || !bet) {
        return res.status(404).json({ error: 'Bet not found' });
      }

      // Fetch user profile with FADE Score
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('user_id, username, display_name, avatar_url, wins, losses, total_bets, fade_score, most_successful_sport')
        .eq('user_id', bet.user_id)
        .single();

      if (profileError) {
        console.error('Error fetching profile:', profileError);
      }

      // Fetch user's last 10 bets for the dynamic bet carousel
      // This creates a "live betting resume" showing recent activity
      const { data: last10Bets, error: last10Error } = await supabase
        .from('bets')
        .select('*')
        .eq('user_id', bet.user_id)
        .eq('bet_type', 'real') // Only show real bets, not tail/fade actions
        .order('created_at', { ascending: false })
        .limit(10);

      if (last10Error) {
        console.error('Error fetching last 10 bets:', last10Error);
      }

      // Reorder bets so the shared bet appears first, then the rest
      let orderedBets = last10Bets || [];
      if (orderedBets.length > 0) {
        // Remove the shared bet from the array if it exists
        orderedBets = orderedBets.filter(b => b.id !== betId);
        // Add the shared bet at the beginning
        orderedBets.unshift(bet);
        // Keep only 10 bets total
        orderedBets = orderedBets.slice(0, 10);
      } else {
        // If no other bets, just show the shared bet
        orderedBets = [bet];
      }

      // Calculate user's rank and total users based on fade_score
      let userRank = null;
      let totalUsers = null;
      let averageBetSize = null;
      let averageWinAmount = null;
      let totalWagered = null;
      let totalWon = null;
      let totalROI = null;
      
      if (profile?.fade_score !== undefined) {
        const { count } = await supabase
          .from('profiles')
          .select('*', { count: 'exact', head: true })
          .gt('fade_score', profile.fade_score);
        
        userRank = (count ?? 0) + 1;

        // Get total users count
        const { count: totalCount } = await supabase
          .from('profiles')
          .select('*', { count: 'exact', head: true });
        
        totalUsers = totalCount ?? null;
      }

      // Calculate betting statistics from user's bets
      // ONLY include Real Bets (bet_type='real') for $ profit/loss calculations
      if (profile) {
        const { data: userBets } = await supabase
          .from('bets')
          .select('stake_units, odds, status')
          .eq('user_id', bet.user_id)
          .eq('bet_type', 'real'); // Filter to only real bets for $ calculations
        
        if (userBets && userBets.length > 0) {
          // Calculate total wagered (real bets only)
          totalWagered = userBets.reduce((sum, b) => sum + (b.stake_units || 0), 0);
          
          // Calculate average bet size
          averageBetSize = totalWagered / userBets.length;

          // Calculate total won from winning bets
          const wonBets = userBets.filter(b => b.status === 'win');
          if (wonBets.length > 0) {
            const totalWinnings = wonBets.reduce((sum, b) => {
              const stake = b.stake_units || 0;
              const odds = b.odds || 0;
              const payout = odds > 0 ? stake * (odds / 100) : stake * (100 / Math.abs(odds));
              return sum + payout;
            }, 0);
            averageWinAmount = totalWinnings / wonBets.length;
            totalWon = totalWagered + totalWinnings;
          } else {
            totalWon = totalWagered;
          }

          // Calculate ROI (real bets only)
          if (totalWagered > 0) {
            totalROI = ((totalWon - totalWagered) / totalWagered) * 100;
          }
        }
      }

      res.json({
        bet,
        bets: orderedBets, // Array of last 10 bets with shared bet first
        user: profile ? {
          ...profile,
          user_rank: userRank,
          total_users: totalUsers,
          average_bet_size: averageBetSize,
          average_win_amount: averageWinAmount,
          total_wagered: totalWagered,
          total_won: totalWon,
          total_roi: totalROI
        } : {
          user_id: bet.user_id,
          username: null,
          display_name: null,
          avatar_url: null,
          wins: 0,
          losses: 0,
          total_bets: 0,
          fade_score: 5.0,
          most_successful_sport: null,
          user_rank: null,
          total_users: null,
          average_bet_size: null,
          average_win_amount: null,
          total_wagered: null,
          total_won: null,
          total_roi: null
        }
      });

    } catch (error) {
      console.error('Error fetching bet:', error);
      res.status(500).json({ 
        error: error instanceof Error ? error.message : 'Failed to fetch bet'
      });
    }
  });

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

  // Update user follower counts
  app.patch("/api/profile/followers", async (req, res) => {
    try {
      const { userId, instagram_followers, x_followers, discord_followers, fade_followers } = req.body;

      if (!userId) {
        return res.status(400).json({ error: 'User ID is required' });
      }

      const updateData: any = {};
      if (instagram_followers !== undefined) updateData.instagram_followers = instagram_followers;
      if (x_followers !== undefined) updateData.x_followers = x_followers;
      if (discord_followers !== undefined) updateData.discord_followers = discord_followers;
      if (fade_followers !== undefined) updateData.fade_followers = fade_followers;

      const { data, error } = await supabase
        .from('profiles')
        .update(updateData)
        .eq('user_id', userId)
        .select()
        .single();

      if (error) {
        console.error('Error updating follower counts:', error);
        return res.status(500).json({ error: 'Failed to update follower counts' });
      }

      res.json(data);
    } catch (error) {
      console.error('Error updating followers:', error);
      res.status(500).json({ 
        error: error instanceof Error ? error.message : 'Failed to update followers'
      });
    }
  });

  // AI-powered bet outcome analysis (why did I win/lose?)
  app.get("/api/analyze-bet-outcome", async (req, res) => {
    try {
      const { betId, eventName, selection, market, odds, status, sport } = req.query;

      if (!betId || !eventName || !selection || !status) {
        return res.status(400).json({ error: 'Missing required parameters' });
      }

      // Only analyze settled bets
      if (status !== 'win' && status !== 'loss') {
        return res.status(400).json({ error: 'Analysis only available for settled bets' });
      }

      // Validate OpenAI configuration
      const openaiBaseUrl = process.env.AI_INTEGRATIONS_OPENAI_BASE_URL;
      const openaiApiKey = process.env.AI_INTEGRATIONS_OPENAI_API_KEY;

      if (!openaiBaseUrl || !openaiApiKey) {
        console.error('[Bet Outcome Analysis] OpenAI configuration missing');
        return res.status(503).json({ 
          error: 'AI service not configured'
        });
      }

      const openai = new OpenAI({
        baseURL: openaiBaseUrl,
        apiKey: openaiApiKey
      });

      const outcomeText = status === 'win' ? 'WON' : 'LOST';
      
      const prompt = `You are a sports betting analyst explaining why a bet ${outcomeText}.

GAME: ${eventName}
BET: ${selection}
MARKET: ${market}
ODDS: ${odds}
RESULT: ${outcomeText}
SPORT: ${sport || 'Unknown'}

Provide a concise, insightful analysis in JSON format explaining what happened:
{
  "outcome": "win|loss",
  "headline": "One sentence explaining the key reason this bet ${outcomeText.toLowerCase()}",
  "whatHappened": "2-3 sentence explanation of what occurred in the game that determined this outcome",
  "keyFactor": "The single most important factor that decided this bet",
  "insight": "A brief takeaway or lesson from this result"
}

Guidelines:
- Be specific and factual
- Focus on what actually happened in the game
- For WINS: Explain what went right
- For LOSSES: Explain what went wrong without being overly negative
- Keep it concise and actionable
- Use plain language`;

      const response = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: "You are a knowledgeable sports analyst who helps bettors understand their results. Be honest, specific, and educational."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        max_tokens: 400,
        response_format: { type: "json_object" },
        temperature: 0.7,
      });

      const content = response.choices[0]?.message?.content;
      
      if (!content) {
        throw new Error('No response from OpenAI');
      }

      const analysis = JSON.parse(content);

      res.json(analysis);

    } catch (error) {
      console.error('Error analyzing bet outcome:', error);
      res.status(500).json({ 
        error: error instanceof Error ? error.message : 'Failed to analyze outcome'
      });
    }
  });

  // AI-powered bet analysis
  app.get("/api/analyze-bet", async (req, res) => {
    try {
      const { gameId, type, selection, sport, homeTeam, awayTeam, odds, point } = req.query;

      if (!selection || !sport || !homeTeam || !awayTeam) {
        return res.status(400).json({ error: 'Missing required parameters' });
      }

      // Validate OpenAI configuration
      const openaiBaseUrl = process.env.AI_INTEGRATIONS_OPENAI_BASE_URL;
      const openaiApiKey = process.env.AI_INTEGRATIONS_OPENAI_API_KEY;

      if (!openaiBaseUrl || !openaiApiKey) {
        console.error('[Bet Analysis] OpenAI configuration missing:', {
          hasBaseUrl: !!openaiBaseUrl,
          hasApiKey: !!openaiApiKey
        });
        return res.status(503).json({ 
          error: 'AI service configuration is missing. Please set up OpenAI integration.',
          details: 'AI_INTEGRATIONS_OPENAI_BASE_URL or AI_INTEGRATIONS_OPENAI_API_KEY not configured'
        });
      }

      const openai = new OpenAI({
        baseURL: openaiBaseUrl,
        apiKey: openaiApiKey
      });

      const marketContext = type === 'spread' 
        ? `spread bet of ${point} points`
        : type === 'totals' 
          ? `totals bet (${selection})`
          : 'bet';

      const prompt = `You are an expert sports betting analyst. Analyze this ${sport} bet and provide a concise, data-driven assessment.

GAME: ${homeTeam} vs ${awayTeam}
BET: ${selection}
MARKET: ${marketContext}
ODDS: ${odds || 'Unknown'}

Provide your analysis in JSON format:
{
  "recommendation": "value|fair|avoid",
  "confidence": 65-95,
  "keyFactors": ["Factor 1", "Factor 2", "Factor 3"],
  "riskLevel": "low|medium|high",
  "summary": "1-2 sentence quick take on this bet",
  "valueAssessment": "Brief explanation of whether this represents good value based on the odds"
}

Guidelines:
- Be honest and realistic - don't hype bets
- Focus on statistical edges and market inefficiencies
- Consider recent form, matchups, and situational factors
- Keep language clear and actionable
- Base recommendation on odds value, not just who wins
- Maximum 3 key factors`;

      const response = await openai.chat.completions.create({
        model: "gpt-4o",
        messages: [
          {
            role: "system",
            content: "You are a professional sports betting analyst who provides data-driven, honest assessments. Focus on value and risk management."
          },
          {
            role: "user",
            content: prompt
          }
        ],
        max_tokens: 500,
        response_format: { type: "json_object" },
        temperature: 0.7,
      });

      const content = response.choices[0]?.message?.content;
      
      if (!content) {
        throw new Error('No response from OpenAI');
      }

      const analysis = JSON.parse(content);

      res.json(analysis);

    } catch (error) {
      console.error('Error analyzing bet:', error);
      res.status(500).json({ 
        error: error instanceof Error ? error.message : 'Failed to analyze bet',
        details: String(error)
      });
    }
  });

  // Delete a bet
  app.delete('/api/bets/:betId', async (req, res) => {
    try {
      const { betId } = req.params;
      const authHeader = req.headers.authorization;

      if (!authHeader) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      // Get user from auth token
      const { data: { user }, error: authError } = await supabase.auth.getUser(
        authHeader.replace('Bearer ', '')
      );

      if (authError || !user) {
        return res.status(401).json({ error: 'Unauthorized' });
      }

      // Verify bet belongs to user before deleting
      const { data: bet, error: fetchError } = await supabase
        .from('bets')
        .select('user_id')
        .eq('id', betId)
        .single();

      if (fetchError || !bet) {
        return res.status(404).json({ error: 'Bet not found' });
      }

      if (bet.user_id !== user.id) {
        return res.status(403).json({ error: 'You can only delete your own bets' });
      }

      // Delete the bet
      const { error: deleteError } = await supabase
        .from('bets')
        .delete()
        .eq('id', betId)
        .eq('user_id', user.id); // Double-check ownership

      if (deleteError) {
        throw deleteError;
      }

      res.json({ success: true, message: 'Bet deleted successfully' });

    } catch (error) {
      console.error('Error deleting bet:', error);
      res.status(500).json({ 
        error: error instanceof Error ? error.message : 'Failed to delete bet'
      });
    }
  });

  // Delete all pending bets endpoint (admin only)
  app.delete('/api/bets/pending', async (req, res) => {
    try {
      const user = await getAuthUser(req, supabase);
      
      // Admin check
      if (user.email !== process.env.ADMIN_EMAIL) {
        return res.status(403).json({ error: 'Admin access required' });
      }

      // Get count of pending bets first
      const { count, error: countError } = await supabase
        .from('bets')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'pending');

      if (countError) {
        throw countError;
      }

      // Delete all pending bets
      const { error: deleteError } = await supabase
        .from('bets')
        .delete()
        .eq('status', 'pending');

      if (deleteError) {
        throw deleteError;
      }

      res.json({ 
        success: true, 
        message: `Deleted ${count} pending bets`,
        deletedCount: count 
      });

    } catch (error) {
      console.error('Error deleting pending bets:', error);
      res.status(500).json({ 
        error: error instanceof Error ? error.message : 'Failed to delete pending bets'
      });
    }
  });

  // Settle bets with fuzzy matching endpoint
  app.post('/api/settle-bets', async (req, res) => {
    try {
      console.log('[Settle Bets] Starting bet settlement with fuzzy matching...');
      
      // Common team name abbreviations and their full names
      const teamAbbreviations: { [key: string]: string } = {
        'miami fl': 'miami hurricanes',
        'miami (fl)': 'miami hurricanes',
        'usc': 'usc trojans',
        'syracuse': 'syracuse orange',
        'bc': 'boston college eagles',
        'tcu': 'tcu horned frogs',
        'smu': 'smu mustangs',
        'ucf': 'ucf knights',
        'byu': 'byu cougars',
        'ole miss': 'mississippi rebels',
      };

      // Normalize team names for matching
      const normalizeTeamName = (name: string): string => {
        let normalized = name
          .toLowerCase()
          .replace(/\s+/g, ' ')
          .replace(/[^\w\s]/g, '')
          .trim();
        
        // Check if this is a known abbreviation
        if (teamAbbreviations[normalized]) {
          return teamAbbreviations[normalized];
        }
        
        return normalized;
      };

      // Extract team names from event string (handles "Team A vs Team B", "Team A @ Team B", etc.)
      const extractTeams = (eventName: string): string[] => {
        // First, remove rankings like "#7" or "#8" from the event name
        let cleaned = eventName.replace(/#\d+\s*/g, '').trim();
        
        const separators = [' @ ', ' vs ', ' v ', ' at '];
        
        // Try to split by separator FIRST, before normalizing
        for (const sep of separators) {
          if (cleaned.toLowerCase().includes(sep)) {
            return cleaned.toLowerCase().split(sep).map(t => normalizeTeamName(t.trim()));
          }
        }
        
        return [normalizeTeamName(cleaned)];
      };

      // Check if two event names match (fuzzy)
      const eventsMatch = (betEvent: string, gameEvent: string): boolean => {
        const betTeams = extractTeams(betEvent);
        const gameTeams = extractTeams(gameEvent);
        
        // Both events must have 2 teams
        if (betTeams.length !== 2 || gameTeams.length !== 2) {
          return false;
        }

        // Check if both teams appear in both event names (order-independent)
        const betTeam1 = betTeams[0];
        const betTeam2 = betTeams[1];
        const gameTeam1 = gameTeams[0];
        const gameTeam2 = gameTeams[1];

        // Helper to check if two team names match (partial matching)
        // "tulane" should match "tulane green wave"
        const teamsMatch = (team1: string, team2: string): boolean => {
          return team1.includes(team2) || team2.includes(team1);
        };

        // Match if teams appear in either order
        const match1 = (teamsMatch(betTeam1, gameTeam1) && teamsMatch(betTeam2, gameTeam2));
        const match2 = (teamsMatch(betTeam1, gameTeam2) && teamsMatch(betTeam2, gameTeam1));

        return match1 || match2;
      };

      // Fetch all pending bets
      const { data: pendingBets, error: betsError } = await supabase
        .from('bets')
        .select('*')
        .eq('status', 'pending');

      if (betsError) {
        console.error('[Settle Bets] Error fetching pending bets:', betsError);
        throw betsError;
      }

      console.log('[Settle Bets] Found pending bets:', pendingBets?.length || 0);

      if (!pendingBets || pendingBets.length === 0) {
        return res.json({ 
          settled: 0, 
          betsProcessed: 0, 
          gamesChecked: 0,
          message: 'No pending bets to settle' 
        });
      }

      // Fetch completed games with scores from Odds API (last 3 days - API limit)
      const sports = ['americanfootball_nfl', 'basketball_nba', 'americanfootball_ncaaf'];
      const allCompletedGames: any[] = [];

      // Calculate daysFrom (3 days is the API maximum)
      const daysFrom = 3;
      const oddsApiKey = process.env.ODDS_API_KEY;

      if (!oddsApiKey) {
        console.error('[Settle Bets] ODDS_API_KEY is not set');
        return res.status(500).json({ 
          error: 'ODDS_API_KEY is not configured',
          settled: 0,
          betsProcessed: 0,
          gamesChecked: 0
        });
      }

      for (const sport of sports) {
        try {
          // Call Odds API scores endpoint directly
          const scoresUrl = `https://api.the-odds-api.com/v4/sports/${sport}/scores/?apiKey=${oddsApiKey}&daysFrom=${daysFrom}`;
          
          console.log(`[Settle Bets] Fetching scores for ${sport} from Odds API...`);
          
          const response = await fetch(scoresUrl);
          
          if (!response.ok) {
            console.error(`[Settle Bets] Odds API error for ${sport}:`, {
              status: response.status,
              statusText: response.statusText
            });
            continue;
          }

          const scoresData = await response.json();

          console.log(`[Settle Bets] Odds API response for ${sport}:`, {
            hasData: !!scoresData,
            dataLength: Array.isArray(scoresData) ? scoresData.length : 'not array',
            firstGame: Array.isArray(scoresData) && scoresData.length > 0 ? scoresData[0] : null
          });

          if (Array.isArray(scoresData) && scoresData.length > 0) {
            // Filter for completed games only
            const completedGames = scoresData.filter((game: any) => game.completed === true);
            console.log(`[Settle Bets] Found ${completedGames.length} completed games for ${sport}`);
            allCompletedGames.push(...completedGames);
          } else {
            console.log(`[Settle Bets] No completed games found for ${sport}`);
          }
        } catch (err) {
          console.error(`[Settle Bets] Error fetching ${sport} scores:`, err);
        }
      }

      console.log('[Settle Bets] Completed games found:', allCompletedGames.length);

      let settledCount = 0;
      const settlementResults: any[] = [];

      // Helper function to determine bet outcome with explicit market/selection
      const determineBetOutcome = (
        matchedGame: any, 
        market: string, 
        selection: string
      ): 'win' | 'loss' | null => {
        const homeScoreRaw = matchedGame.scores?.find((s: any) => s.name === matchedGame.home_team)?.score;
        const awayScoreRaw = matchedGame.scores?.find((s: any) => s.name === matchedGame.away_team)?.score;

        if (homeScoreRaw === undefined || awayScoreRaw === undefined) {
          return null;
        }

        const homeScore = parseInt(homeScoreRaw);
        const awayScore = parseInt(awayScoreRaw);
        const marketLower = market.toLowerCase();

        if (marketLower.includes('h2h') || marketLower.includes('moneyline')) {
          const winner = homeScore > awayScore ? matchedGame.home_team : matchedGame.away_team;
          const selectedTeam = normalizeTeamName(selection);
          return selectedTeam === normalizeTeamName(winner) ? 'win' : 'loss';
        } else if (marketLower.includes('spread')) {
          const pointMatch = selection.match(/([+-]?\d+\.?\d*)/);
          if (pointMatch) {
            const spread = parseFloat(pointMatch[1]);
            const selectedTeam = normalizeTeamName(selection.replace(/[+-]?\d+\.?\d*/, '').trim());
            const isHomeTeam = selectedTeam === normalizeTeamName(matchedGame.home_team);
            const adjustedScore = isHomeTeam ? homeScore + spread : awayScore + spread;
            const otherScore = isHomeTeam ? awayScore : homeScore;
            return adjustedScore > otherScore ? 'win' : 'loss';
          }
        } else if (marketLower.includes('total')) {
          const totalScore = homeScore + awayScore;
          const pointMatch = selection.match(/(\d+\.?\d*)/);
          if (pointMatch) {
            const line = parseFloat(pointMatch[1]);
            const isOver = selection.toLowerCase().includes('over');
            return isOver ? (totalScore > line ? 'win' : 'loss') : (totalScore < line ? 'win' : 'loss');
          }
        }

        return null;
      };

      // Detect if a bet is a parlay (multiple games)
      const isParlay = (eventName: string): boolean => {
        return eventName.includes(',') || eventName.toLowerCase().includes(' parlay');
      };

      // Parse parlay event name into individual games
      const parseParlayGames = (eventName: string): string[] => {
        // Remove "Parlay" suffix if present
        const cleaned = eventName.replace(/\s*parlay\s*$/i, '').trim();
        // Split by comma and clean up each game
        return cleaned.split(',').map(g => g.trim()).filter(g => g.length > 0);
      };

      // Process each pending bet
      let debugCount = 0;
      for (const bet of pendingBets) {
        // EXTREME DEBUG: Log first bet in detail
        if (debugCount === 0) {
          console.log('[Settle Bets] === FIRST BET DEBUG ===', {
            event_name: bet.event_name,
            event_name_length: bet.event_name?.length,
            event_name_bytes: Buffer.from(bet.event_name || '').toString('hex'),
            extractedTeams: extractTeams(bet.event_name || ''),
            firstGame: allCompletedGames[0] ? {
              constructed: `${allCompletedGames[0].away_team} @ ${allCompletedGames[0].home_team}`,
              extractedTeams: extractTeams(`${allCompletedGames[0].away_team} @ ${allCompletedGames[0].home_team}`)
            } : null
          });
          debugCount++;
        }

        // Check if this is a parlay bet
        if (isParlay(bet.event_name)) {
          console.log('[Settle Bets] Parlay detected:', bet.event_name);
          
          const parlayGames = parseParlayGames(bet.event_name);
          console.log('[Settle Bets] Parlay games:', parlayGames);
          
          const parlayLegs: Array<{ game: string; matched: any; outcome: 'win' | 'loss' | null }> = [];
          let allLegsMatched = true;
          
          // Try to match each leg of the parlay
          for (const parlayGame of parlayGames) {
            let matchedGame = null;
            
            for (const game of allCompletedGames) {
              const gameEventName = `${game.away_team} @ ${game.home_team}`;
              if (eventsMatch(parlayGame, gameEventName)) {
                matchedGame = game;
                break;
              }
            }
            
            if (!matchedGame) {
              console.log('[Settle Bets] Parlay leg not matched:', parlayGame);
              allLegsMatched = false;
              break;
            }
            
            // Determine outcome for this leg
            // For parlays, we need to infer market and selection per leg
            // Assume moneyline bet (most common parlay type)
            // Try to extract the selected team from the parlay game string
            const parlayTeams = extractTeams(parlayGame);
            // If parlay game is like "Team A", assume that's the selection
            // If it's like "Team A @ Team B", we need to infer which team was selected
            // For now, assume the first team mentioned is the selected team (simplified)
            const inferredSelection = parlayTeams[0] || parlayGame;
            const inferredMarket = 'Moneyline'; // Assume moneyline for parlay legs
            
            const legOutcome = determineBetOutcome(matchedGame, inferredMarket, inferredSelection);
            parlayLegs.push({ game: parlayGame, matched: matchedGame, outcome: legOutcome });
            
            console.log('[Settle Bets] Parlay leg:', {
              game: parlayGame,
              matched: `${matchedGame.away_team} @ ${matchedGame.home_team}`,
              outcome: legOutcome
            });
          }
          
          // If all legs matched, determine overall parlay outcome
          if (allLegsMatched && parlayLegs.length > 0) {
            // Parlay wins only if ALL legs win
            const allLegsWon = parlayLegs.every(leg => leg.outcome === 'win');
            const anyLegLost = parlayLegs.some(leg => leg.outcome === 'loss');
            
            let parlayOutcome: 'win' | 'loss' | null = null;
            
            if (allLegsWon) {
              parlayOutcome = 'win';
            } else if (anyLegLost) {
              parlayOutcome = 'loss';
            }
            
            if (parlayOutcome) {
              const { error: updateError } = await supabase
                .from('bets')
                .update({
                  status: parlayOutcome,
                  resolved_at: new Date().toISOString()
                })
                .eq('id', bet.id);

              if (!updateError) {
                settledCount++;
                settlementResults.push({
                  betId: bet.id,
                  event: bet.event_name,
                  parlayLegs: parlayLegs.map(leg => ({
                    game: leg.game,
                    matched: `${leg.matched.away_team} @ ${leg.matched.home_team}`,
                    outcome: leg.outcome
                  })),
                  outcome: parlayOutcome,
                  market: bet.market,
                  selection: bet.selection
                });
                console.log('[Settle Bets] Settled parlay:', bet.id, parlayOutcome, `(${parlayLegs.length} legs)`);
              } else {
                console.error('[Settle Bets] Error updating parlay:', updateError);
              }
            }
          } else {
            console.log('[Settle Bets] Not all parlay legs matched');
          }
          
          continue;
        }

        // Single game bet (existing logic)
        let matchedGame = null;

        // Try to find matching game using fuzzy matching
        for (const game of allCompletedGames) {
          const gameEventName = `${game.away_team} @ ${game.home_team}`;
          
          if (eventsMatch(bet.event_name, gameEventName)) {
            matchedGame = game;
            console.log('[Settle Bets] Match found!', {
              betEvent: bet.event_name,
              gameEvent: gameEventName,
              betTeams: extractTeams(bet.event_name),
              gameTeams: extractTeams(gameEventName)
            });
            break;
          }
        }

        if (!matchedGame) {
          console.log('[Settle Bets] No match for bet:', bet.event_name);
          continue;
        }

        // Determine outcome for single bet
        const outcome = determineBetOutcome(matchedGame, bet.market || '', bet.selection || '');

        if (outcome) {
          const homeScoreRaw = matchedGame.scores?.find((s: any) => s.name === matchedGame.home_team)?.score;
          const awayScoreRaw = matchedGame.scores?.find((s: any) => s.name === matchedGame.away_team)?.score;
          const homeScore = parseInt(homeScoreRaw);
          const awayScore = parseInt(awayScoreRaw);

          // Update bet in database
          const { error: updateError } = await supabase
            .from('bets')
            .update({
              status: outcome,
              resolved_at: new Date().toISOString()
            })
            .eq('id', bet.id);

          if (!updateError) {
            settledCount++;
            settlementResults.push({
              betId: bet.id,
              event: bet.event_name,
              matchedGame: `${matchedGame.away_team} @ ${matchedGame.home_team}`,
              outcome,
              market: bet.market,
              selection: bet.selection,
              homeScore,
              awayScore
            });
            console.log('[Settle Bets] Settled bet:', bet.id, outcome, `(${awayScore}-${homeScore})`);
          } else {
            console.error('[Settle Bets] Error updating bet:', updateError);
          }
        }
      }

      console.log('[Settle Bets] Settlement complete:', {
        settled: settledCount,
        betsProcessed: pendingBets.length,
        gamesChecked: allCompletedGames.length
      });

      res.json({
        settled: settledCount,
        betsProcessed: pendingBets.length,
        gamesChecked: allCompletedGames.length,
        results: settlementResults
      });

    } catch (error) {
      console.error('[Settle Bets] Error:', error);
      res.status(500).json({ 
        error: error instanceof Error ? error.message : 'Failed to settle bets',
        details: String(error)
      });
    }
  });

  // Admin Routes - Protected by requireAdmin middleware
  const { requireAdmin } = await import('./middleware/admin');

  // Test endpoint to verify admin access
  app.get('/admin/health', requireAdmin, (req: any, res) => {
    res.json({ 
      ok: true, 
      who: req.adminEmail 
    });
  });

  const httpServer = createServer(app);

  return httpServer;
}
