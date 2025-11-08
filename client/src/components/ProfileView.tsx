import { useAuth } from '@/contexts/AuthContext';
import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { LogOut, Edit, Camera, UserPlus, Search, Users, Instagram, Twitter, MessageCircle, TrendingUp } from 'lucide-react';
import { SiTiktok } from 'react-icons/si';
import { supabase } from '@/integrations/supabase/client';
import { useNavigate } from '@/hooks/useRouter';
import { useToast } from '@/hooks/use-toast';

interface SuggestedUser {
  user_id: string;
  username: string | null;
  display_name: string | null;
  avatar_url: string | null;
  fade_score: number;
  total_bets: number;
}

export const ProfileView = () => {
  const { user, userProfile } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editUsername, setEditUsername] = useState('');
  const [editDisplayName, setEditDisplayName] = useState('');
  const [editInstagram, setEditInstagram] = useState('');
  const [editTiktok, setEditTiktok] = useState('');
  const [editTwitter, setEditTwitter] = useState('');
  const [editDiscord, setEditDiscord] = useState('');
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SuggestedUser[]>([]);
  const [suggestedUsers, setSuggestedUsers] = useState<SuggestedUser[]>([]);
  const [loadingSuggestions, setLoadingSuggestions] = useState(false);
  const [sendingRequests, setSendingRequests] = useState<Set<string>>(new Set());

  useEffect(() => {
    loadSuggestedUsers();
  }, [user]);

  useEffect(() => {
    if (userProfile && editDialogOpen) {
      setEditUsername(userProfile.username || '');
      setEditDisplayName(userProfile.display_name || '');
      setEditInstagram(userProfile.instagram_url || '');
      setEditTiktok(userProfile.tiktok_url || '');
      setEditTwitter(userProfile.x_url || '');
      setEditDiscord(userProfile.discord_url || '');
    }
  }, [userProfile, editDialogOpen]);

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      if (searchQuery.trim()) {
        handleSearch();
      } else {
        setSearchResults([]);
      }
    }, 300);

    return () => clearTimeout(delayDebounceFn);
  }, [searchQuery]);

  const loadSuggestedUsers = async () => {
    if (!user) return;
    
    setLoadingSuggestions(true);
    try {
      // Get users with most bets and good FADE scores (excluding self and existing friends)
      const { data, error } = await supabase
        .from('profiles')
        .select('user_id, username, display_name, avatar_url, fade_score, total_bets')
        .neq('user_id', user.id)
        .gte('fade_score', 5.5)
        .gte('total_bets', 1)
        .order('total_bets', { ascending: false })
        .limit(10);

      if (error) throw error;
      setSuggestedUsers(data || []);
    } catch (error) {
      console.error('Error loading suggested users:', error);
    } finally {
      setLoadingSuggestions(false);
    }
  };

  const handleSearch = async () => {
    if (!user || !searchQuery.trim()) return;
    
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('user_id, username, display_name, avatar_url, fade_score, total_bets')
        .neq('user_id', user.id)
        .or(`username.ilike.%${searchQuery}%,display_name.ilike.%${searchQuery}%`)
        .limit(10);

      if (error) throw error;
      setSearchResults(data || []);
    } catch (error) {
      console.error('Error searching users:', error);
    }
  };

  const handleSendFriendRequest = async (targetUserId: string) => {
    if (!user) return;
    
    setSendingRequests(prev => new Set(prev).add(targetUserId));
    try {
      // Check if already friends or request exists
      const { data: existing } = await supabase
        .from('friend_requests')
        .select('*')
        .or(`and(sender_id.eq.${user.id},receiver_id.eq.${targetUserId}),and(sender_id.eq.${targetUserId},receiver_id.eq.${user.id})`)
        .single();
      
      if (existing) {
        toast({
          title: "Request Already Exists",
          description: "A friend request already exists with this user",
          variant: "destructive",
        });
        return;
      }
      
      // Send friend request
      const { error: requestError } = await supabase
        .from('friend_requests')
        .insert({
          sender_id: user.id,
          receiver_id: targetUserId,
          status: 'pending'
        });
      
      if (requestError) throw requestError;
      
      toast({
        title: "Friend Request Sent",
        description: "Friend request sent successfully",
      });
    } catch (error: any) {
      console.error('Error sending friend request:', error);
      toast({
        title: "Request Failed",
        description: error.message || "Failed to send friend request",
        variant: "destructive",
      });
    } finally {
      setSendingRequests(prev => {
        const newSet = new Set(prev);
        newSet.delete(targetUserId);
        return newSet;
      });
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    toast({
      title: "Signed Out",
      description: "You've been successfully signed out",
    });
    navigate('/auth');
  };

  const handleAvatarUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    if (!user || !event.target.files || event.target.files.length === 0) return;

    const file = event.target.files[0];
    
    if (!file.type.startsWith('image/')) {
      toast({
        title: "Invalid file type",
        description: "Please upload an image file",
        variant: "destructive",
      });
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: "File too large",
        description: "Please upload an image smaller than 5MB",
        variant: "destructive",
      });
      return;
    }

    setUploadingAvatar(true);

    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}-${Math.random()}.${fileExt}`;
      const filePath = `${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, file, { upsert: true });

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('avatars')
        .getPublicUrl(filePath);

      const { error: updateError } = await supabase
        .from('profiles')
        .update({ avatar_url: publicUrl })
        .eq('user_id', user.id);

      if (updateError) throw updateError;

      toast({
        title: "Avatar Updated",
        description: "Your profile picture has been successfully updated",
      });
      
      window.location.reload();
    } catch (error: any) {
      console.error('Error uploading avatar:', error);
      toast({
        title: "Upload Failed",
        description: error.message || "Failed to upload avatar",
        variant: "destructive",
      });
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleSaveProfile = async () => {
    if (!user) return;

    // Validation
    if (editUsername && editUsername.length < 3) {
      toast({
        title: "Invalid Username",
        description: "Username must be at least 3 characters long",
        variant: "destructive",
      });
      return;
    }

    setSavingProfile(true);

    try {
      const { error } = await supabase
        .from('profiles')
        .update({
          username: editUsername || null,
          display_name: editDisplayName || null,
          instagram_url: editInstagram || null,
          tiktok_url: editTiktok || null,
          x_url: editTwitter || null,
          discord_url: editDiscord || null,
        })
        .eq('user_id', user.id);

      if (error) {
        // Handle duplicate username error specifically
        if (error.code === '23505' && error.message.includes('profiles_username_key')) {
          throw new Error(`Username "${editUsername}" is already taken. Please choose a different username.`);
        }
        throw error;
      }

      toast({
        title: "Profile Updated",
        description: "Your profile has been successfully updated",
      });
      
      setEditDialogOpen(false);
      window.location.reload();
    } catch (error: any) {
      console.error('Error saving profile:', error);
      toast({
        title: "Save Failed",
        description: error.message || "Failed to save profile",
        variant: "destructive",
      });
    } finally {
      setSavingProfile(false);
    }
  };

  const getFadeScoreTier = (score: number) => {
    if (score >= 7.5) return { label: "Elite", color: "text-primary" };
    if (score >= 6.5) return { label: "Sharp", color: "text-green-400" };
    if (score >= 5.5) return { label: "Solid", color: "text-blue-400" };
    if (score >= 4.5) return { label: "Average", color: "text-muted-foreground" };
    if (score >= 3.5) return { label: "Below Avg", color: "text-orange-400" };
    return { label: "Fade", color: "text-accent" };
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
  const fadeScore = userProfile.fade_score || 5.0;
  const tier = getFadeScoreTier(fadeScore);
  const wins = userProfile.wins || 0;
  const losses = userProfile.losses || 0;
  const totalBets = userProfile.total_bets || 0;
  const winRate = totalBets > 0 ? ((wins / totalBets) * 100).toFixed(1) : '0.0';

  return (
    <div className="h-full overflow-y-auto p-4 pb-24">
      <div className="max-w-md mx-auto space-y-6">
        {/* Profile Card - Like Shareable Bet Card */}
        <Card className="glass-card overflow-hidden">
          <div className="relative bg-gradient-to-br from-accent/20 to-primary/20 p-6 pb-16">
            <div className="flex flex-col items-center gap-4">
              <div className="relative">
                <Avatar className="h-24 w-24 ring-4 ring-background">
                  <AvatarImage src={userProfile.avatar_url || undefined} />
                  <AvatarFallback className="text-2xl bg-gradient-to-br from-accent to-primary text-white font-bold">
                    {displayName.charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <label htmlFor="avatar-upload" className="absolute bottom-0 right-0 cursor-pointer">
                  <div className="h-8 w-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center shadow-lg hover:bg-primary/90 transition">
                    <Camera className="h-4 w-4" />
                  </div>
                  <input
                    id="avatar-upload"
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarUpload}
                    disabled={uploadingAvatar}
                    className="hidden"
                  />
                </label>
              </div>
              
              <div className="text-center w-full">
                <h2 className="text-2xl font-bold text-foreground" data-testid="text-username">
                  {displayName}
                </h2>
                {userProfile.username && (
                  <p className="text-sm text-foreground/70">
                    @{userProfile.username}
                  </p>
                )}
              </div>

              {/* FADE Score Badge */}
              <div className="flex items-center gap-2">
                <Badge variant="default" className="text-lg px-4 py-1.5">
                  <TrendingUp className="h-4 w-4 mr-1" />
                  {fadeScore.toFixed(1)} FADE
                </Badge>
                <span className={`text-sm font-semibold ${tier.color}`}>
                  {tier.label}
                </span>
              </div>
            </div>
          </div>

          {/* Stats Grid */}
          <div className="grid grid-cols-3 gap-4 p-6 -mt-10 relative z-10">
            <Card className="glass-card p-3">
              <div className="text-center">
                <p className="text-2xl font-bold text-primary">{wins}</p>
                <p className="text-xs text-muted-foreground">Wins</p>
              </div>
            </Card>
            <Card className="glass-card p-3">
              <div className="text-center">
                <p className="text-2xl font-bold text-accent">{losses}</p>
                <p className="text-xs text-muted-foreground">Losses</p>
              </div>
            </Card>
            <Card className="glass-card p-3">
              <div className="text-center">
                <p className="text-2xl font-bold text-foreground">{winRate}%</p>
                <p className="text-xs text-muted-foreground">Win Rate</p>
              </div>
            </Card>
          </div>

          {/* Social Links */}
          {(userProfile.instagram_url || userProfile.tiktok_url || userProfile.x_url || userProfile.discord_url) && (
            <div className="px-6 pb-6">
              <div className="flex flex-wrap justify-center gap-2">
                {userProfile.instagram_url && (
                  <a 
                    href={`https://instagram.com/${userProfile.instagram_url}`} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 text-white text-sm hover:opacity-90 transition"
                  >
                    <Instagram className="h-3.5 w-3.5" />
                    @{userProfile.instagram_url}
                  </a>
                )}
                {userProfile.tiktok_url && (
                  <a 
                    href={`https://tiktok.com/@${userProfile.tiktok_url}`} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black text-white text-sm hover:opacity-90 transition"
                  >
                    <SiTiktok className="h-3.5 w-3.5" />
                    @{userProfile.tiktok_url}
                  </a>
                )}
                {userProfile.x_url && (
                  <a 
                    href={`https://x.com/${userProfile.x_url}`} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-black text-white text-sm hover:opacity-90 transition"
                  >
                    <Twitter className="h-3.5 w-3.5" />
                    @{userProfile.x_url}
                  </a>
                )}
                {userProfile.discord_url && (
                  <a 
                    href={`https://discord.com/users/${userProfile.discord_url}`} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-indigo-500 text-white text-sm hover:opacity-90 transition"
                  >
                    <MessageCircle className="h-3.5 w-3.5" />
                    Discord
                  </a>
                )}
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="px-6 pb-6 space-y-2">
            <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" size="sm" className="w-full" data-testid="button-edit-profile">
                  <Edit className="h-4 w-4 mr-2" />
                  Edit Profile
                </Button>
              </DialogTrigger>
              <DialogContent className="max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Edit Profile</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="username">Username</Label>
                    <Input
                      id="username"
                      placeholder="Enter username (min 3 characters)"
                      value={editUsername}
                      onChange={(e) => setEditUsername(e.target.value)}
                      data-testid="input-edit-username"
                    />
                    <p className="text-xs text-muted-foreground">
                      This will be shown as @{editUsername || 'username'}. Must be unique.
                    </p>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="display-name">Display Name</Label>
                    <Input
                      id="display-name"
                      placeholder="Enter display name"
                      value={editDisplayName}
                      onChange={(e) => setEditDisplayName(e.target.value)}
                      data-testid="input-edit-display-name"
                    />
                  </div>
                  
                  <div className="space-y-3 pt-2">
                    <Label className="text-base">Social Media</Label>
                    <div className="space-y-2">
                      <Label htmlFor="instagram" className="text-sm text-muted-foreground">Instagram</Label>
                      <div className="flex items-center gap-2">
                        <span className="text-muted-foreground">@</span>
                        <Input
                          id="instagram"
                          placeholder="username"
                          value={editInstagram}
                          onChange={(e) => setEditInstagram(e.target.value)}
                          data-testid="input-edit-instagram"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="tiktok" className="text-sm text-muted-foreground">TikTok</Label>
                      <div className="flex items-center gap-2">
                        <span className="text-muted-foreground">@</span>
                        <Input
                          id="tiktok"
                          placeholder="username"
                          value={editTiktok}
                          onChange={(e) => setEditTiktok(e.target.value)}
                          data-testid="input-edit-tiktok"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="twitter" className="text-sm text-muted-foreground">X (Twitter)</Label>
                      <div className="flex items-center gap-2">
                        <span className="text-muted-foreground">@</span>
                        <Input
                          id="twitter"
                          placeholder="username"
                          value={editTwitter}
                          onChange={(e) => setEditTwitter(e.target.value)}
                          data-testid="input-edit-twitter"
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="discord" className="text-sm text-muted-foreground">Discord</Label>
                      <Input
                        id="discord"
                        placeholder="username#0000"
                        value={editDiscord}
                        onChange={(e) => setEditDiscord(e.target.value)}
                        data-testid="input-edit-discord"
                      />
                    </div>
                  </div>
                  
                  <Button
                    onClick={handleSaveProfile}
                    disabled={savingProfile}
                    className="w-full"
                    data-testid="button-save-profile"
                  >
                    {savingProfile ? 'Saving...' : 'Save Changes'}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </Card>

        {/* Find Friends Section */}
        <Card className="glass-card">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Users className="h-5 w-5" />
              Find Friends
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by username or name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
                data-testid="input-search-users"
              />
            </div>

            {/* Search Results */}
            {searchResults.length > 0 && (
              <div className="space-y-2">
                <p className="text-sm font-medium text-muted-foreground">Search Results</p>
                {searchResults.map((suggestedUser) => (
                  <div key={suggestedUser.user_id} className="flex items-center justify-between p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-10 w-10">
                        <AvatarImage src={suggestedUser.avatar_url || undefined} />
                        <AvatarFallback className="bg-gradient-to-br from-accent to-primary text-white text-sm">
                          {(suggestedUser.display_name || suggestedUser.username || 'U').charAt(0).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium text-sm">{suggestedUser.display_name || suggestedUser.username || 'User'}</p>
                        {suggestedUser.username && (
                          <p className="text-xs text-muted-foreground">@{suggestedUser.username}</p>
                        )}
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="secondary" className="text-xs px-2 py-0">
                            {suggestedUser.fade_score.toFixed(1)} FADE
                          </Badge>
                          <span className="text-xs text-muted-foreground">{suggestedUser.total_bets} picks</span>
                        </div>
                      </div>
                    </div>
                    <Button
                      size="sm"
                      variant="default"
                      onClick={() => handleSendFriendRequest(suggestedUser.user_id)}
                      disabled={sendingRequests.has(suggestedUser.user_id)}
                      data-testid={`button-add-friend-${suggestedUser.username}`}
                    >
                      <UserPlus className="h-3.5 w-3.5 mr-1" />
                      {sendingRequests.has(suggestedUser.user_id) ? 'Sending...' : 'Add'}
                    </Button>
                  </div>
                ))}
              </div>
            )}

            {/* Suggested Users */}
            {!searchQuery && suggestedUsers.length > 0 && (
              <div className="space-y-2">
                <p className="text-sm font-medium text-muted-foreground">Suggested for You</p>
                {suggestedUsers.slice(0, 5).map((suggestedUser) => (
                  <div key={suggestedUser.user_id} className="flex items-center justify-between p-3 rounded-lg bg-muted/30 hover:bg-muted/50 transition">
                    <div className="flex items-center gap-3">
                      <Avatar className="h-10 w-10">
                        <AvatarImage src={suggestedUser.avatar_url || undefined} />
                        <AvatarFallback className="bg-gradient-to-br from-accent to-primary text-white text-sm">
                          {(suggestedUser.display_name || suggestedUser.username || 'U').charAt(0).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium text-sm">{suggestedUser.display_name || suggestedUser.username || 'User'}</p>
                        {suggestedUser.username && (
                          <p className="text-xs text-muted-foreground">@{suggestedUser.username}</p>
                        )}
                        <div className="flex items-center gap-2 mt-1">
                          <Badge variant="secondary" className="text-xs px-2 py-0">
                            {suggestedUser.fade_score.toFixed(1)} FADE
                          </Badge>
                          <span className="text-xs text-muted-foreground">{suggestedUser.total_bets} picks</span>
                        </div>
                      </div>
                    </div>
                    <Button
                      size="sm"
                      variant="default"
                      onClick={() => handleSendFriendRequest(suggestedUser.user_id)}
                      disabled={sendingRequests.has(suggestedUser.user_id)}
                      data-testid={`button-add-friend-${suggestedUser.username}`}
                    >
                      <UserPlus className="h-3.5 w-3.5 mr-1" />
                      {sendingRequests.has(suggestedUser.user_id) ? 'Sending...' : 'Add'}
                    </Button>
                  </div>
                ))}
              </div>
            )}

            {!searchQuery && suggestedUsers.length === 0 && !loadingSuggestions && (
              <p className="text-sm text-muted-foreground text-center py-4">
                No suggested users at the moment
              </p>
            )}
          </CardContent>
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
