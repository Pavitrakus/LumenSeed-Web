// LandingPage - Premium editorial design with detailed content for LumenSeed AI
import { useState, useEffect } from 'react';
import { Heart, Play, ChevronDown, ArrowRight, Menu, X } from 'lucide-react';

interface LandingPageProps {
    onGetStarted: () => void;
}

export function LandingPage({ onGetStarted }: LandingPageProps) {
    const [isScrolled, setIsScrolled] = useState(false);
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

    useEffect(() => {
        const handleScroll = () => setIsScrolled(window.scrollY > 50);
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    const scrollToSection = (id: string) => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
        setMobileMenuOpen(false);
    };

    return (
        <div className="min-h-screen bg-[#0a0f1a] text-white">
            {/* Navbar */}
            <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${isScrolled ? 'bg-[#0a0f1a]/90 backdrop-blur-xl border-b border-white/5' : ''}`}>
                <div className="max-w-7xl mx-auto px-6 py-5 flex items-center justify-between">
                    <button onClick={() => scrollToSection('hero')} className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-teal-400 to-cyan-500 flex items-center justify-center">
                            <Heart className="w-4 h-4 text-white" fill="currentColor" />
                        </div>
                        <span className="text-lg font-semibold tracking-tight">LumenSeed<span className="text-teal-400">AI</span></span>
                    </button>

                    <div className="hidden md:flex items-center gap-8">
                        {['About', 'Features', 'Technology', 'Ethics', 'Contact'].map(item => (
                            <button key={item} onClick={() => scrollToSection(item.toLowerCase())} className="text-sm text-white/60 hover:text-white transition-colors">
                                {item}
                            </button>
                        ))}
                        <button onClick={onGetStarted} className="px-5 py-2.5 bg-white text-[#0a0f1a] rounded-full text-sm font-semibold hover:bg-white/90 transition-colors">
                            Get Started
                        </button>
                    </div>

                    <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="md:hidden p-2">
                        {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
                    </button>
                </div>

                {mobileMenuOpen && (
                    <div className="md:hidden bg-[#0a0f1a] border-t border-white/5 p-6 space-y-4">
                        {['About', 'Features', 'Technology', 'Ethics', 'Contact'].map(item => (
                            <button key={item} onClick={() => scrollToSection(item.toLowerCase())} className="block w-full text-left py-2 text-white/70">
                                {item}
                            </button>
                        ))}
                        <button onClick={onGetStarted} className="w-full py-3 bg-white text-[#0a0f1a] rounded-xl font-semibold mt-4">
                            Get Started
                        </button>
                    </div>
                )}
            </nav>

            {/* Hero */}
            <section id="hero" className="relative min-h-screen flex items-center justify-center overflow-hidden">
                <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: 'url(/landing-bg.jpg)' }} />
                <div className="absolute inset-0 bg-gradient-to-b from-[#0a0f1a]/80 via-[#0a0f1a]/60 to-[#0a0f1a]" />

                <div className="relative z-10 max-w-4xl mx-auto px-6 text-center pt-20">
                    <p className="text-teal-400 text-sm font-medium tracking-widest uppercase mb-6">3rd Generation Healthcare AI</p>

                    <h1 className="text-5xl md:text-7xl lg:text-8xl font-light leading-[1.1] mb-8">
                        Your health is in
                        <br />
                        <span className="font-normal bg-gradient-to-r from-teal-300 via-cyan-300 to-teal-300 bg-clip-text text-transparent">good hands</span>
                    </h1>

                    <p className="text-lg md:text-xl text-white/50 max-w-2xl mx-auto mb-12 font-light leading-relaxed">
                        Generative AI and Large Language Models transforming healthcare — making it smarter,
                        more efficient, and accessible to everyone: doctors, nurses, patients, and researchers.
                    </p>

                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        <button onClick={onGetStarted} className="group px-8 py-4 bg-white text-[#0a0f1a] rounded-full font-semibold hover:bg-white/90 transition-all flex items-center justify-center gap-2">
                            Try LumenSeed AI
                            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                        </button>
                        <a href="https://drive.google.com/drive/u/0/folders/1f1qO0WBWMDkq3FYT_UeIFRmJa4YWwZ9t" target="_blank" rel="noopener noreferrer" className="px-8 py-4 bg-white/5 border border-white/10 rounded-full font-medium hover:bg-white/10 transition-all flex items-center justify-center gap-2">
                            <Play className="w-4 h-4" />
                            Watch Demo
                        </a>
                    </div>
                </div>

                <button onClick={() => scrollToSection('about')} className="absolute bottom-12 left-1/2 -translate-x-1/2 animate-bounce">
                    <ChevronDown className="w-6 h-6 text-white/30" />
                </button>
            </section>

            {/* About - Detailed */}
            <section id="about" className="py-32 px-6">
                <div className="max-w-5xl mx-auto">
                    <p className="text-teal-400 text-sm font-medium tracking-widest uppercase mb-4">What We're Building</p>
                    <h2 className="text-4xl md:text-5xl font-light leading-tight mb-12">
                        The future of <span className="text-white/40">medical intelligence</span>
                    </h2>

                    <div className="space-y-8 text-lg text-white/60 leading-relaxed">
                        <p>
                            <span className="text-white font-medium">LumenSeed AI</span> is a comprehensive healthcare platform powered by
                            Generative AI and Large Language Models (LLMs). We're building tools that transform how healthcare
                            professionals work and how patients access medical information.
                        </p>

                        <p>
                            Healthcare professionals are often overwhelmed by the sheer volume of patient data — medical histories,
                            radiology reports, test results, and clinical notes. Our AI processes this complexity and delivers
                            <span className="text-white"> clear, actionable insights in seconds</span>.
                        </p>

                        <p>
                            With a large portion of the population unable to access specialized medical advice easily,
                            LumenSeed bridges this gap by providing <span className="text-white">24/7 medical information</span> tailored
                            to individual patient needs — making healthcare truly accessible to everyone.
                        </p>
                    </div>

                    <div className="grid md:grid-cols-3 gap-8 mt-16">
                        {[
                            { value: '24/7', label: 'Always Available' },
                            { value: '98%', label: 'Accuracy Rate' },
                            { value: '<3s', label: 'Response Time' },
                        ].map((stat, i) => (
                            <div key={i} className="text-center py-8 border border-white/5 rounded-2xl">
                                <div className="text-4xl font-light text-teal-400 mb-2">{stat.value}</div>
                                <p className="text-white/40 text-sm">{stat.label}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Features - Detailed */}
            <section id="features" className="py-32 px-6 bg-gradient-to-b from-transparent via-white/[0.02] to-transparent">
                <div className="max-w-5xl mx-auto">
                    <p className="text-cyan-400 text-sm font-medium tracking-widest uppercase mb-4">Core Capabilities</p>
                    <h2 className="text-4xl md:text-5xl font-light mb-16">What LumenSeed AI Does</h2>

                    <div className="space-y-16">
                        {/* Feature 1 */}
                        <div className="grid md:grid-cols-2 gap-8 items-start">
                            <div>
                                <span className="text-white/20 text-sm font-mono">01</span>
                                <h3 className="text-2xl font-medium mt-2 mb-4">Medical Report Summarization</h3>
                            </div>
                            <div className="text-white/50 leading-relaxed">
                                <p className="mb-4">
                                    Healthcare professionals are often overwhelmed by patient data — medical histories, radiology reports,
                                    test results, and clinical notes. Our AI transforms complex medical data into
                                    <span className="text-white"> clear, actionable summaries</span>.
                                </p>
                                <p>
                                    Instead of spending hours reading through documentation, doctors get instant insights
                                    highlighting key findings, abnormalities, and recommended actions.
                                </p>
                            </div>
                        </div>

                        <div className="border-t border-white/5" />

                        {/* Feature 2 */}
                        <div className="grid md:grid-cols-2 gap-8 items-start">
                            <div>
                                <span className="text-white/20 text-sm font-mono">02</span>
                                <h3 className="text-2xl font-medium mt-2 mb-4">Clinical Decision Support</h3>
                            </div>
                            <div className="text-white/50 leading-relaxed">
                                <p className="mb-4">
                                    By analyzing large datasets — patient records, lab results, and medical literature —
                                    our AI provides doctors with <span className="text-white">personalized treatment recommendations</span>.
                                </p>
                                <p>
                                    The system considers patient history, current symptoms, drug interactions, and the latest
                                    research to suggest optimal treatment pathways.
                                </p>
                            </div>
                        </div>

                        <div className="border-t border-white/5" />

                        {/* Feature 3 */}
                        <div className="grid md:grid-cols-2 gap-8 items-start">
                            <div>
                                <span className="text-white/20 text-sm font-mono">03</span>
                                <h3 className="text-2xl font-medium mt-2 mb-4">Patient Education & Accessibility</h3>
                            </div>
                            <div className="text-white/50 leading-relaxed">
                                <p className="mb-4">
                                    Many people cannot easily access specialized medical advice. LumenSeed bridges this gap
                                    with <span className="text-white">24/7 medical information</span> tailored to patient needs.
                                </p>
                                <p>
                                    Patients can ask questions about their conditions, medications, and treatment options
                                    in plain language and receive accurate, understandable responses.
                                </p>
                            </div>
                        </div>

                        <div className="border-t border-white/5" />

                        {/* Feature 4 */}
                        <div className="grid md:grid-cols-2 gap-8 items-start">
                            <div>
                                <span className="text-white/20 text-sm font-mono">04</span>
                                <h3 className="text-2xl font-medium mt-2 mb-4">Healthcare Efficiency</h3>
                            </div>
                            <div className="text-white/50 leading-relaxed">
                                <p className="mb-4">
                                    Integration of Generative AI leads to <span className="text-white">improved efficiency and
                                        significant reduction in administrative burden</span>.
                                </p>
                                <p>
                                    From automated documentation to intelligent scheduling, our AI handles the repetitive
                                    tasks so healthcare professionals can focus on what matters most: patient care.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Demo Section */}
            <section className="py-32 px-6 relative overflow-hidden">
                <div className="absolute inset-0 bg-cover bg-center opacity-10" style={{ backgroundImage: 'url(/landing-bg.jpg)' }} />
                <div className="max-w-4xl mx-auto text-center relative z-10">
                    <p className="text-purple-400 text-sm font-medium tracking-widest uppercase mb-4">Live Demonstration</p>
                    <h2 className="text-4xl md:text-5xl font-light mb-6">See it in action</h2>
                    <p className="text-white/40 text-lg mb-10 max-w-2xl mx-auto leading-relaxed">
                        Watch a live demo showing exactly how our AI interprets and improves healthcare technology.
                        See real-time medical report analysis, clinical recommendations, and patient interactions.
                    </p>
                    <a href="https://drive.google.com/drive/u/0/folders/1f1qO0WBWMDkq3FYT_UeIFRmJa4YWwZ9t" target="_blank" rel="noopener noreferrer"
                        className="inline-flex items-center gap-3 px-8 py-4 bg-white text-[#0a0f1a] rounded-full font-semibold hover:bg-white/90 transition-all">
                        <Play className="w-5 h-5" />
                        Watch Demo Video
                    </a>
                </div>
            </section>

            {/* Technology - Detailed */}
            <section id="technology" className="py-32 px-6">
                <div className="max-w-5xl mx-auto">
                    <p className="text-blue-400 text-sm font-medium tracking-widest uppercase mb-4">Under The Hood</p>
                    <h2 className="text-4xl md:text-5xl font-light mb-6">How It Works</h2>
                    <p className="text-white/50 text-lg mb-16 max-w-3xl leading-relaxed">
                        Now that you've seen the potential, let's explore how the underlying models work to generate
                        insights and predictions.
                    </p>

                    <div className="space-y-16">
                        {/* Tech 1 */}
                        <div className="grid md:grid-cols-3 gap-8">
                            <div className="md:col-span-1">
                                <p className="text-xs text-teal-400 uppercase tracking-widest mb-2">Language & Voice</p>
                                <h3 className="text-2xl font-medium">Grok AI (LLM)</h3>
                            </div>
                            <div className="md:col-span-2 text-white/50 leading-relaxed space-y-4">
                                <p>
                                    The core of text-based predictions — summarizing medical reports, answering patient queries,
                                    providing health insights — comes from <span className="text-white">Grok AI</span>, a powerful Large Language Model.
                                </p>
                                <p>
                                    When a user inputs a question or medical report, Grok processes the text and identifies key terms
                                    and relationships. It generates contextually relevant answers based on extensive healthcare training data.
                                </p>
                                <p>
                                    For voice interactions, Grok handles real-time speech processing, enabling natural
                                    conversations between patients and the AI system.
                                </p>
                            </div>
                        </div>

                        <div className="border-t border-white/5" />

                        {/* Tech 2 */}
                        <div className="grid md:grid-cols-3 gap-8">
                            <div className="md:col-span-1">
                                <p className="text-xs text-cyan-400 uppercase tracking-widest mb-2">Pattern Recognition</p>
                                <h3 className="text-2xl font-medium">Artificial Neural Networks</h3>
                            </div>
                            <div className="md:col-span-2 text-white/50 leading-relaxed space-y-4">
                                <p>
                                    To fine-tune AI for healthcare-specific tasks, we use <span className="text-white">Artificial Neural Networks (ANNs)</span> —
                                    models inspired by the human brain, made up of layers of interconnected nodes that process information.
                                </p>
                                <p>
                                    The input text passes through the network, where each layer analyzes relationships between words,
                                    sentences, and medical terms. The model learns to identify patterns such as the relationship
                                    between symptoms and diseases.
                                </p>
                                <p>
                                    Training involves exposing the model to vast datasets of medical texts, allowing it to
                                    predict outcomes like summarizing reports or answering healthcare questions accurately.
                                </p>
                            </div>
                        </div>

                        <div className="border-t border-white/5" />

                        {/* Tech 3 */}
                        <div className="grid md:grid-cols-3 gap-8">
                            <div className="md:col-span-1">
                                <p className="text-xs text-purple-400 uppercase tracking-widest mb-2">Medical Imaging</p>
                                <h3 className="text-2xl font-medium">NVIDIA NeMoTRON Nano</h3>
                            </div>
                            <div className="md:col-span-2 text-white/50 leading-relaxed space-y-4">
                                <p>
                                    For image-based tasks like analyzing medical images for diagnoses, we use
                                    <span className="text-white"> NVIDIA NeMoTRON Nano 12V2 L</span> model.
                                </p>
                                <p>
                                    This model processes X-rays, MRIs, and CT scans through a specialized
                                    <span className="text-white"> Convolutional Neural Network (CNN)</span> designed for recognizing patterns in visual data.
                                </p>
                                <p>
                                    Images pass through multiple CNN layers, each detecting different features — edges, shapes, textures.
                                    The model identifies complex features like tumors, fractures, or abnormalities, providing
                                    insights that assist doctors in faster, more accurate diagnoses.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Ethics - Detailed */}
            <section id="ethics" className="py-32 px-6 border-t border-white/5">
                <div className="max-w-5xl mx-auto">
                    <p className="text-emerald-400 text-sm font-medium tracking-widest uppercase mb-4">Ethical Framework</p>
                    <h2 className="text-4xl md:text-5xl font-light mb-6">Built with Trust & Safety</h2>
                    <p className="text-white/50 text-lg mb-16 max-w-3xl leading-relaxed">
                        We prioritize patient privacy, fairness, and transparency in every aspect of our AI development.
                    </p>

                    <div className="grid md:grid-cols-2 gap-x-16 gap-y-12">
                        {[
                            {
                                title: 'Privacy & Data Security',
                                desc: 'All patient data is anonymized and encrypted using latest standards. We comply with HIPAA and GDPR regulations to ensure patient privacy is maintained at all times.'
                            },
                            {
                                title: 'Bias & Fairness',
                                desc: 'Training data comes from diverse sources representing various demographics. Regular bias audits ensure the model doesn\'t favor one group over another.'
                            },
                            {
                                title: 'Transparency & Explainability',
                                desc: 'When the model generates a diagnosis, it provides the rationale — showing which factors influenced the output. No black box decisions.'
                            },
                            {
                                title: 'Accountability',
                                desc: 'The AI is a support tool, not a decision-maker. Healthcare professionals remain responsible for final decisions. Clear accountability at every step.'
                            },
                            {
                                title: 'Informed Consent',
                                desc: 'Patients are informed about how AI is used in their care. Explicit consent is obtained before any data is analyzed by the model.'
                            },
                            {
                                title: 'Human-Centered Design',
                                desc: 'AI assists doctors, nurses, and clinicians by providing insights and real-time data. The final decision always lies with the human professional.'
                            }
                        ].map((item, i) => (
                            <div key={i} className="space-y-3">
                                <h3 className="text-lg font-medium text-white">{item.title}</h3>
                                <p className="text-white/40 leading-relaxed">{item.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Documentary */}
            <section className="py-32 px-6 bg-gradient-to-b from-transparent via-white/[0.02] to-transparent">
                <div className="max-w-4xl mx-auto text-center">
                    <p className="text-pink-400 text-sm font-medium tracking-widest uppercase mb-4">Documentary Series</p>
                    <h2 className="text-4xl md:text-5xl font-light mb-6">Watch our story</h2>
                    <p className="text-white/40 text-lg mb-10 max-w-2xl mx-auto leading-relaxed">
                        From transforming medical reports into actionable summaries to offering immediate, reliable health
                        information — explore how generative AI and LLMs are changing the landscape of healthcare.
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        <a href="https://drive.google.com/drive/u/0/folders/1f1qO0WBWMDkq3FYT_UeIFRmJa4YWwZ9t" target="_blank" rel="noopener noreferrer"
                            className="px-8 py-4 bg-white text-[#0a0f1a] rounded-full font-semibold hover:bg-white/90 transition-all flex items-center justify-center gap-2">
                            <Play className="w-5 h-5" />
                            From Beginning
                        </a>
                        <a href="https://drive.google.com/drive/u/0/folders/1f1qO0WBWMDkq3FYT_UeIFRmJa4YWwZ9t" target="_blank" rel="noopener noreferrer"
                            className="px-8 py-4 bg-white/5 border border-white/10 rounded-full font-medium hover:bg-white/10 transition-all">
                            Go to Series
                        </a>
                    </div>
                </div>
            </section>

            {/* Contact */}
            <section id="contact" className="py-32 px-6">
                <div className="max-w-xl mx-auto text-center">
                    <p className="text-violet-400 text-sm font-medium tracking-widest uppercase mb-4">Contact</p>
                    <h2 className="text-4xl font-light mb-12">Get in touch</h2>

                    <form className="space-y-4" onSubmit={e => e.preventDefault()}>
                        <input type="text" placeholder="Name" className="w-full px-6 py-4 bg-white/5 border border-white/10 rounded-xl text-white placeholder-white/30 focus:border-white/20 focus:outline-none transition-colors" />
                        <input type="email" placeholder="Email" className="w-full px-6 py-4 bg-white/5 border border-white/10 rounded-xl text-white placeholder-white/30 focus:border-white/20 focus:outline-none transition-colors" />
                        <textarea rows={4} placeholder="Message" className="w-full px-6 py-4 bg-white/5 border border-white/10 rounded-xl text-white placeholder-white/30 focus:border-white/20 focus:outline-none transition-colors resize-none" />
                        <button type="submit" className="w-full py-4 bg-white text-[#0a0f1a] rounded-xl font-semibold hover:bg-white/90 transition-colors">
                            Send Message
                        </button>
                    </form>
                </div>
            </section>

            {/* Footer */}
            <footer className="py-12 px-6 border-t border-white/5">
                <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
                    <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-teal-400 to-cyan-500 flex items-center justify-center">
                            <Heart className="w-3.5 h-3.5 text-white" fill="currentColor" />
                        </div>
                        <span className="font-medium">LumenSeed<span className="text-teal-400">AI</span></span>
                    </div>
                    <p className="text-white/30 text-sm">© 2026 LumenSeed AI. All rights reserved.</p>
                </div>
            </footer>
        </div>
    );
}
// updated validator
// updated dispatcher
// updated listener
// updated module
// updated emitter
// updated factory
// updated dispatcher
// updated model
// updated component
