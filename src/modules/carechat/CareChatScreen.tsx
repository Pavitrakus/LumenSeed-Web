// CareChat - AI Wellness Companion Module
import { useState, useRef, useEffect, useCallback } from 'react';
import {
    Send,
    Plus,
    Bot,
    User,
    Image as ImageIcon,
    Loader2,
    Sparkles,
    Phone,
    PhoneOff,
    Mic,
    MicOff
} from 'lucide-react';
import { marked } from 'marked';
import { streamAIResponse, generateSuggestions } from '../../services/aiService';
import type { AIMessage } from '../../services/aiService';
import { useHealthData } from '../../contexts/HealthDataContext';
import { useAuth } from '../../contexts/AuthContext';

interface ChatMessage {
    id: string;
    role: 'user' | 'assistant';
    content: string;
    imageUrl?: string;
    isStreaming?: boolean;
}

export function CareChatScreen() {
    const { userName } = useAuth();
    const { getHealthContext, addChatSession } = useHealthData();

    const [messages, setMessages] = useState<ChatMessage[]>([
        {
            id: '1',
            role: 'assistant',
            content: `Hi ${userName}! 👋 I'm CareChat, your AI health companion powered by Grok.\n\nI can help with:\n- 🩺 Symptom questions\n- 💤 Sleep advice\n- 🧘 Stress & wellness tips\n- 📊 Understanding your vitals\n- 💊 Medication reminders\n\nYou can even show me pictures! How can I help you today?`
        }
    ]);
    const [inputValue, setInputValue] = useState('');
    const [attachedImage, setAttachedImage] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [suggestions, setSuggestions] = useState<string[]>([]);

    const chatContainerRef = useRef<HTMLDivElement>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Live Call State
    const [isCallActive, setIsCallActive] = useState(false);
    const [isCallConnecting, setIsCallConnecting] = useState(false);
    const [callDuration, setCallDuration] = useState(0);
    const [isMuted, setIsMuted] = useState(false);
    const callIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

    // Generate suggestions on mount and when health context changes
    useEffect(() => {
        const healthContext = getHealthContext();
        const newSuggestions = generateSuggestions(healthContext);
        setSuggestions(newSuggestions);
    }, [getHealthContext]);

    // Auto-scroll to bottom
    useEffect(() => {
        if (chatContainerRef.current) {
            chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
        }
    }, [messages]);

    const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = () => setAttachedImage(reader.result as string);
            reader.readAsDataURL(file);
        }
    };

    const clearImage = () => {
        setAttachedImage(null);
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    const handleSend = useCallback(async () => {
        const text = inputValue.trim();
        if (!text && !attachedImage) return;

        const userMessage: ChatMessage = {
            id: Date.now().toString(),
            role: 'user',
            content: text || (attachedImage ? 'Analyze this image' : ''),
            imageUrl: attachedImage || undefined
        };

        setMessages(prev => [...prev, userMessage]);
        setInputValue('');
        clearImage();
        setIsLoading(true);

        // Create assistant placeholder
        const assistantId = (Date.now() + 1).toString();
        setMessages(prev => [...prev, {
            id: assistantId,
            role: 'assistant',
            content: '',
            isStreaming: true
        }]);

        // Build API messages
        const apiMessages: AIMessage[] = messages
            .filter(m => m.role !== 'assistant' || m.content)
            .map(m => ({
                role: m.role,
                content: m.imageUrl
                    ? [
                        { type: 'text', text: m.content },
                        { type: 'image_url', image_url: { url: m.imageUrl } }
                    ]
                    : m.content
            }));

        // Add current user message
        if (attachedImage) {
            apiMessages.push({
                role: 'user',
                content: [
                    { type: 'text', text: text || 'Analyze this image for any health concerns.' },
                    { type: 'image_url', image_url: { url: attachedImage } }
                ]
            });
        } else {
            apiMessages.push({ role: 'user', content: text });
        }

        const healthContext = getHealthContext();

        await streamAIResponse(apiMessages, healthContext, {
            onStream: (streamText) => {
                setMessages(prev => prev.map(m =>
                    m.id === assistantId ? { ...m, content: streamText } : m
                ));
            },
            onComplete: (finalText) => {
                setMessages(prev => prev.map(m =>
                    m.id === assistantId ? { ...m, content: finalText, isStreaming: false } : m
                ));
                setIsLoading(false);

                // Update suggestions after response
                const newSuggestions = generateSuggestions(healthContext);
                setSuggestions(newSuggestions);
            },
            onError: (error) => {
                setMessages(prev => prev.map(m =>
                    m.id === assistantId
                        ? { ...m, content: `Sorry, I encountered an error: ${error.message}. Please try again.`, isStreaming: false }
                        : m
                ));
                setIsLoading(false);
            }
        });
    }, [inputValue, attachedImage, messages, getHealthContext]);

    const handleNewChat = () => {
        // Save current session if it has messages
        if (messages.length > 1) {
            const firstUserMsg = messages.find(m => m.role === 'user');
            addChatSession({
                title: firstUserMsg?.content.substring(0, 30) + '...' || 'Chat Session',
                messages: messages.map(m => ({
                    id: m.id,
                    role: m.role,
                    content: m.content,
                    timestamp: new Date()
                })),
                createdAt: new Date()
            });
        }

        // Reset
        setMessages([{
            id: Date.now().toString(),
            role: 'assistant',
            content: `Fresh start! 🌟 What's on your mind, ${userName}?`
        }]);
    };

    const handleSuggestionClick = (suggestion: string) => {
        // Remove emoji prefix for cleaner input
        const cleanSuggestion = suggestion.replace(/^[\p{Emoji}\s]+/u, '').trim();
        setInputValue(cleanSuggestion);
    };

    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    // Live Call Functions
    const startCall = () => {
        setIsCallConnecting(true);
        // Simulate connection delay
        setTimeout(() => {
            setIsCallConnecting(false);
            setIsCallActive(true);
            setCallDuration(0);
            // Start timer
            callIntervalRef.current = setInterval(() => {
                setCallDuration(prev => prev + 1);
            }, 1000);
        }, 2000);
    };

    const endCall = () => {
        setIsCallActive(false);
        setIsCallConnecting(false);
        setCallDuration(0);
        setIsMuted(false);
        if (callIntervalRef.current) {
            clearInterval(callIntervalRef.current);
            callIntervalRef.current = null;
        }
    };

    const toggleMute = () => {
        setIsMuted(prev => !prev);
    };

    const formatCallDuration = (seconds: number) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    return (
        <section className="h-full flex flex-col glass-panel rounded-[2.5rem] overflow-hidden animate-pop-in shadow-2xl relative">

            {/* Header */}
            <div className="p-4 md:p-6 border-b border-white/50 bg-white/40 backdrop-blur-md sticky top-0 z-20 flex justify-between items-center">
                <div className="flex items-center gap-4">
                    <div className="relative">
                        <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-pink-400 to-rose-400 text-white flex items-center justify-center shadow-lg shadow-pink-400/30 animate-float">
                            <Bot className="w-6 h-6" />
                        </div>
                        <span className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-400 border-4 border-white rounded-full" />
                    </div>
                    <div>
                        <h2 className="font-bold text-lg text-slate-800">CareChat</h2>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    {/* Live Call Button */}
                    <button
                        onClick={startCall}
                        disabled={isCallActive || isCallConnecting}
                        className="w-10 h-10 rounded-xl bg-gradient-to-tr from-green-400 to-emerald-500 text-white hover:shadow-lg hover:shadow-green-400/30 transition flex items-center justify-center shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                        title="Start Live Call"
                    >
                        <Phone className="w-5 h-5" />
                    </button>
                    <button
                        onClick={handleNewChat}
                        className="w-10 h-10 rounded-xl bg-white border border-gray-200 text-slate-600 hover:bg-teal-50 hover:text-teal-600 transition flex items-center justify-center shadow-sm"
                        title="New Chat"
                    >
                        <Plus className="w-5 h-5" />
                    </button>
                </div>
            </div>

            {/* Live Call Modal */}
            {(isCallActive || isCallConnecting) && (
                <div className="absolute inset-0 bg-gradient-to-br from-slate-900/95 via-slate-800/95 to-slate-900/95 backdrop-blur-xl z-50 flex flex-col items-center justify-center animate-pop-in">
                    {/* Background Particles */}
                    <div className="absolute inset-0 overflow-hidden pointer-events-none">
                        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-pink-500/20 rounded-full blur-3xl animate-pulse" />
                        <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-teal-500/20 rounded-full blur-3xl animate-pulse animation-delay-2000" />
                    </div>

                    {/* Call Content */}
                    <div className="relative z-10 text-center">
                        {/* AI Avatar */}
                        <div className="relative mx-auto mb-8">
                            <div className={`w-32 h-32 rounded-full bg-gradient-to-tr from-pink-400 to-rose-400 flex items-center justify-center shadow-2xl shadow-pink-500/40 ${isCallActive ? 'animate-pulse' : ''}`}>
                                <Bot className="w-16 h-16 text-white" />
                            </div>
                            {isCallActive && (
                                <div className="absolute -inset-4 rounded-full border-4 border-pink-400/30 animate-ping" />
                            )}
                        </div>

                        {/* Status */}
                        <h3 className="text-2xl font-bold text-white mb-2">CareChat AI</h3>
                        <p className="text-slate-400 mb-6">
                            {isCallConnecting ? 'Connecting...' : `In Call • ${formatCallDuration(callDuration)}`}
                        </p>

                        {/* Waveform Animation */}
                        {isCallActive && (
                            <div className="flex items-center justify-center gap-1 mb-8 h-12">
                                {[...Array(20)].map((_, i) => (
                                    <div
                                        key={i}
                                        className="w-1 bg-gradient-to-t from-pink-400 to-teal-400 rounded-full animate-pulse"
                                        style={{
                                            height: `${Math.random() * 100}%`,
                                            animationDelay: `${i * 50}ms`,
                                            animationDuration: `${300 + Math.random() * 200}ms`
                                        }}
                                    />
                                ))}
                            </div>
                        )}

                        {isCallConnecting && (
                            <div className="mb-8">
                                <Loader2 className="w-8 h-8 text-pink-400 animate-spin mx-auto" />
                            </div>
                        )}

                        {/* Call Controls */}
                        <div className="flex items-center justify-center gap-4">
                            {isCallActive && (
                                <button
                                    onClick={toggleMute}
                                    className={`w-14 h-14 rounded-full flex items-center justify-center transition shadow-lg ${isMuted
                                        ? 'bg-red-500 text-white'
                                        : 'bg-white/10 text-white hover:bg-white/20'
                                        }`}
                                    title={isMuted ? 'Unmute' : 'Mute'}
                                >
                                    {isMuted ? <MicOff className="w-6 h-6" /> : <Mic className="w-6 h-6" />}
                                </button>
                            )}
                            <button
                                onClick={endCall}
                                className="w-16 h-16 rounded-full bg-red-500 hover:bg-red-600 text-white flex items-center justify-center transition shadow-lg shadow-red-500/40 hover:scale-110"
                                title="End Call"
                            >
                                <PhoneOff className="w-7 h-7" />
                            </button>
                        </div>

                        {/* AI Response Text */}
                        {isCallActive && (
                            <p className="mt-8 text-slate-300 text-sm max-w-xs mx-auto italic animate-pulse">
                                "I'm listening to your health concerns..."
                            </p>
                        )}
                    </div>
                </div>
            )}

            {/* Messages */}
            <div
                ref={chatContainerRef}
                className="flex-1 overflow-y-auto p-4 md:p-8 space-y-6 scroll-smooth"
            >
                {messages.map((message) => (
                    <div
                        key={message.id}
                        className={`flex gap-3 ${message.role === 'user' ? 'flex-row-reverse' : ''} animate-pop-in items-end`}
                    >
                        <div className={`w-8 h-8 rounded-full flex-shrink-0 flex items-center justify-center text-xs shadow-sm ${message.role === 'user'
                            ? 'bg-slate-200 text-slate-500'
                            : 'bg-pink-100 text-pink-500'
                            }`}>
                            {message.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                        </div>
                        <div className={`max-w-[85%] ${message.role === 'user'
                            ? 'bg-gradient-to-tr from-slate-700 to-slate-800 text-white rounded-[1.5rem] rounded-br-none'
                            : 'bg-white rounded-[1.5rem] rounded-bl-none border border-gray-100'
                            } p-4 shadow-sm`}>
                            {message.imageUrl && (
                                <img
                                    src={message.imageUrl}
                                    alt="Attached"
                                    className="w-32 h-32 object-cover rounded-lg mb-2 border border-white/20"
                                />
                            )}
                            {message.isStreaming && !message.content ? (
                                <div className="flex items-center gap-2 text-pink-500">
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                    <span className="text-sm">Thinking...</span>
                                </div>
                            ) : (
                                <div
                                    className={`markdown-body text-sm ${message.role === 'user' ? '' : 'text-slate-700'} leading-relaxed`}
                                    dangerouslySetInnerHTML={{ __html: marked(message.content) }}
                                />
                            )}
                        </div>
                    </div>
                ))}
            </div>

            {/* Suggestion Chips */}
            {suggestions.length > 0 && !isLoading && (
                <div className="px-4 md:px-8 pb-2">
                    <div className="flex items-center gap-2 mb-2">
                        <Sparkles className="w-3 h-3 text-teal-500" />
                        <span className="text-[10px] text-slate-400 uppercase tracking-wider font-bold">Suggestions</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        {suggestions.slice(0, 4).map((suggestion, i) => (
                            <button
                                key={i}
                                onClick={() => handleSuggestionClick(suggestion)}
                                className="px-3 py-1.5 bg-white/80 border border-teal-100 rounded-full text-xs text-teal-700 hover:bg-teal-50 hover:border-teal-200 transition truncate max-w-[200px]"
                            >
                                {suggestion}
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {/* Input Area */}
            <div className="p-4 bg-white/60 border-t border-white backdrop-blur-md relative z-30">

                {/* Image Preview */}
                {attachedImage && (
                    <div className="mb-2 px-4">
                        <div className="inline-flex items-center gap-2 bg-white border border-gray-200 rounded-xl p-2 pr-3 shadow-sm">
                            <img src={attachedImage} alt="Preview" className="w-10 h-10 rounded-lg object-cover" />
                            <div className="text-xs">
                                <p className="font-bold text-slate-700">Image attached</p>
                                <button onClick={clearImage} className="text-red-500 hover:underline text-[10px]">
                                    Remove
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                <div className="relative flex items-center gap-3 max-w-4xl mx-auto bg-white p-2 pr-2 rounded-full shadow-lg shadow-slate-200/50 border border-gray-100">
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleImageSelect}
                        className="hidden"
                    />

                    <button
                        onClick={() => fileInputRef.current?.click()}
                        className="w-10 h-10 rounded-full text-gray-400 hover:text-teal-600 hover:bg-teal-50 transition-colors flex items-center justify-center flex-shrink-0"
                        title="Attach Image"
                    >
                        <ImageIcon className="w-5 h-5" />
                    </button>

                    <input
                        type="text"
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="Type your health query..."
                        className="flex-1 bg-transparent border-none text-sm focus:ring-0 focus:outline-none text-slate-700 placeholder-slate-400 font-medium pl-2 min-w-0"
                        disabled={isLoading}
                    />

                    <button
                        onClick={handleSend}
                        disabled={isLoading || (!inputValue.trim() && !attachedImage)}
                        className="w-10 h-10 rounded-full bg-gradient-to-tr from-teal-500 to-teal-400 text-white hover:shadow-lg hover:shadow-teal-500/30 transition-all flex items-center justify-center transform hover:scale-110 active:scale-90 flex-shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {isLoading ? (
                            <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                            <Send className="w-4 h-4" />
                        )}
                    </button>
                </div>
            </div>
        </section>
    );
}
// updated controller
// updated provider
// updated route
// updated binding
// updated schema
// updated binding
// updated provider
// updated controller
// updated render
// updated factory
// updated binding
// updated state
// updated route
