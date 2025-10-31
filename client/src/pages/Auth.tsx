import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from '@/hooks/useRouter';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Checkbox } from '@/components/ui/checkbox';
import { AlertCircle, Check } from 'lucide-react';
import { FaApple, FaGoogle } from 'react-icons/fa';
import { useAuth, emailSchema, passwordSchema, usernameSchema } from '@/contexts/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import fadeLogo from "@assets/Fade Black_1761882235365.png";
import { useToast } from '@/hooks/use-toast';

const Auth = () => {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [ageConfirmed, setAgeConfirmed] = useState(false);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const { signIn, signUp, signInWithGoogle, signInWithApple, user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  
  // Rate limiting
  const lastSubmitRef = useRef<number>(0);
  const SUBMIT_COOLDOWN = 2000; // 2 seconds between attempts

  // Redirect if already authenticated
  useEffect(() => {
    if (user) {
      navigate('/dashboard', { replace: true });
    }
  }, [user, navigate]);

  const validateForm = (isSignup: boolean): boolean => {
    const errors: Record<string, string> = {};

    if (isSignup) {
      // Signup validation: username, email, password
      const usernameResult = usernameSchema.safeParse(username);
      if (!usernameResult.success) {
        errors.username = usernameResult.error.issues[0].message;
      }

      const emailResult = emailSchema.safeParse(email);
      if (!emailResult.success) {
        errors.email = emailResult.error.issues[0].message;
      }
    } else {
      // Signin validation: email and password only
      if (!username) {
        errors.username = 'Email is required';
      } else {
        const emailResult = emailSchema.safeParse(username);
        if (!emailResult.success) {
          errors.username = 'Please enter a valid email address';
        }
      }
    }

    // Password validation
    const passwordResult = passwordSchema.safeParse(password);
    if (!passwordResult.success) {
      errors.password = passwordResult.error.issues[0].message;
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const checkRateLimit = (): boolean => {
    const now = Date.now();
    if (now - lastSubmitRef.current < SUBMIT_COOLDOWN) {
      toast({
        title: "Too Fast!",
        description: "Please wait a moment before trying again.",
        variant: "destructive",
      });
      return false;
    }
    lastSubmitRef.current = now;
    return true;
  };

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm(false) || !checkRateLimit()) {
      return;
    }
    
    setLoading(true);
    setValidationErrors({});
    
    try {
      // Sign in with email directly (no username conversion)
      await signIn(username, password);
    } catch (error) {
      // Error is handled by auth context
    } finally {
      setLoading(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // v0.0: Age gate check
    if (!ageConfirmed) {
      toast({
        title: "Age Verification Required",
        description: "You must be 21+ to use FADE",
        variant: "destructive",
      });
      return;
    }
    
    if (!validateForm(true) || !checkRateLimit()) {
      return;
    }
    
    setLoading(true);
    setValidationErrors({});
    
    try {
      const result = await signUp({
        email: email.toLowerCase(),
        password,
        username: username.toLowerCase(),
      });
      
      if (!result.error) {
        // v0.0: Go straight to dashboard, no team selection
        toast({
          title: "Welcome to FADE!",
          description: "Your account has been created",
        });
        setTimeout(() => navigate('/dashboard', { replace: true }), 1000);
      } else if (result.error.message && (
        result.error.message.toLowerCase().includes('database') ||
        result.error.message.toLowerCase().includes('trigger') ||
        result.error.message.toLowerCase().includes('profiles')
      )) {
        // Database setup issue - redirect to setup page
        toast({
          title: "Database Setup Required",
          description: "Redirecting to setup page...",
          variant: "destructive",
        });
        setTimeout(() => navigate('/setup'), 2000);
      }
    } catch (error) {
      // Error is handled by auth context
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    // v0.0: Age gate check for OAuth
    if (!ageConfirmed) {
      toast({
        title: "Age Verification Required",
        description: "You must be 21+ to use FADE",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      await signInWithGoogle();
    } catch (error) {
      // Error handled in context
    } finally {
      setLoading(false);
    }
  };

  const handleAppleSignIn = async () => {
    // v0.0: Age gate check for OAuth
    if (!ageConfirmed) {
      toast({
        title: "Age Verification Required",
        description: "You must be 21+ to use FADE",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);
    try {
      await signInWithApple();
    } catch (error) {
      // Error handled in context
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background overflow-hidden flex items-center justify-center p-4 relative">
      {/* DraftKings Dark animated background with neon glows */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 -left-20 w-96 h-96 bg-accent/10 rounded-full blur-3xl glow-fire animate-live-pulse"></div>
        <div className="absolute bottom-20 -right-20 w-96 h-96 bg-primary/10 rounded-full blur-3xl glow-ice animate-pulse" style={{ animationDelay: '1s' }}></div>
      </div>

      <div className="w-full max-w-md relative z-10">
        <div className="text-center mb-8">
          <img 
            src={fadeLogo} 
            alt="FADE" 
            className="h-20 md:h-24 mx-auto mb-4 drop-shadow-2xl"
            data-testid="img-logo-auth"
          />
          <p className="text-foreground/60 text-lg font-medium">Premium Sports Betting</p>
        </div>

        <Tabs defaultValue="signin" className="w-full">
          <TabsList className="grid w-full grid-cols-2 mb-4 glass-card p-1">
            <TabsTrigger value="signin" data-testid="button-tab-signin">Sign In</TabsTrigger>
            <TabsTrigger value="signup" data-testid="button-tab-signup">Sign Up</TabsTrigger>
          </TabsList>
          
          <TabsContent value="signin">
            <Card className="glass-card">
              <CardHeader>
                <CardTitle className="text-2xl">Sign In</CardTitle>
                <CardDescription className="text-foreground/70">
                  Enter your credentials to access your account
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSignIn} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="signin-email">Email</Label>
                    <Input
                      id="signin-email"
                      type="email"
                      placeholder="Enter your email address"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      required
                      data-testid="input-signin-email"
                      className={validationErrors.username ? "border-destructive" : ""}
                    />
                    {validationErrors.username && (
                      <div className="flex items-center gap-1 text-destructive text-sm">
                        <AlertCircle className="h-4 w-4" />
                        <span>{validationErrors.username}</span>
                      </div>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="signin-password">Password</Label>
                    <Input
                      id="signin-password"
                      type="password"
                      placeholder="Enter your password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      data-testid="input-signin-password"
                      className={validationErrors.password ? "border-destructive" : ""}
                    />
                    {validationErrors.password && (
                      <div className="flex items-center gap-1 text-destructive text-sm">
                        <AlertCircle className="h-4 w-4" />
                        <span>{validationErrors.password}</span>
                      </div>
                    )}
                  </div>
                  <Button
                    type="submit"
                    variant="default"
                    className="w-full bg-[#2563EB] hover:bg-[#1D4ED8] text-white glow-ice transition-all font-semibold"
                    disabled={loading}
                    data-testid="button-signin"
                  >
                    {loading ? 'Signing In...' : 'Sign In'}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>
          
          <TabsContent value="signup">
            <Card className="glass-card">
              <CardHeader>
                <CardTitle className="text-2xl">Create Account</CardTitle>
                <CardDescription className="text-foreground/70">
                  Sign up with Google or Apple - fast and secure
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Age Gate - v0.0 Required */}
                <div className="flex items-start space-x-3 p-4 bg-accent/10 rounded-lg border border-accent/30">
                  <Checkbox 
                    id="age-confirm"
                    checked={ageConfirmed}
                    onCheckedChange={(checked) => setAgeConfirmed(checked as boolean)}
                    data-testid="checkbox-age-gate"
                    className="mt-0.5"
                  />
                  <label 
                    htmlFor="age-confirm" 
                    className="text-sm font-medium leading-tight cursor-pointer"
                  >
                    I confirm that I am 21 years of age or older
                  </label>
                </div>

                {/* OAuth Buttons */}
                <div className="space-y-3">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleGoogleSignIn}
                    disabled={loading || !ageConfirmed}
                    className="w-full h-12 font-semibold text-base border-2"
                    data-testid="button-google-signin"
                  >
                    <FaGoogle className="mr-2 h-5 w-5" />
                    Continue with Google
                  </Button>
                  
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleAppleSignIn}
                    disabled={loading || !ageConfirmed}
                    className="w-full h-12 font-semibold text-base border-2"
                    data-testid="button-apple-signin"
                  >
                    <FaApple className="mr-2 h-5 w-5" />
                    Continue with Apple
                  </Button>
                </div>

                {/* Divider */}
                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t border-muted-foreground/20" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-card px-2 text-muted-foreground">Or continue with email</span>
                  </div>
                </div>

                {/* Email/Password Form */}
                <form onSubmit={handleSignUp} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="signup-username">Username</Label>
                    <Input
                      id="signup-username"
                      type="text"
                      placeholder="Choose a username"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      required
                      data-testid="input-signup-username"
                      className={validationErrors.username ? "border-destructive" : ""}
                    />
                    {validationErrors.username && (
                      <div className="flex items-center gap-1 text-destructive text-sm">
                        <AlertCircle className="h-4 w-4" />
                        <span>{validationErrors.username}</span>
                      </div>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="signup-email">Email</Label>
                    <Input
                      id="signup-email"
                      type="email"
                      placeholder="your@email.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      data-testid="input-signup-email"
                      className={validationErrors.email ? "border-destructive" : ""}
                    />
                    {validationErrors.email && (
                      <div className="flex items-center gap-1 text-destructive text-sm">
                        <AlertCircle className="h-4 w-4" />
                        <span>{validationErrors.email}</span>
                      </div>
                    )}
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="signup-password">Password</Label>
                    <Input
                      id="signup-password"
                      type="password"
                      placeholder="Create a strong password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
                      minLength={6}
                      data-testid="input-signup-password"
                      className={validationErrors.password ? "border-destructive" : ""}
                    />
                    {validationErrors.password && (
                      <div className="flex items-center gap-1 text-destructive text-sm">
                        <AlertCircle className="h-4 w-4" />
                        <span>{validationErrors.password}</span>
                      </div>
                    )}
                  </div>
                  <Button
                    type="submit"
                    variant="default"
                    className="w-full bg-[#DC2626] hover:bg-[#B91C1C] text-white glow-fire transition-all font-semibold"
                    disabled={loading || !ageConfirmed}
                    data-testid="button-signup"
                  >
                    {loading ? 'Creating Account...' : 'Create Account'}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default Auth;
