// BetaAccessPage - Clean beta access form with proper navigation
import { useState } from 'react';
import { Heart, ArrowRight, Loader2, ArrowLeft, CheckCircle } from 'lucide-react';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../config/firebase';

interface BetaAccessPageProps {
    onComplete: () => void;
    onBack: () => void;
}

export function BetaAccessPage({ onComplete, onBack }: BetaAccessPageProps) {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        organization: '',
        role: '',
        reason: '',
    });
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.name || !formData.email || !formData.reason) return;

        setIsSubmitting(true);

        // Save to localStorage first to ensure navigation works
        localStorage.setItem('lumenseed_beta_requested', 'true');

        try {
            // Try to save to Firebase (optional - don't block on failure)
            await addDoc(collection(db, 'beta_access_requests'), {
                ...formData,
                createdAt: serverTimestamp(),
                status: 'pending',
            });
        } catch (error) {
            console.log('Firebase save skipped:', error);
        }

        setIsSuccess(true);

        // Navigate to login after brief success message
        setTimeout(() => {
            onComplete();
        }, 1500);
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    // Skip beta form option
    const handleSkip = () => {
        localStorage.setItem('lumenseed_beta_requested', 'true');
        onComplete();
    };

    if (isSuccess) {
        return (
            <div className="min-h-screen bg-[#0a0f1a] flex items-center justify-center p-6">
                <div className="text-center">
                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-teal-400 to-cyan-500 flex items-center justify-center mx-auto mb-6">
                        <CheckCircle className="w-8 h-8 text-white" />
                    </div>
                    <h2 className="text-2xl font-light text-white mb-2">You're in!</h2>
                    <p className="text-white/40 mb-6">Taking you to login...</p>
                    <div className="w-32 h-1 bg-white/10 rounded-full mx-auto overflow-hidden">
                        <div className="h-full bg-teal-400 animate-pulse" style={{ width: '100%' }} />
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#0a0f1a] text-white">
            {/* Header */}
            <header className="py-6 px-6">
                <div className="max-w-6xl mx-auto flex items-center justify-between">
                    <button onClick={onBack} className="flex items-center gap-2.5 group">
                        <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-teal-400 to-cyan-500 flex items-center justify-center">
                            <Heart className="w-4 h-4 text-white" fill="currentColor" />
                        </div>
                        <span className="text-lg font-semibold tracking-tight">LumenSeed<span className="text-teal-400">AI</span></span>
                    </button>
                    <button onClick={onBack} className="text-white/40 hover:text-white transition-colors flex items-center gap-2 text-sm">
                        <ArrowLeft className="w-4 h-4" />
                        Back to Home
                    </button>
                </div>
            </header>

            {/* Content */}
            <main className="py-12 px-6">
                <div className="max-w-4xl mx-auto">
                    <div className="grid lg:grid-cols-2 gap-16 items-start">
                        {/* Left */}
                        <div>
                            <div className="inline-block px-3 py-1.5 border border-amber-500/30 rounded-full text-amber-400 text-xs uppercase tracking-widest mb-6">
                                Beta Program
                            </div>

                            <h1 className="text-4xl md:text-5xl font-light leading-tight mb-6">
                                We're in<br />
                                <span className="text-white/40">development</span>
                            </h1>

                            <p className="text-lg text-white/50 leading-relaxed mb-8">
                                LumenSeed AI is currently in private beta testing phase. Request access to be
                                among the first to experience the future of AI-powered healthcare.
                            </p>

                            <div className="space-y-4 text-white/50 mb-10">
                                <p><span className="text-white">✓ Early Access</span> — Use new features before public release</p>
                                <p><span className="text-white">✓ Shape Development</span> — Your feedback guides our roadmap</p>
                                <p><span className="text-white">✓ Priority Support</span> — Direct line to our team</p>
                            </div>

                            <button
                                onClick={handleSkip}
                                className="text-sm text-white/30 hover:text-white/60 transition-colors underline underline-offset-4"
                            >
                                Skip for now →
                            </button>
                        </div>

                        {/* Right - Form */}
                        <div className="p-8 border border-white/10 rounded-2xl bg-white/[0.02]">
                            <h2 className="text-xl font-medium mb-2">Request Access</h2>
                            <p className="text-white/40 text-sm mb-6">Tell us about yourself</p>

                            <form onSubmit={handleSubmit} className="space-y-4">
                                <div>
                                    <label className="block text-xs text-white/40 uppercase tracking-widest mb-2">Name *</label>
                                    <input
                                        type="text"
                                        name="name"
                                        value={formData.name}
                                        onChange={handleChange}
                                        required
                                        className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-white/20 focus:border-teal-500/50 focus:outline-none transition-colors"
                                        placeholder="Your full name"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs text-white/40 uppercase tracking-widest mb-2">Email *</label>
                                    <input
                                        type="email"
                                        name="email"
                                        value={formData.email}
                                        onChange={handleChange}
                                        required
                                        className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-white/20 focus:border-teal-500/50 focus:outline-none transition-colors"
                                        placeholder="you@example.com"
                                    />
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div>
                                        <label className="block text-xs text-white/40 uppercase tracking-widest mb-2">Organization</label>
                                        <input
                                            type="text"
                                            name="organization"
                                            value={formData.organization}
                                            onChange={handleChange}
                                            className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-white/20 focus:border-teal-500/50 focus:outline-none transition-colors"
                                            placeholder="Company"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs text-white/40 uppercase tracking-widest mb-2">Role</label>
                                        <select
                                            name="role"
                                            value={formData.role}
                                            onChange={handleChange}
                                            className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white focus:border-teal-500/50 focus:outline-none transition-colors"
                                        >
                                            <option value="" className="bg-[#0a0f1a]">Select</option>
                                            <option value="doctor" className="bg-[#0a0f1a]">Doctor</option>
                                            <option value="nurse" className="bg-[#0a0f1a]">Nurse</option>
                                            <option value="researcher" className="bg-[#0a0f1a]">Researcher</option>
                                            <option value="patient" className="bg-[#0a0f1a]">Patient</option>
                                            <option value="student" className="bg-[#0a0f1a]">Student</option>
                                            <option value="other" className="bg-[#0a0f1a]">Other</option>
                                        </select>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-xs text-white/40 uppercase tracking-widest mb-2">Why interested? *</label>
                                    <textarea
                                        name="reason"
                                        value={formData.reason}
                                        onChange={handleChange}
                                        required
                                        rows={3}
                                        className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-white/20 focus:border-teal-500/50 focus:outline-none transition-colors resize-none"
                                        placeholder="How do you plan to use LumenSeed AI?"
                                    />
                                </div>

                                <button
                                    type="submit"
                                    disabled={isSubmitting}
                                    className="w-full py-4 bg-gradient-to-r from-teal-500 to-cyan-500 text-white rounded-xl font-semibold hover:opacity-90 transition-all disabled:opacity-50 flex items-center justify-center gap-2 mt-6 shadow-lg shadow-teal-500/20"
                                >
                                    {isSubmitting ? (
                                        <>
                                            <Loader2 className="w-4 h-4 animate-spin" />
                                            Submitting...
                                        </>
                                    ) : (
                                        <>
                                            Request Access
                                            <ArrowRight className="w-4 h-4" />
                                        </>
                                    )}
                                </button>
                            </form>

                            <p className="mt-6 text-center text-xs text-white/20">
                                By submitting, you agree to our terms and privacy policy.
                            </p>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
// updated module
// updated config
// updated middleware
// updated config
// updated provider
// updated dispatcher
// updated schema
// updated view
// updated config
// updated listener
// updated validator
// updated query
