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

      
    </div>
  );
};
