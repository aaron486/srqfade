import { useAuth } from '@/contexts/AuthContext';
import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { LogOut, Edit, Camera, UserPlus, Search, Users, Instagram, Twitter, MessageCircle, TrendingUp, Bell, Check, X } from 'lucide-react';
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

interface FriendRequest {
  id: string;
  sender_id: string;
  receiver_id: string;
  status: string;
  created_at: string;
  sender_profile: {
    username: string;
    display_name: string;
    avatar_url?: string;
  };
}

export const ProfileView = () => {
  const { user, userProfile } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editUsername, setEditUsername] = useState('');
  const [editDisplayName, setEditDisplayName] = useState('');
  const [editBio, setEditBio] = useState('');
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
  const [friendRequests, setFriendRequests] = useState<FriendRequest[]>([]);
  const [loadingRequests, setLoadingRequests] = useState(false);

  useEffect(() => {
    loadSuggestedUsers();
    loadFriendRequests();
  }, [user]);

  useEffect(() => {
    if (userProfile && editDialogOpen) {
      setEditUsername(userProfile.username || '');
      setEditDisplayName(userProfile.display_name || '');
      setEditBio(userProfile.bio || '');
      setEditInstagram('');
      setEditTiktok('');
      setEditTwitter('');
      setEditDiscord('');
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

  const loadFriendRequests = async () => {
    if (!user) return;

    setLoadingRequests(true);
    try {
      const { data: requests, error: requestsError } = await supabase
        .from('friend_requests')
        .select('id, sender_id, receiver_id, status, created_at')
        .eq('receiver_id', user.id)
        .eq('status', 'pending')
        .order('created_at', { ascending: false });

      if (requestsError) throw requestsError;

      if (requests && requests.length > 0) {
        const senderIds = requests.map(r => r.sender_id);
        const { data: profiles, error: profilesError } = await supabase
          .from('profiles')
          .select('user_id, username, display_name, avatar_url')
          .in('user_id', senderIds);

        if (profilesError) throw profilesError;

        const requestsWithProfiles = requests.map(request => ({
          ...request,
          sender_profile: profiles?.find(p => p.user_id === request.sender_id) || {
            username: 'Unknown',
            display_name: 'Unknown User',
          }
        }));

        setFriendRequests(requestsWithProfiles as any);
      } else {
        setFriendRequests([]);
      }
    } catch (error) {
      console.error('Error fetching friend requests:', error);
    } finally {
      setLoadingRequests(false);
    }
  };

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

  const handleAcceptRequest = async (requestId: string) => {
    try {
      const { error } = await supabase
        .from('friend_requests')
        .update({ status: 'accepted' })
        .eq('id', requestId);

      if (error) throw error;

      toast({
        title: "Friend Request Accepted",
        description: "You are now friends!",
      });

      loadFriendRequests();
    } catch (error) {
      console.error('Error accepting friend request:', error);
      toast({
        title: "Error",
        description: "Failed to accept friend request",
        variant: "destructive",
      });
    }
  };

  const handleDeclineRequest = async (requestId: string) => {
    try {
      const { error } = await supabase
        .from('friend_requests')
        .update({ status: 'declined' })
        .eq('id', requestId);

      if (error) throw error;

      toast({
        title: "Friend Request Declined",
      });

      loadFriendRequests();
    } catch (error) {
      console.error('Error declining friend request:', error);
      toast({
        title: "Error",
        description: "Failed to decline friend request",
        variant: "destructive",
      });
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
          bio: editBio || null,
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

              {/* Bio */}
              {userProfile.bio && (
                <p className="text-sm text-foreground/80 text-center max-w-xs" data-testid="text-bio">
                  {userProfile.bio}
                </p>
              )}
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
                  
                  <div className="space-y-2">
                    <Label htmlFor="bio">Betting Bio</Label>
                    <Textarea
                      id="bio"
                      placeholder="Share your betting strategy, favorite sports, or what makes you a sharp bettor..."
                      value={editBio}
                      onChange={(e) => setEditBio(e.target.value)}
                      rows={3}
                      maxLength={200}
                      data-testid="input-edit-bio"
                    />
                    <p className="text-xs text-muted-foreground">
                      {editBio.length}/200 characters
                    </p>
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

        {/* Friend Requests Section */}
        {friendRequests.length > 0 && (
          <Card className="glass-card">
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Bell className="h-5 w-5" />
                Friend Requests
                <Badge variant="default" className="ml-auto">
                  {friendRequests.length}
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {friendRequests.map((request) => (
                <div
                  key={request.id}
                  className="flex items-center gap-3 p-3 rounded-lg bg-muted/30"
                  data-testid={`friend-request-${request.id}`}
                >
                  <Avatar className="h-10 w-10">
                    <AvatarImage src={request.sender_profile?.avatar_url} />
                    <AvatarFallback className="bg-gradient-to-br from-accent to-primary text-white text-sm">
                      {(request.sender_profile?.display_name || request.sender_profile?.username || 'U').charAt(0).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm">
                      {request.sender_profile?.display_name || request.sender_profile?.username}
                    </p>
                    {request.sender_profile?.username && (
                      <p className="text-xs text-muted-foreground">
                        @{request.sender_profile.username}
                      </p>
                    )}
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {new Date(request.created_at).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      size="sm"
                      variant="default"
                      onClick={() => handleAcceptRequest(request.id)}
                      data-testid={`button-accept-${request.id}`}
                    >
                      <Check className="h-4 w-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleDeclineRequest(request.id)}
                      data-testid={`button-decline-${request.id}`}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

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
