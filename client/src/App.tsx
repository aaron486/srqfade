import { useEffect } from "react";
import { Switch, Route } from "wouter";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./lib/queryClient";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/contexts/AuthContext";
import { NotificationListener } from "@/components/NotificationListener";
import Index from "./pages/Index";
import Dashboard from "./pages/Dashboard";
import Auth from "./pages/Auth";
import Setup from "./pages/Setup";
import Bets from "./pages/Bets";
import Feed from "./pages/Feed";
import Friends from "./pages/Friends";
import Groups from "./pages/Groups";
import Profile from "./pages/Profile";
import Chat from "./pages/Chat";
import Documentation from "./pages/Documentation";
import NotFound from "./pages/NotFound";

function Router() {
  return (
    <Switch>
      <Route path="/" component={Index} />
      <Route path="/setup" component={Setup} />
      <Route path="/dashboard" component={Dashboard} />
      <Route path="/auth" component={Auth} />
      <Route path="/bets" component={Bets} />
      <Route path="/feed" component={Feed} />
      <Route path="/friends" component={Friends} />
      <Route path="/groups/:groupId" component={Groups} />
      <Route path="/groups" component={Groups} />
      <Route path="/chat/:chatId" component={Chat} />
      <Route path="/chat" component={Chat} />
      <Route path="/profile/:userId" component={Profile} />
      <Route path="/profile" component={Profile} />
      <Route path="/documentation" component={Documentation} />
      <Route component={NotFound} />
    </Switch>
  );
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
          <Router />
        </TooltipProvider>
      </AuthProvider>
    </QueryClientProvider>
  );
}

export default App;
