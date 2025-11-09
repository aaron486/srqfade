import { useEffect } from "react";
import { Switch, Route } from "wouter";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./lib/queryClient";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/contexts/AuthContext";
import { NotificationListener } from "@/components/NotificationListener";
import { useBetSettlement } from "@/hooks/useBetSettlement";
import Index from "./pages/Index";
import Dashboard from "./pages/Dashboard";
import Auth from "./pages/Auth";
import Setup from "./pages/Setup";
import PublicBet from "./pages/PublicBet";
import AccessDenied from "./pages/AccessDenied";
import NotFound from "./pages/NotFound";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Index} />
      <Route path="/setup" component={Setup} />
      <Route path="/dashboard" component={Dashboard} />
      <Route path="/auth" component={Auth} />
      <Route path="/bet/:betId" component={PublicBet} />
      <Route path="/c/:betId" component={PublicBet} />
      <Route path="/access-denied" component={AccessDenied} />
      <Route component={NotFound} />
    </Switch>
  );
}

// Auto-settlement component that runs at app level
function AutoBetSettlement() {
  // Run automatic bet settlement for all logged-in users
  useBetSettlement({ enableAutoPolling: true });
  return null;
}

function App() {
  // Enable DraftKings Dark mode by default
  useEffect(() => {
    document.documentElement.classList.add('dark');
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <NotificationListener />
          <AutoBetSettlement />
          <Router />
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
