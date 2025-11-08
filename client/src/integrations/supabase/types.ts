export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          user_id: string
          username: string | null
          display_name: string | null
          avatar_url: string | null
          bio: string | null
          wins: number | null
          losses: number | null
          total_bets: number | null
          fade_score: number | null
          current_streak: number | null
          streak_type: string | null
          most_successful_sport: string | null
          instagram_url: string | null
          tiktok_url: string | null
          x_url: string | null
          discord_url: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          user_id: string
          username?: string | null
          display_name?: string | null
          avatar_url?: string | null
          bio?: string | null
          wins?: number | null
          losses?: number | null
          total_bets?: number | null
          fade_score?: number | null
          current_streak?: number | null
          streak_type?: string | null
          most_successful_sport?: string | null
          instagram_url?: string | null
          tiktok_url?: string | null
          x_url?: string | null
          discord_url?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          user_id?: string
          username?: string | null
          display_name?: string | null
          avatar_url?: string | null
          bio?: string | null
          wins?: number | null
          losses?: number | null
          total_bets?: number | null
          fade_score?: number | null
          current_streak?: number | null
          streak_type?: string | null
          most_successful_sport?: string | null
          instagram_url?: string | null
          tiktok_url?: string | null
          x_url?: string | null
          discord_url?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      bets: {
        Row: {
          id: string
          user_id: string
          sport: string
          event_name: string
          market: string
          selection: string
          odds: number
          stake_units: number
          status: string
          result: string | null
          notes: string | null
          placed_at: string
          settled_at: string | null
          created_at: string
          bet_type: string | null
        }
        Insert: {
          id?: string
          user_id: string
          sport: string
          event_name: string
          market: string
          selection: string
          odds: number
          stake_units: number
          status?: string
          result?: string | null
          notes?: string | null
          placed_at?: string
          settled_at?: string | null
          created_at?: string
          bet_type?: string | null
        }
        Update: {
          id?: string
          user_id?: string
          sport?: string
          event_name?: string
          market?: string
          selection?: string
          odds?: number
          stake_units?: number
          status?: string
          result?: string | null
          notes?: string | null
          placed_at?: string
          settled_at?: string | null
          created_at?: string
          bet_type?: string | null
        }
      }
      friend_requests: {
        Row: {
          id: string
          sender_id: string
          receiver_id: string
          status: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          sender_id: string
          receiver_id: string
          status?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          sender_id?: string
          receiver_id?: string
          status?: string
          created_at?: string
          updated_at?: string
        }
      }
      friendships: {
        Row: {
          id: string
          user_id: string
          friend_id: string
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          friend_id: string
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          friend_id?: string
          created_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
  }
}
