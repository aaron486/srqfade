import { useAuth } from '@/contexts/AuthContext';
import { PicksFeed } from '@/components/PicksFeed';
import { TrendingFriends } from '@/components/TrendingFriends';
import { FriendsPicks } from '@/components/FriendsPicks';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { TrendingUp, Users } from 'lucide-react';

export const FeedContent = () => {
  const { user } = useAuth();

  return (
    <div className="h-full flex flex-col">
      {/* Header - Fixed at top */}
      <div className="flex-shrink-0 bg-background/95 backdrop-blur-sm border-b border-border px-4 py-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold">Feed</h2>
        </div>
      </div>

      {/* Scrollable Content */}
      <div className="flex-1 overflow-y-auto">
        <div className="space-y-4 p-4 max-w-2xl mx-auto">
          {/* Friends Picks */}
          <div>
            <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
              <Users className="w-5 h-5 text-primary" />
              Friends' Picks
            </h3>
            <FriendsPicks />
          </div>

          

          {/* Friends & Celebrity Picks */}
          <div>
            <h3 className="text-lg font-semibold mb-3">Friends & Celebrity Picks</h3>
            <PicksFeed />
          </div>
        </div>
      </div>
    </div>
  );
};
