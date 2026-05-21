import React, { useState } from 'react';
import { MessageSquare, ArrowRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function AuthGate() {
  const { login, register } = useAuth();
  const [isLogin, setIsLogin] = useState(true);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    
    if (isLogin && username && password) {
      const result = await login(username, password);
      if (!result.success) setError(result.error);
    } else if (!isLogin && username && email && password) {
      const result = await register(username, password, email, name);
      if (!result.success) setError(result.error);
    }
  };

  return (
    <div className="bg-[#000000] text-on-surface font-sans min-h-screen flex items-center justify-center p-md">
      {/* Auth Gate Card */}
      <main className="w-full max-w-[400px] bg-[#0A0A0A] border border-[#1A1A1A] flex flex-col p-lg relative overflow-hidden">
        
        {/* Brand Header */}
        <header className="flex items-center gap-sm mb-xl">
          <MessageSquare className="text-primary w-6 h-6" />
          <h1 className="text-headline-sm font-bold text-primary">Messenger</h1>
        </header>

        {/* View Toggle (Login / Signup) */}
        <div className="flex border-b border-[#1A1A1A] mb-lg">
          <button 
            type="button"
            onClick={() => setIsLogin(true)}
            className={`flex-1 py-md font-semibold text-center transition-all ${
              isLogin 
                ? 'text-primary border-b-[1px] border-primary' 
                : 'text-outline hover:text-on-surface-variant border-b-[1px] border-transparent'
            }`}
          >
            Log In
          </button>
          <button 
            type="button"
            onClick={() => setIsLogin(false)}
            className={`flex-1 py-md font-semibold text-center transition-all ${
              !isLogin 
                ? 'text-primary border-b-[1px] border-primary' 
                : 'text-outline hover:text-on-surface-variant border-b-[1px] border-transparent'
            }`}
          >
            Sign Up
          </button>
        </div>

        <div className="mb-lg">
          <h2 className="text-headline-md font-semibold text-on-surface mb-xs">
            {isLogin ? 'Welcome back' : 'Create account'}
          </h2>
          <p className="text-body-sm text-outline">
            {isLogin 
              ? 'Enter your credentials to access the platform.' 
              : 'Sign up to start communicating with your team.'}
          </p>
          {error && <p className="text-body-sm text-red-500 mt-2">{error}</p>}
        </div>

        {/* Login/Signup Form */}
        <form onSubmit={handleSubmit} className="flex flex-col gap-md">
          {/* Username Input (Used for both Login and Signup) */}
          <div className="relative group pt-sm">
            <div className="relative border border-[#1A1A1A] focus-within:border-primary transition-colors duration-200">
              <input
                type="text"
                id="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full bg-transparent border-none text-on-surface p-md focus:ring-0 outline-none peer"
                placeholder=" "
                required
              />
              <label
                htmlFor="username"
                className="absolute left-md top-1/2 -translate-y-1/2 text-outline bg-[#0A0A0A] px-xs transition-all duration-200 ease-in-out peer-focus:top-0 peer-focus:-translate-y-1/2 peer-focus:scale-75 peer-focus:text-primary peer-focus:left-sm origin-left peer-[:not(:placeholder-shown)]:top-0 peer-[:not(:placeholder-shown)]:-translate-y-1/2 peer-[:not(:placeholder-shown)]:scale-75 peer-[:not(:placeholder-shown)]:text-on-surface peer-[:not(:placeholder-shown)]:left-sm"
              >
                Username
              </label>
            </div>
          </div>

          {/* Email Input (only for signup) */}
          {!isLogin && (
            <div className="relative group pt-sm">
              <div className="relative border border-[#1A1A1A] focus-within:border-primary transition-colors duration-200">
                <input
                  type="email"
                  id="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-transparent border-none text-on-surface p-md focus:ring-0 outline-none peer"
                  placeholder=" "
                  required={!isLogin}
                />
                <label
                  htmlFor="email"
                  className="absolute left-md top-1/2 -translate-y-1/2 text-outline bg-[#0A0A0A] px-xs transition-all duration-200 ease-in-out peer-focus:top-0 peer-focus:-translate-y-1/2 peer-focus:scale-75 peer-focus:text-primary peer-focus:left-sm origin-left peer-[:not(:placeholder-shown)]:top-0 peer-[:not(:placeholder-shown)]:-translate-y-1/2 peer-[:not(:placeholder-shown)]:scale-75 peer-[:not(:placeholder-shown)]:text-on-surface peer-[:not(:placeholder-shown)]:left-sm"
                >
                  Email Address
                </label>
              </div>
            </div>
          )}

          {/* Name Field (only for signup) */}
          {!isLogin && (
            <div className="relative group pt-sm">
              <div className="relative border border-[#1A1A1A] focus-within:border-primary transition-colors duration-200">
                <input
                  type="text"
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-transparent border-none text-on-surface p-md focus:ring-0 outline-none peer"
                  placeholder=" "
                  required={!isLogin}
                />
                <label
                  htmlFor="name"
                  className="absolute left-md top-1/2 -translate-y-1/2 text-outline bg-[#0A0A0A] px-xs transition-all duration-200 ease-in-out peer-focus:top-0 peer-focus:-translate-y-1/2 peer-focus:scale-75 peer-focus:text-primary peer-focus:left-sm origin-left peer-[:not(:placeholder-shown)]:top-0 peer-[:not(:placeholder-shown)]:-translate-y-1/2 peer-[:not(:placeholder-shown)]:scale-75 peer-[:not(:placeholder-shown)]:text-on-surface peer-[:not(:placeholder-shown)]:left-sm"
                >
                  Full Name
                </label>
              </div>
            </div>
          )}

          {/* Password Input (Floating Label) */}
          <div className="relative group pt-sm mb-sm">
            <div className="relative border border-[#1A1A1A] focus-within:border-primary transition-colors duration-200">
              <input
                type="password"
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-transparent border-none text-on-surface p-md focus:ring-0 outline-none peer"
                placeholder=" "
                required
              />
              <label
                htmlFor="password"
                className="absolute left-md top-1/2 -translate-y-1/2 text-outline bg-[#0A0A0A] px-xs transition-all duration-200 ease-in-out peer-focus:top-0 peer-focus:-translate-y-1/2 peer-focus:scale-75 peer-focus:text-primary peer-focus:left-sm origin-left peer-[:not(:placeholder-shown)]:top-0 peer-[:not(:placeholder-shown)]:-translate-y-1/2 peer-[:not(:placeholder-shown)]:scale-75 peer-[:not(:placeholder-shown)]:text-on-surface peer-[:not(:placeholder-shown)]:left-sm"
              >
                Password
              </label>
            </div>
          </div>

          <div className="flex justify-between items-center mb-md">
            <div className="flex items-center gap-sm">
              <input
                type="checkbox"
                id="remember"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="bg-transparent border-[#1A1A1A] rounded-none text-primary focus:ring-0 focus:ring-offset-0"
              />
              <label className="text-body-sm text-outline cursor-pointer" htmlFor="remember">
                Remember me
              </label>
            </div>
            <a href="#" className="text-label-md text-on-surface-variant hover:text-primary transition-colors">
              Forgot password?
            </a>
          </div>

          {/* Primary Action Button */}
          <button
            type="submit"
            className="w-full bg-primary text-[#000000] font-bold py-md px-lg hover:bg-secondary-fixed transition-colors flex justify-center items-center gap-sm rounded-none border border-primary uppercase tracking-wider"
          >
            <span>{isLogin ? 'Sign In' : 'Sign Up'}</span>
            <ArrowRight className="w-[18px] h-[18px]" />
          </button>
        </form>

        {/* Footer Links */}
        <div className="mt-xl text-center">
          <p className="text-body-sm text-outline">
            By continuing, you agree to our{' '}
            <a href="#" className="text-on-surface-variant underline decoration-[#1A1A1A] hover:decoration-primary transition-colors">
              Terms of Service
            </a>{' '}
            and{' '}
            <a href="#" className="text-on-surface-variant underline decoration-[#1A1A1A] hover:decoration-primary transition-colors">
              Privacy Policy
            </a>
            .
          </p>
        </div>
      </main>
    </div>
  );
}
