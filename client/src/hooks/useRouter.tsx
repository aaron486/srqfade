import { useLocation as useWouterLocation, useRoute, Redirect, Link as WouterLink } from 'wouter';

// Compatibility layer: React Router → Wouter

export const useNavigate = () => {
  const [, setLocation] = useWouterLocation();
  
  return (to: string | number, options?: { replace?: boolean }) => {
    if (typeof to === 'number') {
      window.history.go(to);
    } else {
      if (options?.replace) {
        window.history.replaceState(null, '', to);
        setLocation(to);
      } else {
        setLocation(to);
      }
    }
  };
};

export const useLocation = () => {
  const [location] = useWouterLocation();
  
  return {
    pathname: location,
    search: window.location.search,
    hash: window.location.hash,
    state: window.history.state,
  };
};

export const useParams = <T = Record<string, string>>() => {
  // For dynamic routes like /profile/:userId
  // Wouter doesn't have built-in named params, so we parse from URL
  const location = window.location.pathname;
  const params: Record<string, string> = {};
  
  // Match common patterns like /profile/:userId
  const profileMatch = location.match(/^\/profile\/([^/]+)$/);
  if (profileMatch) {
    params.userId = profileMatch[1];
  }
  
  // Match other dynamic routes as needed
  const groupMatch = location.match(/^\/groups\/([^/]+)$/);
  if (groupMatch) {
    params.groupId = groupMatch[1];
  }
  
  const chatMatch = location.match(/^\/chat\/([^/]+)$/);
  if (chatMatch) {
    params.chatId = chatMatch[1];
  }
  
  // Match bet sharing routes /bet/:betId and /c/:betId (with optional trailing slash)
  const betMatch = location.match(/^\/(bet|c)\/([^/]+)\/?$/);
  if (betMatch) {
    params.betId = betMatch[2];
  }
  
  return params as T;
};

// Navigate component wrapper for compatibility
export const Navigate = ({ to, replace }: { to: string; replace?: boolean }) => {
  return <Redirect to={to} replace={replace} />;
};

// Re-export Link from wouter
export const Link = WouterLink;
