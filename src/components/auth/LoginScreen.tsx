// LoginScreen - Beautiful auth screen with Google & Guest login
import { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import type { ThemeType } from '../../contexts/ThemeContext';
import { Heart, Sparkles, ArrowRight, User, Loader2, ArrowLeft } from 'lucide-react';

interface LoginScreenProps {
    onBack?: () => void;
}

export function LoginScreen({ onBack }: LoginScreenProps) {
    const { signInWithGoogle, signInAsGuest, loading } = useAuth();
    const { theme, setTheme } = useTheme();
    const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
    const [isAnimating, setIsAnimating] = useState(false);

    const handleGoogleLogin = async () => {
        try {
            setIsAnimating(true);
            await signInWithGoogle();
        } catch (error) {
            console.error('Login failed:', error);
            setIsAnimating(false);
        }
    };

    const handleGuestLogin = async () => {
        try {
            setIsAnimating(true);
            await signInAsGuest();
        } catch (error) {
            console.error('Guest login failed:', error);
            setIsAnimating(false);
        }
    };

    const themeDots: { theme: ThemeType; color: string; border: string }[] = [
        { theme: 'standard', color: 'bg-teal-500', border: 'border-white' },
        { theme: 'anime', color: 'bg-yellow-300', border: 'border-black' },
        { theme: 'barbie', color: 'bg-pink-500', border: 'border-white' },
    ];

    return (
        <div className={`fixed inset-0 z-50 flex items-center justify-center p-4 transition-all duration-700 backdrop-blur-sm ${isAnimating ? 'opacity-0 scale-95' : ''}`}>
            {/* Back Button */}
            {onBack && (
                <button
                    onClick={onBack}
                    className="absolute top-6 left-6 z-50 flex items-center gap-2 px-4 py-2 rounded-full bg-white/80 backdrop-blur text-slate-700 text-sm font-medium hover:bg-white transition-colors shadow-md"
                >
                    <ArrowLeft className="w-4 h-4" />
                    Back
                </button>
            )}

            {/* Animated Background Blobs */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none">
                <div className="absolute top-0 left-1/4 w-96 h-96 bg-purple-300 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob" />
                <div className="absolute top-0 right-1/4 w-96 h-96 bg-yellow-300 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-2000" />
                <div className="absolute -bottom-32 left-1/3 w-96 h-96 bg-pink-300 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-4000" />
            </div>

            {/* Auth Card */}
            <div className="glass-panel w-full max-w-5xl h-[650px] flex overflow-hidden relative rounded-[2.5rem] shadow-2xl animate-pop-in">

                {/* Left Side - Branding */}
                <div className="hidden lg:flex w-1/2 bg-gradient-to-br from-teal-500 to-teal-700 relative items-center justify-center text-white overflow-hidden p-12 group">
                    <div className="absolute top-0 left-0 w-64 h-64 bg-white/10 rounded-full -translate-x-1/2 -translate-y-1/2 blur-2xl group-hover:scale-110 transition-transform duration-1000" />
                    <div className="absolute bottom-0 right-0 w-96 h-96 bg-teal-300/20 rounded-full translate-x-1/3 translate-y-1/3 blur-3xl animate-pulse" />

                    <div className="relative z-10 text-center space-y-6">
                        <div className="w-24 h-24 bg-white/20 backdrop-blur-md rounded-3xl mx-auto flex items-center justify-center shadow-lg border border-white/30 mb-6 animate-float">
                            <Heart className="w-12 h-12 text-white" fill="currentColor" />
                        </div>
                        <h1 className="text-4xl font-bold tracking-tight drop-shadow-md">
                            LumenSeed<span className="text-teal-200">AI</span>
                        </h1>
                        <p className="text-lg text-teal-50 font-medium leading-relaxed max-w-xs mx-auto">
                            Your friendly, intelligent companion for health & wellness.
                        </p>

                        <div className="flex justify-center gap-3 mt-8">
                            <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm px-4 py-2 rounded-full text-sm">
                                <Sparkles className="w-4 h-4" />
                                <span>AI-Powered</span>
                            </div>
                            <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm px-4 py-2 rounded-full text-sm">
                                <Heart className="w-4 h-4" />
                                <span>Smartwatch Ready</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Side - Auth Form */}
                <div className="w-full lg:w-1/2 relative bg-white/60 p-8 md:p-12 flex flex-col justify-center">

                    {/* Theme Switcher */}
                    <div className="absolute top-6 right-8 flex gap-2">
                        {themeDots.map((t) => (
                            <button
                                key={t.theme}
                                onClick={() => setTheme(t.theme)}
                                className={`theme-btn w-6 h-6 rounded-full ${t.color} border-2 ${t.border} shadow-md hover:scale-110 transition-transform ${theme === t.theme ? 'ring-2 ring-offset-2 ring-teal-500' : ''}`}
                                title={t.theme.charAt(0).toUpperCase() + t.theme.slice(1)}
                            />
                        ))}
                    </div>

                    {/* Mobile Logo */}
                    <div className="lg:hidden flex items-center gap-3 mb-8">
                        <div className="w-12 h-12 bg-gradient-to-br from-teal-500 to-teal-700 rounded-2xl flex items-center justify-center text-white shadow-lg">
                            <Heart className="w-6 h-6" fill="currentColor" />
                        </div>
                        <span className="text-2xl font-bold text-slate-800">
                            LumenSeed<span className="text-teal-500">AI</span>
                        </span>
                    </div>

                    {/* Auth Content */}
                    <div className="w-full max-w-sm mx-auto">
                        <h2 className="text-3xl font-bold text-slate-800 mb-2">
                            {authMode === 'login' ? 'Welcome Back!' : 'Create Account'}
                        </h2>
                        <p className="text-slate-500 text-sm mb-8">
                            {authMode === 'login'
                                ? 'Sign in to access your health hub.'
                                : 'Join thousands on their wellness journey.'}
                        </p>

                        <div className="space-y-4">
                            {/* Google Sign In */}
                            <button
                                onClick={handleGoogleLogin}
                                disabled={loading}
                                className="w-full py-4 bg-white border border-gray-200 rounded-xl font-bold text-slate-700 shadow-sm hover:shadow-md hover:bg-gray-50 transition-all flex items-center justify-center gap-3 group disabled:opacity-50"
                            >
                                {loading ? (
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                ) : (
                                    <>
                                        <svg className="w-5 h-5" viewBox="0 0 24 24">
                                            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                                            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                                            <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                                            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                                        </svg>
                                        <span>Continue with Google</span>
                                        <ArrowRight className="w-4 h-4 opacity-0 -translate-x-2 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
                                    </>
                                )}
                            </button>

                            {/* Divider */}
                            <div className="flex items-center gap-4">
                                <div className="flex-1 h-px bg-gray-200" />
                                <span className="text-xs text-slate-400 font-medium">OR</span>
                                <div className="flex-1 h-px bg-gray-200" />
                            </div>

                            {/* Guest Login */}
                            <button
                                onClick={handleGuestLogin}
                                disabled={loading}
                                className="w-full py-4 bg-gradient-to-r from-teal-600 to-teal-400 text-white rounded-xl font-bold text-lg shadow-lg shadow-teal-500/30 hover:shadow-xl hover:scale-[1.02] transition-all flex items-center justify-center gap-2 group disabled:opacity-50"
                            >
                                {loading ? (
                                    <Loader2 className="w-5 h-5 animate-spin" />
                                ) : (
                                    <>
                                        <User className="w-5 h-5" />
                                        <span>Continue as Guest</span>
                                        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                                    </>
                                )}
                            </button>
                        </div>

                        {/* Toggle Auth Mode */}
                        <div className="mt-8 text-center text-sm text-slate-500">
                            {authMode === 'login' ? (
                                <>
                                    New here?{' '}
                                    <button
                                        onClick={() => setAuthMode('signup')}
                                        className="text-teal-600 font-bold hover:underline"
                                    >
                                        Sign Up Free
                                    </button>
                                </>
                            ) : (
                                <>
                                    Already have an account?{' '}
                                    <button
                                        onClick={() => setAuthMode('login')}
                                        className="text-teal-600 font-bold hover:underline"
                                    >
                                        Sign In
                                    </button>
                                </>
                            )}
                        </div>

                        {/* Features */}
                        <div className="mt-8 pt-6 border-t border-gray-100">
                            <p className="text-[10px] text-slate-400 text-center uppercase tracking-wider mb-3">
                                What you get
                            </p>
                            <div className="flex justify-center gap-6 text-xs text-slate-500">
                                <div className="flex items-center gap-1.5">
                                    <div className="w-2 h-2 rounded-full bg-teal-400" />
                                    <span>AI Analysis</span>
                                </div>
                                <div className="flex items-center gap-1.5">
                                    <div className="w-2 h-2 rounded-full bg-pink-400" />
                                    <span>Watch Sync</span>
                                </div>
                                <div className="flex items-center gap-1.5">
                                    <div className="w-2 h-2 rounded-full bg-indigo-400" />
                                    <span>Visual Scan</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
// updated logic
// updated module
// updated middleware
// updated schema
// updated emitter
