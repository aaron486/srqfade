import { User, Receipt, BarChart3, Home } from 'lucide-react';

interface BottomNavProps {
  activeView: string;
  onViewChange: (view: string) => void;
}

export const BottomNav = ({ activeView, onViewChange }: BottomNavProps) => {
  const navItems = [
    { id: 'feed', icon: Home, label: 'Feed' },
    { id: 'bets', icon: Receipt, label: 'Bets' },
    { id: 'analytics', icon: BarChart3, label: 'Analytics' },
    { id: 'profile', icon: User, label: 'Profile' },
  ];

  return (
    <div className="flex-shrink-0 h-20 bg-black/95 backdrop-blur-lg border-t border-white/20 safe-area-inset-bottom relative">
      {/* Fire-to-ice gradient line on top */}
      <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-red-500/50 via-purple-500/50 to-blue-500/50"></div>
      
      <div className="h-full flex items-center justify-around px-2">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          
          return (
            <button
              key={item.id}
              onClick={() => onViewChange(item.id)}
              data-testid={`nav-${item.id}`}
              className={`flex flex-col items-center justify-center gap-1 px-3 py-2 rounded-xl transition-all min-h-[3rem] min-w-[3.5rem] ${
                isActive 
                  ? 'bg-gradient-to-br from-red-500/20 via-purple-500/20 to-blue-500/20 scale-105 glow-fade' 
                  : 'text-muted-foreground active:scale-95 hover:text-foreground hover:bg-white/5'
              }`}
            >
              <Icon className={`h-6 w-6 transition-all ${
                isActive 
                  ? 'scale-110 drop-shadow-[0_0_12px_rgba(96,165,250,0.6)]' 
                  : ''
              }`} />
              <span className={`text-xs font-medium ${
                isActive 
                  ? 'opacity-100 fade-text-gradient' 
                  : 'opacity-70'
              }`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
