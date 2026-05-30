import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const LoginPage: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [keepSignedIn, setKeepSignedIn] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate('/');
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="relative flex items-center justify-center min-h-screen bg-surface font-inter overflow-hidden">
      {/* Mesh gradient background */}
      <div className="absolute inset-0 pointer-events-none">
        <div
          className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] rounded-full opacity-30"
          style={{
            background: 'radial-gradient(circle, #005dac 0%, transparent 70%)',
          }}
        />
        <div
          className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] rounded-full opacity-20"
          style={{
            background: 'radial-gradient(circle, #6b5ce7 0%, transparent 70%)',
          }}
        />
        <div
          className="absolute top-[30%] right-[20%] w-[30%] h-[30%] rounded-full opacity-15"
          style={{
            background: 'radial-gradient(circle, #005dac 0%, transparent 70%)',
          }}
        />
      </div>

      {/* Card */}
      <div className="relative z-10 w-full max-w-[440px] mx-4 bg-white rounded-2xl shadow-xl border border-outline-variant/30 p-8">
        {/* Brand */}
        <div className="flex flex-col items-center mb-6">
          <div className="w-14 h-14 rounded-xl bg-primary-fixed flex items-center justify-center mb-3">
            <span className="material-symbols-outlined text-primary text-3xl">smart_toy</span>
          </div>
          <span className="text-label-lg text-primary font-semibold tracking-wide">
            AutoApply Agent
          </span>
        </div>

        {/* Heading */}
        <div className="text-center mb-6">
          <div className="flex items-center justify-center gap-2 mb-1">
            <span className="material-symbols-outlined text-on-surface text-2xl">login</span>
            <h1 className="text-headline-lg text-on-surface font-bold">Welcome Back</h1>
          </div>
          <p className="text-body-md text-outline">Sign in to continue your job search</p>
        </div>

        {/* Error */}
        {error && (
          <div className="flex items-center gap-2 p-3 mb-4 rounded-lg bg-red-50 border border-red-200 text-red-700 text-body-md">
            <span className="material-symbols-outlined text-red-500 text-xl">error</span>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Email */}
          <div>
            <label htmlFor="email" className="block text-label-md text-on-surface font-medium mb-1.5">
              Email
            </label>
            <div className="relative">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline text-xl">
                mail
              </span>
              <input
                id="email"
                type="email"
                required
                autoComplete="email"
                autoFocus
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-outline-variant bg-white text-on-surface text-body-md placeholder:text-outline/60 focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition"
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label htmlFor="password" className="block text-label-md text-on-surface font-medium mb-1.5">
              Password
            </label>
            <div className="relative">
              <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-outline text-xl">
                lock
              </span>
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full pl-10 pr-10 py-2.5 rounded-lg border border-outline-variant bg-white text-on-surface text-body-md placeholder:text-outline/60 focus:outline-none focus:ring-2 focus:ring-primary/40 focus:border-primary transition"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-outline hover:text-on-surface transition"
                tabIndex={-1}
              >
                <span className="material-symbols-outlined text-xl">
                  {showPassword ? 'visibility_off' : 'visibility'}
                </span>
              </button>
            </div>
          </div>

          {/* Keep me signed in */}
          <label className="flex items-center gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              checked={keepSignedIn}
              onChange={(e) => setKeepSignedIn(e.target.checked)}
              className="w-4 h-4 rounded border-outline-variant text-primary focus:ring-primary/40"
            />
            <span className="text-body-md text-on-surface">Keep me signed in</span>
          </label>

          {/* Sign In button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-lg bg-primary text-white text-label-lg font-semibold hover:bg-primary/90 focus:outline-none focus:ring-2 focus:ring-primary/40 disabled:opacity-60 disabled:cursor-not-allowed transition"
          >
            {loading ? (
              'Signing in...'
            ) : (
              <>
                Sign In
                <span className="material-symbols-outlined text-xl">arrow_forward</span>
              </>
            )}
          </button>
        </form>

        {/* Divider */}
        <div className="flex items-center gap-3 my-6">
          <div className="flex-1 h-px bg-outline-variant" />
          <span className="text-label-md text-outline uppercase tracking-widest text-xs">
            or continue with
          </span>
          <div className="flex-1 h-px bg-outline-variant" />
        </div>

        {/* SSO Buttons */}
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            className="flex items-center justify-center gap-2 py-2.5 rounded-lg border border-outline-variant bg-white text-on-surface text-label-lg font-medium hover:bg-surface transition"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24">
              <path
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
                fill="#4285F4"
              />
              <path
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                fill="#34A853"
              />
              <path
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                fill="#FBBC05"
              />
              <path
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                fill="#EA4335"
              />
            </svg>
            Google
          </button>
          <button
            type="button"
            className="flex items-center justify-center gap-2 py-2.5 rounded-lg border border-outline-variant bg-white text-on-surface text-label-lg font-medium hover:bg-surface transition"
          >
            <svg className="w-5 h-5" viewBox="0 0 23 23">
              <path fill="#f25022" d="M0 0h11v11H0z" />
              <path fill="#00a4ef" d="M0 12h11v11H0z" />
              <path fill="#7fba00" d="M12 0h11v11H12z" />
              <path fill="#ffb900" d="M12 12h11v11H12z" />
            </svg>
            Microsoft
          </button>
        </div>

        {/* Link to signup */}
        <p className="text-center text-body-md text-outline mt-6">
          Don't have an account?{' '}
          <Link to="/signup" className="text-primary font-semibold hover:underline">
            Create Account
          </Link>
        </p>

        {/* Trust badges */}
        <div className="flex items-center justify-center gap-6 mt-6 pt-5 border-t border-outline-variant/50">
          <div className="flex items-center gap-1.5 text-outline">
            <span className="material-symbols-outlined text-lg">encrypted</span>
            <span className="text-xs font-medium">AES-256</span>
          </div>
          <div className="flex items-center gap-1.5 text-outline">
            <span className="material-symbols-outlined text-lg">verified_user</span>
            <span className="text-xs font-medium">ISO 27001</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
