import { useState, useEffect } from 'react';
import { useNavigate } from '@/hooks/useRouter';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { CheckCircle2, XCircle, Copy, ExternalLink, AlertCircle } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import fadeLogo from "@assets/Fade Black_1761882235365.png";

interface DatabaseCheck {
  name: string;
  status: 'checking' | 'success' | 'error';
  message: string;
}

const Setup = () => {
  const [checks, setChecks] = useState<DatabaseCheck[]>([
    { name: 'Supabase Connection', status: 'checking', message: 'Checking connection...' },
    { name: 'Profiles Table', status: 'checking', message: 'Checking table...' },
    { name: 'Database Trigger', status: 'checking', message: 'Checking trigger...' },
  ]);
  const [setupComplete, setSetupComplete] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const SQL_SETUP = `-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE NOT NULL,
  username TEXT UNIQUE,
  display_name TEXT,
  avatar_url TEXT,
  bettor_level TEXT,
  favorite_team TEXT,
  favorite_teams TEXT[],
  state TEXT,
  preferred_sportsbook TEXT,
  instagram_url TEXT,
  tiktok_url TEXT,
  x_url TEXT,
  discord_url TEXT,
  wins INTEGER DEFAULT 0,
  losses INTEGER DEFAULT 0,
  total_bets INTEGER DEFAULT 0,
  current_streak INTEGER DEFAULT 0,
  streak_type TEXT,
  fade_score REAL DEFAULT 5.0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security on profiles
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for profiles
CREATE POLICY "Public profiles are viewable by everyone" 
  ON profiles FOR SELECT 
  USING (true);

CREATE POLICY "Users can insert their own profile" 
  ON profiles FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own profile" 
  ON profiles FOR UPDATE 
  USING (auth.uid() = user_id);

-- Create bets table
CREATE TABLE IF NOT EXISTS bets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  sport TEXT NOT NULL,
  event_name TEXT NOT NULL,
  market TEXT NOT NULL,
  selection TEXT NOT NULL,
  odds REAL NOT NULL,
  stake_units REAL DEFAULT 100,
  status TEXT DEFAULT 'pending',
  placed_at TIMESTAMPTZ DEFAULT NOW(),
  resolved_at TIMESTAMPTZ,
  notes TEXT,
  image_url TEXT,
  card_image_url TEXT,
  action_type TEXT,
  pick_id UUID,
  channel_id UUID,
  team_id UUID,
  units REAL,
  wager_amount REAL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security on bets
ALTER TABLE bets ENABLE ROW LEVEL SECURITY;

-- Create RLS policies for bets
CREATE POLICY "Public bets are viewable by everyone" 
  ON bets FOR SELECT 
  USING (true);

CREATE POLICY "Users can insert their own bets" 
  ON bets FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own bets" 
  ON bets FOR UPDATE 
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own bets" 
  ON bets FOR DELETE 
  USING (auth.uid() = user_id);

-- Function to automatically create profile on user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (user_id, username, display_name, avatar_url, bettor_level, favorite_team, state, preferred_sportsbook, instagram_url, tiktok_url, x_url, discord_url)
  VALUES (
    NEW.id,
    NEW.raw_user_meta_data->>'username',
    NEW.raw_user_meta_data->>'display_name',
    NEW.raw_user_meta_data->>'avatar_url',
    NEW.raw_user_meta_data->>'bettor_level',
    NEW.raw_user_meta_data->>'favorite_team',
    NEW.raw_user_meta_data->>'state',
    NEW.raw_user_meta_data->>'preferred_sportsbook',
    NEW.raw_user_meta_data->>'instagram_url',
    NEW.raw_user_meta_data->>'tiktok_url',
    NEW.raw_user_meta_data->>'x_url',
    NEW.raw_user_meta_data->>'discord_url'
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to call function on user signup
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger to update updated_at on profile updates
DROP TRIGGER IF EXISTS on_profile_updated ON profiles;
CREATE TRIGGER on_profile_updated
  BEFORE UPDATE ON profiles
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Trigger to update updated_at on bet updates
DROP TRIGGER IF EXISTS on_bet_updated ON bets;
CREATE TRIGGER on_bet_updated
  BEFORE UPDATE ON bets
  FOR EACH ROW EXECUTE FUNCTION public.handle_updated_at();

-- Helper function to check if trigger exists (for health checks)
CREATE OR REPLACE FUNCTION public.check_trigger_exists(trigger_name text)
RETURNS boolean AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1
    FROM pg_trigger
    WHERE tgname = trigger_name
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Add fade_score column to profiles if it doesn't exist (migration)
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS fade_score REAL DEFAULT 5.0;`;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(SQL_SETUP);
    toast({
      title: "Copied!",
      description: "SQL setup script copied to clipboard",
    });
  };

  const runDatabaseChecks = async () => {
    const newChecks = [...checks];
    let allChecksPassed = false;

    // Check 1: Supabase Connection & Profiles Table
    try {
      const { error: connectionError } = await supabase.from('profiles').select('id').limit(1);
      
      if (connectionError) {
        if (connectionError.message.includes('relation') || connectionError.message.includes('does not exist')) {
          newChecks[0] = { name: 'Supabase Connection', status: 'success', message: 'Connected to Supabase' };
          newChecks[1] = { name: 'Profiles Table', status: 'error', message: 'Table does not exist - run SQL script' };
          newChecks[2] = { name: 'Database Trigger', status: 'error', message: 'Cannot verify (table missing)' };
        } else {
          newChecks[0] = { name: 'Supabase Connection', status: 'error', message: connectionError.message };
          newChecks[1] = { name: 'Profiles Table', status: 'error', message: 'Cannot check (connection failed)' };
          newChecks[2] = { name: 'Database Trigger', status: 'error', message: 'Cannot check (connection failed)' };
        }
        setChecks(newChecks);
        setSetupComplete(false);
        return;
      }

      // Connection successful and table exists
      newChecks[0] = { name: 'Supabase Connection', status: 'success', message: 'Connected successfully' };
      newChecks[1] = { name: 'Profiles Table', status: 'success', message: 'Table exists' };

      // Check 2: Verify database trigger using RPC function
      try {
        const { data: triggerExists, error: triggerError } = await supabase.rpc(
          'check_trigger_exists' as any,
          { trigger_name: 'on_auth_user_created' }
        );

        if (triggerError) {
          // RPC function doesn't exist - SQL script not fully run
          newChecks[2] = { name: 'Database Trigger', status: 'error', message: 'Setup incomplete - run SQL script fully' };
          allChecksPassed = false;
        } else if (triggerExists === true) {
          newChecks[2] = { name: 'Database Trigger', status: 'success', message: 'Trigger configured correctly' };
          allChecksPassed = true;
        } else {
          newChecks[2] = { name: 'Database Trigger', status: 'error', message: 'Trigger not found - run SQL script' };
          allChecksPassed = false;
        }
      } catch (triggerErr: any) {
        newChecks[2] = { name: 'Database Trigger', status: 'error', message: 'Cannot verify - run SQL script' };
        allChecksPassed = false;
      }
    } catch (err: any) {
      newChecks[0] = { name: 'Supabase Connection', status: 'error', message: err.message || 'Connection failed' };
      newChecks[1] = { name: 'Profiles Table', status: 'error', message: 'Cannot check' };
      newChecks[2] = { name: 'Database Trigger', status: 'error', message: 'Cannot check' };
      allChecksPassed = false;
    }

    setChecks(newChecks);
    setSetupComplete(allChecksPassed);
  };

  useEffect(() => {
    runDatabaseChecks();
  }, []);

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4 relative overflow-hidden">
      {/* Animated background orbs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 -left-20 w-96 h-96 bg-accent/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-20 -right-20 w-96 h-96 bg-primary/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
      </div>

      <div className="w-full max-w-4xl relative z-10">
        {/* Logo */}
        <div className="text-center mb-8">
          <img src={fadeLogo} alt="FADE" className="h-16 mx-auto mb-4" />
          <h1 className="text-4xl font-bold fade-gradient bg-clip-text text-transparent">
            Database Setup
          </h1>
          <p className="text-muted-foreground mt-2">
            Configure your Supabase database to get started
          </p>
        </div>

        {/* Status Checks */}
        <Card className="glass-card mb-6">
          <CardHeader>
            <CardTitle>Database Health Check</CardTitle>
            <CardDescription>Verifying your Supabase configuration</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {checks.map((check, index) => (
              <div key={index} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                <div className="flex items-center gap-3">
                  {check.status === 'checking' && (
                    <div className="h-5 w-5 rounded-full border-2 border-primary border-t-transparent animate-spin" />
                  )}
                  {check.status === 'success' && (
                    <CheckCircle2 className="h-5 w-5 text-primary" />
                  )}
                  {check.status === 'error' && (
                    <XCircle className="h-5 w-5 text-destructive" />
                  )}
                  <div>
                    <p className="font-medium">{check.name}</p>
                    <p className="text-sm text-muted-foreground">{check.message}</p>
                  </div>
                </div>
              </div>
            ))}

            <div className="flex gap-2 pt-2">
              <Button 
                onClick={runDatabaseChecks} 
                variant="outline" 
                size="sm"
                data-testid="button-recheck"
              >
                Recheck Status
              </Button>
              {setupComplete && (
                <Button 
                  onClick={() => navigate('/auth')}
                  className="bg-primary hover:bg-primary/90"
                  data-testid="button-continue"
                >
                  Continue to App
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Setup Instructions */}
        {!setupComplete && (
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertCircle className="h-5 w-5 text-accent" />
                Setup Required
              </CardTitle>
              <CardDescription>
                Follow these steps to configure your Supabase database
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Alert>
                <AlertDescription className="space-y-4">
                  <div className="space-y-2">
                    <p className="font-semibold">Step 1: Open Supabase SQL Editor</p>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => window.open('https://supabase.com/dashboard/project/_/sql/new', '_blank')}
                      className="gap-2"
                      data-testid="button-open-supabase"
                    >
                      <ExternalLink className="h-4 w-4" />
                      Open Supabase SQL Editor
                    </Button>
                  </div>

                  <div className="space-y-2">
                    <p className="font-semibold">Step 2: Copy the SQL Setup Script</p>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={copyToClipboard}
                      className="gap-2"
                      data-testid="button-copy-sql"
                    >
                      <Copy className="h-4 w-4" />
                      Copy SQL Script
                    </Button>
                  </div>

                  <div className="space-y-2">
                    <p className="font-semibold">Step 3: Paste and Run</p>
                    <p className="text-sm text-muted-foreground">
                      Paste the SQL script into the Supabase SQL Editor and click "Run" to create the required tables and triggers.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <p className="font-semibold">Step 4: Verify</p>
                    <p className="text-sm text-muted-foreground">
                      Click "Recheck Status" above to verify the setup is complete.
                    </p>
                  </div>
                </AlertDescription>
              </Alert>

              {/* SQL Preview */}
              <div className="space-y-2">
                <p className="text-sm font-medium">SQL Script Preview:</p>
                <div className="bg-muted/50 rounded-lg p-4 max-h-60 overflow-y-auto">
                  <pre className="text-xs text-muted-foreground font-mono whitespace-pre-wrap">
                    {SQL_SETUP}
                  </pre>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Success Message */}
        {setupComplete && (
          <Alert className="border-primary/50 bg-primary/10">
            <CheckCircle2 className="h-4 w-4 text-primary" />
            <AlertDescription>
              Your database is configured correctly! You can now create an account and start using FADE.
            </AlertDescription>
          </Alert>
        )}
      </div>
    </div>
  );
};

export default Setup;
