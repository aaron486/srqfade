import { User, Newspaper, Receipt } from 'lucide-react';

interface BottomNavProps {
  activeView: string;
  onViewChange: (view: string) => void;
}

export const BottomNav = ({ activeView, onViewChange }: BottomNavProps) => {
  // v0.0: Simple 3-tab navigation - Feed, Bets, Profile
  const navItems = [
    { id: 'feed', icon: Newspaper, label: 'Feed' },
    { id: 'bets', icon: Receipt, label: 'Bets' },
    { id: 'profile', icon: User, label: 'Profile' },
  ];

  return (
    <div className="flex-shrink-0 h-20 bg-black/95 backdrop-blur-lg border-t border-border/50 safe-area-inset-bottom relative">
      {/* Subtle gradient line on top */}
      <div className="absolute top-0 left-0 right-0 h-px bg-gradient-to-r from-transparent via-primary/50 to-transparent"></div>
      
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
                  ? 'text-primary scale-105' 
                  : 'text-muted-foreground active:scale-95 hover:text-foreground'
              }`}
            >
              <Icon className={`h-6 w-6 transition-all ${isActive ? 'scale-110 drop-shadow-[0_0_8px_rgba(var(--primary),0.5)]' : ''}`} />
              <span className={`text-xs font-medium ${isActive ? 'opacity-100' : 'opacity-70'}`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
