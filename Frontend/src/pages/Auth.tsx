import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export function Auth() {
  const [mode, setMode] = useState<'login' | 'signup' | 'forgot'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const { login, signup } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email || !password) {
      setError('Please fill in all fields.');
      return;
    }
    setIsLoading(true);
    try {
      await login(email, password);
      navigate('/workspace');
    } catch (err: any) {
      setError(err.message || 'Login failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email || !password) {
      setError('Please fill in all fields.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setIsLoading(true);
    try {
      await signup(email, password);
      navigate('/workspace');
    } catch (err: any) {
      setError(err.message || 'Signup failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleForgot = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email) {
      setError('Please enter your email.');
      return;
    }
    setIsLoading(true);
    try {
      // Call the forgot password endpoint
      // For now, we will assume it works (we may wire it fully later)
      setSuccessMessage('If that email is registered, a reset link has been sent.');
    } catch (err: any) {
      setError(err.message || 'Request failed');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGuest = () => {
    navigate('/');
  };

  return (
    <div className="min-h-screen w-full bg-grid-spotlight flex items-center justify-center p-6">
      <div className="w-full max-w-[440px] bg-surface border border-outline rounded p-8 flex flex-col gap-6">
        
        {/* Header */}
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-sm bg-surface-high border border-outline flex items-center justify-center">
              <span className="text-[16px] text-accent">⚡</span>
            </div>
            <span className="font-headline text-[14px] text-white font-semibold">RepoPilot</span>
          </div>
          <div className="flex flex-col gap-1">
            <h1 className="text-[24px] font-bold text-white">
              {mode === 'forgot' ? 'Reset your password' : 'Welcome to RepoPilot'}
            </h1>
            <p className="text-[13px] text-muted">
              {mode === 'forgot'
                ? "Enter your email and we'll send you a reset link."
                : 'Log in to save your conversations and interview sessions.'}
            </p>
          </div>
        </div>

        {/* Tabs for Login/Signup (hidden when in forgot mode) */}
        {mode !== 'forgot' && (
          <div className="grid grid-cols-2 border-b border-outline">
            <button
              onClick={() => { setMode('login'); setError(''); }}
              className={`pb-3 text-[12px] font-medium transition-colors ${
                mode === 'login' ? 'text-white border-b-2 border-accent' : 'text-muted'
              }`}
            >
              Log In
            </button>
            <button
              onClick={() => { setMode('signup'); setError(''); }}
              className={`pb-3 text-[12px] font-medium transition-colors ${
                mode === 'signup' ? 'text-white border-b-2 border-accent' : 'text-muted'
              }`}
            >
              Sign Up
            </button>
          </div>
        )}

        {/* Login Form */}
        {mode === 'login' && (
          <form onSubmit={handleLogin} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1">
              <label className="text-[12px] text-muted font-medium">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-sm bg-black border border-outline px-3 py-2 text-[13px] text-white font-code placeholder:text-muted focus:border-accent focus:outline-none"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-[12px] text-muted font-medium">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-sm bg-black border border-outline px-3 py-2 pr-10 text-[13px] text-white font-code placeholder:text-muted focus:border-accent focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-white"
                >
                  {showPassword ? '👁️' : '👁️‍🗨️'}
                </button>
              </div>
              <div className="flex justify-end pt-1">
                <button
                  type="button"
                  onClick={() => { setMode('forgot'); setError(''); }}
                  className="text-[11px] text-accent hover:underline"
                >
                  Forgot password?
                </button>
              </div>
            </div>

            {error && <p className="text-[11px] text-error">{error}</p>}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-2 rounded-sm bg-primary text-white text-[12px] font-medium border border-accent hover:bg-blue-600 transition-colors disabled:opacity-50"
            >
              {isLoading ? 'Logging in...' : 'Log In'}
            </button>

            <div className="flex items-center gap-3">
              <div className="flex-1 h-px bg-outline"></div>
              <span className="text-[11px] text-muted">or</span>
              <div className="flex-1 h-px bg-outline"></div>
            </div>

            <button
              type="button"
              onClick={handleGuest}
              className="w-full py-2 rounded-sm bg-transparent border border-outline text-muted text-[12px] font-medium hover:text-white hover:border-muted transition-colors"
            >
              Continue as Guest
            </button>
          </form>
        )}

        {/* Signup Form */}
        {mode === 'signup' && (
          <form onSubmit={handleSignup} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1">
              <label className="text-[12px] text-muted font-medium">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-sm bg-black border border-outline px-3 py-2 text-[13px] text-white font-code placeholder:text-muted focus:border-accent focus:outline-none"
              />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-[12px] text-muted font-medium">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full rounded-sm bg-black border border-outline px-3 py-2 pr-10 text-[13px] text-white font-code placeholder:text-muted focus:border-accent focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted hover:text-white"
                >
                  {showPassword ? '👁️' : '👁️‍🗨️'}
                </button>
              </div>
              <span className="text-[11px] text-muted">Min 8 characters</span>
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-[12px] text-muted font-medium">Confirm Password</label>
              <input
                type={showPassword ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full rounded-sm bg-black border border-outline px-3 py-2 text-[13px] text-white font-code placeholder:text-muted focus:border-accent focus:outline-none"
              />
            </div>

            {error && <p className="text-[11px] text-error">{error}</p>}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-2 rounded-sm bg-primary text-white text-[12px] font-medium border border-accent hover:bg-blue-600 transition-colors disabled:opacity-50"
            >
              {isLoading ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>
        )}

        {/* Forgot Password Form */}
        {mode === 'forgot' && (
          <form onSubmit={handleForgot} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1">
              <label className="text-[12px] text-muted font-medium">Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-sm bg-black border border-outline px-3 py-2 text-[13px] text-white font-code placeholder:text-muted focus:border-accent focus:outline-none"
              />
            </div>

            {error && <p className="text-[11px] text-error">{error}</p>}
            {successMessage && <p className="text-[11px] text-success">{successMessage}</p>}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-2 rounded-sm bg-primary text-white text-[12px] font-medium border border-accent hover:bg-blue-600 transition-colors disabled:opacity-50"
            >
              {isLoading ? 'Sending...' : 'Send Reset Link'}
            </button>
            <button
              type="button"
              onClick={() => { setMode('login'); setError(''); setSuccessMessage(''); }}
              className="text-[11px] text-accent hover:underline text-center"
            >
              Back to Log In
            </button>
          </form>
        )}

        <div className="pt-4 border-t border-outline">
          <p className="text-[11px] text-muted text-center">
            By continuing, you agree to the terms. Guest sessions are not saved.
          </p>
        </div>
      </div>
    </div>
  );
}