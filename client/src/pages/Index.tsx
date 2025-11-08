import React from 'react';
import { Navigate, useNavigate } from '@/hooks/useRouter';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import fadeLogo from "@assets/Fade Black_1761882235365.png";

const Index = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  // If user is authenticated, redirect to dashboard
  if (loading) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-center">
          <img 
            src={fadeLogo} 
            alt="FADE" 
            className="h-16 mx-auto mb-6 animate-pulse"
            data-testid="img-logo-loading"
          />
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
          <p className="text-white">Loading...</p>
        </div>
      </div>
    );
  }

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  // Show landing page for unauthenticated users
  return (
    <div className="min-h-screen bg-black overflow-hidden">
      {/* Animated background gradient orbs */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 -left-20 w-96 h-96 bg-accent/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute bottom-20 -right-20 w-96 h-96 bg-primary/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-primary/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }}></div>
      </div>

      <div className="relative z-10">
        {/* Hero Section */}
        <section className="min-h-screen flex items-center justify-center p-4 md:p-8">
          <div className="text-center space-y-12 max-w-5xl mx-auto animate-fade-in">
            {/* Logo */}
            <div className="space-y-6 animate-scale-in">
              <img 
                src={fadeLogo} 
                alt="FADE" 
                className="h-24 md:h-32 lg:h-40 mx-auto drop-shadow-2xl animate-pulse"
                data-testid="img-logo-landing"
              />
              <h1 className="text-4xl md:text-6xl lg:text-7xl font-logo text-foreground tracking-wide">
                The Social Betting Network
              </h1>
              <p className="text-lg md:text-2xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
                Share picks. Follow winners. Fade losers. Build your reputation as a sports betting expert.
              </p>
            </div>

            {/* CTA Button */}
            <div className="pt-4">
              <Button 
                onClick={() => navigate('/auth')}
                size="lg"
                className="text-xl md:text-2xl px-12 md:px-16 py-8 md:py-10 h-auto font-logo tracking-wider fade-gradient hover:opacity-90 transition-all duration-300 hover:scale-110 fade-glow shadow-2xl"
                data-testid="button-get-started"
              >
                GET STARTED
              </Button>
            </div>
          </div>
        </section>

        {/* How It Works Section */}
        <section className="py-20 px-4 md:px-8">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-3xl md:text-5xl font-logo text-center mb-16 text-foreground">
              How FADE Works
            </h2>
            
            <div className="grid md:grid-cols-3 gap-8 md:gap-12">
              {/* Share Picks */}
              <div className="text-center space-y-4">
                <div className="w-20 h-20 mx-auto rounded-full bg-primary/20 border border-primary/40 flex items-center justify-center mb-6">
                  <span className="text-4xl">📊</span>
                </div>
                <h3 className="text-2xl font-logo text-primary">Share Your Picks</h3>
                <p className="text-muted-foreground leading-relaxed">
                  Post your betting picks and predictions. Track your performance and build a transparent betting record.
                </p>
              </div>

              {/* Follow or Fade */}
              <div className="text-center space-y-4">
                <div className="w-20 h-20 mx-auto rounded-full bg-accent/20 border border-accent/40 flex items-center justify-center mb-6">
                  <span className="text-4xl">🎯</span>
                </div>
                <h3 className="text-2xl font-logo text-accent">Follow or Fade</h3>
                <p className="text-muted-foreground leading-relaxed">
                  Follow sharp bettors or fade the losers. Every bettor gets a FADE Score based on their track record.
                </p>
              </div>

              {/* Build Reputation */}
              <div className="text-center space-y-4">
                <div className="w-20 h-20 mx-auto rounded-full bg-gradient-to-br from-accent/20 to-primary/20 border border-white/20 flex items-center justify-center mb-6">
                  <span className="text-4xl">🏆</span>
                </div>
                <h3 className="text-2xl font-logo fade-text-gradient">Win Together</h3>
                <p className="text-muted-foreground leading-relaxed">
                  Learn from the best. Connect with other bettors. Make smarter betting decisions as a community.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* FADE Score Section */}
        <section className="py-20 px-4 md:px-8 bg-white/5 backdrop-blur-sm">
          <div className="max-w-4xl mx-auto text-center space-y-8">
            <h2 className="text-3xl md:text-5xl font-logo text-foreground">
              The FADE Score
            </h2>
            <p className="text-lg md:text-xl text-muted-foreground leading-relaxed max-w-3xl mx-auto">
              Every bettor starts with a FADE Score of 5.0. Win picks? Your score goes up. Lose picks? It goes down. 
              The system rewards consistent winners and exposes serial losers — making it easy to know who to follow and who to fade.
            </p>
            <div className="flex justify-center gap-12 pt-8">
              <div className="text-center">
                <div className="text-4xl md:text-5xl font-logo text-primary mb-2">7.0+</div>
                <div className="text-sm text-muted-foreground uppercase tracking-wider">Follow This</div>
              </div>
              <div className="text-center">
                <div className="text-4xl md:text-5xl font-logo text-muted-foreground mb-2">5.0</div>
                <div className="text-sm text-muted-foreground uppercase tracking-wider">Starting Score</div>
              </div>
              <div className="text-center">
                <div className="text-4xl md:text-5xl font-logo text-accent mb-2">3.0-</div>
                <div className="text-sm text-muted-foreground uppercase tracking-wider">Fade This</div>
              </div>
            </div>
          </div>
        </section>

        {/* Final CTA Section */}
        <section className="py-20 px-4 md:px-8">
          <div className="max-w-4xl mx-auto text-center space-y-8">
            <h2 className="text-3xl md:text-5xl font-logo text-foreground">
              Ready to Join?
            </h2>
            <p className="text-lg md:text-xl text-muted-foreground">
              Start sharing picks, following winners, and building your betting reputation today.
            </p>
            <Button 
              onClick={() => navigate('/auth')}
              size="lg"
              className="text-xl md:text-2xl px-12 md:px-16 py-8 md:py-10 h-auto font-logo tracking-wider fade-gradient hover:opacity-90 transition-all duration-300 hover:scale-110 fade-glow shadow-2xl"
              data-testid="button-join-now"
            >
              JOIN NOW
            </Button>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Index;
