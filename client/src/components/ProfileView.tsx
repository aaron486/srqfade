import { useAuth } from '@/contexts/AuthContext';
import { Card } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { LogOut } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useNavigate } from '@/hooks/useRouter';
import { useToast } from '@/hooks/use-toast';

export const ProfileView = () => {
  const { user, userProfile } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    toast({
      title: "Signed Out",
      description: "You've been successfully signed out",
    });
    navigate('/auth');
  };

  if (!userProfile) {
    return (
      <div className="h-full flex items-center justify-center">
        <div className="text-center">
          <p className="text-muted-foreground">Loading profile...</p>
        </div>
      </div>
    );
  }

  const displayName = userProfile.display_name || userProfile.username || 'User';
  const wins = userProfile.wins || 0;
  const losses = userProfile.losses || 0;
  const totalBets = userProfile.total_bets || 0;

  return (
    <div className="h-full overflow-y-auto p-4 pb-24">
      <div className="max-w-md mx-auto space-y-6">
        {/* Profile Header */}
        <Card className="glass-card p-6">
          <div className="flex flex-col items-center gap-4">
            <Avatar className="h-24 w-24 ring-2 ring-primary/20">
              <AvatarImage src={userProfile.avatar_url || undefined} />
              <AvatarFallback className="text-2xl bg-gradient-to-br from-accent to-primary text-white font-bold">
                {displayName.charAt(0).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            
            <div className="text-center">
              <h2 className="text-2xl font-bold" data-testid="text-username">
                {displayName}
              </h2>
              {userProfile.username && (
                <p className="text-sm text-muted-foreground">
                  @{userProfile.username}
                </p>
              )}
            </div>
          </div>
        </Card>

        {/* Bet Stats - v0.0 Barebones: Just bet count and W/L record */}
        <Card className="glass-card p-6">
          <h3 className="text-lg font-semibold mb-4">Stats</h3>
          
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold" data-testid="text-total-bets">
                {totalBets}
              </div>
              <div className="text-xs text-muted-foreground">Total Bets</div>
            </div>
            
            <div>
              <div className="text-2xl font-bold text-primary" data-testid="text-wins">
                {wins}
              </div>
              <div className="text-xs text-muted-foreground">Wins</div>
            </div>
            
            <div>
              <div className="text-2xl font-bold text-accent" data-testid="text-losses">
                {losses}
              </div>
              <div className="text-xs text-muted-foreground">Losses</div>
            </div>
          </div>
        </Card>

        {/* Sign Out */}
        <Button
          variant="outline"
          className="w-full"
          onClick={handleSignOut}
          data-testid="button-signout"
        >
          <LogOut className="h-4 w-4 mr-2" />
          Sign Out
        </Button>
      </div>
    </div>
  );
};
