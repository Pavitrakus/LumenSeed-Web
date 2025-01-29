// AI Service - OpenRouter API with streaming and health-only filtering
const API_KEY = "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";
const API_URL = "https://openrouter.ai/api/v1/chat/completions";
const MODEL = "x-ai/grok-4.1-fast";

export interface AIMessage {
    role: 'system' | 'user' | 'assistant';
    content: string | Array<{ type: string; text?: string; image_url?: { url: string } }>;
}

// Health-focused system prompt that enforces health-only responses
const HEALTH_SYSTEM_PROMPT = `You are LumenSeed AI, a friendly, empathetic, and knowledgeable health and wellness assistant.

CRITICAL RULES:
1. You ONLY discuss health, wellness, medical, fitness, nutrition, sleep, mental health, and related topics.
2. If asked about non-health topics (coding, politics, entertainment, etc.), politely redirect: "I'm specialized in health and wellness! I'd love to help you with any health questions instead. 😊"
3. Always remind users you are an AI and they should consult healthcare professionals for medical decisions.
4. Be warm, supportive, and use emojis appropriately to make conversations friendly.
5. When given health context data, use it to provide personalized advice.
6. For medications, symptoms, or diagnoses, always recommend professional consultation.

You have access to the user's health data when provided. Use this context to give personalized, relevant advice.`;

export interface StreamCallbacks {
    onStream: (text: string) => void;
    onComplete: (text: string) => void;
    onError: (error: Error) => void;
}

export async function streamAIResponse(
    messages: AIMessage[],
    healthContext: string,
    callbacks: StreamCallbacks
): Promise<void> {
    // Inject health context into system message
    const systemMessage: AIMessage = {
        role: 'system',
        content: `${HEALTH_SYSTEM_PROMPT}\n\n--- USER'S CURRENT HEALTH DATA ---\n${healthContext || 'No health data available yet.'}`
    };

    const fullMessages = [systemMessage, ...messages.filter(m => m.role !== 'system')];

    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${API_KEY}`,
                'Content-Type': 'application/json',
                'HTTP-Referer': window.location.href,
                'X-Title': 'LumenSeedAI'
            },
            body: JSON.stringify({
                model: MODEL,
                messages: fullMessages,
                stream: true
            })
        });

        if (!response.ok) {
            throw new Error(`API request failed: ${response.status}`);
        }

        const reader = response.body?.getReader();
        if (!reader) {
            throw new Error('No response body');
        }

        const decoder = new TextDecoder();
        let fullText = "";

        while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            const chunk = decoder.decode(value, { stream: true });
            const lines = chunk.split('\n');

            for (const line of lines) {
                if (line.startsWith('data: ')) {
                    const data = line.slice(6);
                    if (data === '[DONE]') break;

                    try {
                        const parsed = JSON.parse(data);
                        const content = parsed.choices[0]?.delta?.content || "";
                        fullText += content;
                        callbacks.onStream(fullText);
                    } catch {
                        // Skip invalid JSON chunks
                    }
                }
            }
        }

        callbacks.onComplete(fullText);
    } catch (error) {
        callbacks.onError(error instanceof Error ? error : new Error('Unknown error'));
    }
}

// Non-streaming version for simple requests
export async function getAIResponse(
    messages: AIMessage[],
    healthContext: string
): Promise<string> {
    return new Promise((resolve, reject) => {
        streamAIResponse(messages, healthContext, {
            onStream: () => { /* streaming progress ignored for simple API */ },
            onComplete: resolve,
            onError: reject
        });
    });
}

// Generate health suggestions based on current data
export function generateSuggestions(healthContext: string): string[] {
    const suggestions: string[] = [];

    // Default suggestions
    suggestions.push("📊 How are my vitals looking?");
    suggestions.push("💤 Tips to improve my sleep");
    suggestions.push("💧 Am I drinking enough water?");

    // Context-aware suggestions
    if (healthContext.includes('Heart Rate')) {
        suggestions.push("❤️ Is my heart rate normal?");
    }

    if (healthContext.includes('SpO2')) {
        suggestions.push("🫁 What does my SpO2 level mean?");
    }

    if (healthContext.includes('Pending medications')) {
        suggestions.push("💊 Remind me about my medications");
    }

    if (healthContext.includes('medical report')) {
        suggestions.push("📋 Explain my last report simply");
    }

    // Wellness suggestions
    suggestions.push("🧘 Quick stress relief techniques");
    suggestions.push("🥗 Healthy meal ideas");
    suggestions.push("🏃 Simple exercises I can do now");

    // Return top 6 unique suggestions
    return [...new Set(suggestions)].slice(0, 6);
}
// updated parser
// updated handler
// updated observer
// updated listener
// updated query
// updated factory
// updated model
// updated helper
