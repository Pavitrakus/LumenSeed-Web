// MediGen - Medical Report Interpreter Module
import { useState, useCallback, useRef } from 'react';
import {
    FileText,
    Upload,
    Sparkles,
    Share2,
    Plus,
    Image as ImageIcon,
    FileType
} from 'lucide-react';
import { marked } from 'marked';
import { streamAIResponse } from '../../services/aiService';
import type { AIMessage } from '../../services/aiService';
import { useHealthData } from '../../contexts/HealthDataContext';

type AnalysisStatus = 'waiting' | 'analyzing' | 'complete' | 'error';

export function MediGenScreen() {
    const { addReport, getHealthContext } = useHealthData();
    const fileInputRef = useRef<HTMLInputElement>(null);

    const [isSimpleMode, setIsSimpleMode] = useState(true);
    const [uploadedContent, setUploadedContent] = useState<string | null>(null);
    const [contentType, setContentType] = useState<'text' | 'image' | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [analysisOutput, setAnalysisOutput] = useState<string | null>(null);
    const [status, setStatus] = useState<AnalysisStatus>('waiting');

    const handleFileSelect = useCallback(async (file: File) => {
        setIsLoading(true);
        setAnalysisOutput(null);
        setStatus('analyzing');

        try {
            if (file.type.startsWith('image/')) {
                // Read as base64 for images
                const reader = new FileReader();
                reader.onload = async () => {
                    const base64 = reader.result as string;
                    setUploadedContent(base64);
                    setContentType('image');
                    setIsLoading(false);
                    await analyzeContent(base64, true);
                };
                reader.readAsDataURL(file);
            } else {
                // Read as text
                const text = await file.text();
                setUploadedContent(text);
                setContentType('text');
                setIsLoading(false);
                await analyzeContent(text, false);
            }
        } catch (error) {
            console.error('File read error:', error);
            setIsLoading(false);
            setStatus('error');
        }
    }, []);

    const analyzeContent = async (content: string, isImage: boolean) => {
        const prompt = isSimpleMode
            ? "You are a friendly medical assistant. Summarize this medical report for someone with no medical background. Use very simple language, analogies, everyday comparisons, and emojis. Explain what each value means and whether it's normal, high, or low. Make it feel like a caring friend explaining things."
            : "You are a professional medical assistant. Analyze this medical report thoroughly. Summarize key findings, identify and flag any abnormal values with their clinical significance, suggest potential next steps or follow-up recommendations. Use markdown formatting with headers and bullet points.";

        let messages: AIMessage[];

        if (isImage) {
            messages = [{
                role: 'user',
                content: [
                    { type: 'text', text: prompt + "\n\nPlease analyze this medical document image." },
                    { type: 'image_url', image_url: { url: content } }
                ]
            }];
        } else {
            messages = [
                { role: 'system', content: prompt },
                { role: 'user', content: `Please analyze this medical report:\n\n${content}` }
            ];
        }

        const healthContext = getHealthContext();

        await streamAIResponse(messages, healthContext, {
            onStream: (text) => setAnalysisOutput(text),
            onComplete: (text) => {
                setStatus('complete');
                // Save to history
                addReport({
                    date: new Date(),
                    type: isImage ? 'image' : 'text',
                    content: content.substring(0, 500), // Limit stored content
                    summary: text,
                    title: `Report ${new Date().toLocaleDateString()}`
                });
            },
            onError: (error) => {
                console.error('Analysis error:', error);
                setAnalysisOutput('Sorry, I encountered an error analyzing your report. Please try again.');
                setStatus('error');
            }
        });
    };

    const handleDrop = useCallback((e: React.DragEvent) => {
        e.preventDefault();
        const file = e.dataTransfer.files[0];
        if (file) handleFileSelect(file);
    }, [handleFileSelect]);

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
    };

    const handleReset = () => {
        setUploadedContent(null);
        setContentType(null);
        setAnalysisOutput(null);
        setStatus('waiting');
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    const statusConfig = {
        waiting: { text: 'Waiting', bg: 'bg-slate-100', textColor: 'text-slate-500' },
        analyzing: { text: 'Analyzing...', bg: 'bg-teal-100', textColor: 'text-teal-700 animate-pulse' },
        complete: { text: 'Complete', bg: 'bg-green-100', textColor: 'text-green-700' },
        error: { text: 'Error', bg: 'bg-red-100', textColor: 'text-red-700' },
    };

    return (
        <section className="h-full flex flex-col glass-panel rounded-[2.5rem] p-6 md:p-8 animate-pop-in shadow-2xl">
            {/* Header */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                <div>
                    <h2 className="text-3xl font-bold text-slate-800 flex items-center gap-2">
                        MediGen <span className="bg-gradient-to-r from-teal-400 to-teal-600 text-transparent bg-clip-text">Interpreter</span>
                    </h2>
                    <p className="text-slate-500 text-sm mt-1">
                        Upload your medical reports. We support .txt (Text) and .jpg/.png (Image scans).
                    </p>
                </div>

                <div className="flex items-center gap-3">
                    <button
                        onClick={handleReset}
                        className="bg-white px-4 py-2 rounded-xl text-slate-600 font-bold text-xs border border-gray-200 hover:bg-teal-50 hover:text-teal-600 transition shadow-sm flex items-center gap-2"
                    >
                        <Plus className="w-4 h-4" /> New Report
                    </button>

                    {/* Simple/Pro Toggle */}
                    <div className="flex items-center gap-3 bg-white/60 px-5 py-2.5 rounded-full border border-white shadow-sm backdrop-blur-sm">
                        <span className={`text-xs font-bold uppercase tracking-wider ${!isSimpleMode ? 'text-teal-600' : 'text-slate-400'}`}>
                            Pro
                        </span>
                        <button
                            onClick={() => setIsSimpleMode(!isSimpleMode)}
                            className={`relative inline-block w-12 h-6 rounded-full transition-colors ${isSimpleMode ? 'bg-teal-500' : 'bg-gray-300'}`}
                        >
                            <span
                                className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow-sm transition-transform ${isSimpleMode ? 'translate-x-6' : ''}`}
                            />
                        </button>
                        <span className={`text-xs font-bold uppercase tracking-wider flex items-center gap-1 ${isSimpleMode ? 'text-teal-600' : 'text-slate-400'}`}>
                            Simple
                        </span>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="flex-1 grid grid-cols-1 lg:grid-cols-2 gap-8 h-full overflow-hidden pb-4">

                {/* Left: Upload Zone */}
                <div
                    className={`bg-white/50 rounded-[2rem] border-2 border-dashed flex flex-col items-center justify-center p-8 transition-all duration-300 relative group cursor-pointer shadow-inner ${uploadedContent ? 'border-teal-300' : 'border-teal-200 hover:border-teal-400 hover:bg-teal-50/50'
                        }`}
                    onDrop={handleDrop}
                    onDragOver={handleDragOver}
                    onClick={() => !uploadedContent && fileInputRef.current?.click()}
                >
                    <input
                        ref={fileInputRef}
                        type="file"
                        className="hidden"
                        accept=".txt,.jpg,.jpeg,.png"
                        onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])}
                    />

                    {isLoading ? (
                        <div className="text-center">
                            <div className="loader-dots relative w-20 h-5 mx-auto mb-4">
                                {[1, 2, 3, 4].map((i) => (
                                    <div key={i} className="absolute top-0 w-3 h-3 rounded-full bg-teal-500" />
                                ))}
                            </div>
                            <p className="text-teal-700 font-bold animate-pulse">Reading File & Analyzing...</p>
                        </div>
                    ) : uploadedContent ? (
                        <div className="w-full h-full overflow-y-auto p-4">
                            {contentType === 'image' ? (
                                <img
                                    src={uploadedContent}
                                    alt="Uploaded report"
                                    className="max-w-full max-h-full rounded-lg shadow-md mx-auto"
                                />
                            ) : (
                                <pre className="whitespace-pre-wrap text-xs text-slate-600 font-mono leading-relaxed">
                                    {uploadedContent}
                                </pre>
                            )}
                        </div>
                    ) : (
                        <div className="text-center transition-all duration-300 group-hover:-translate-y-2">
                            <div className="w-24 h-24 bg-gradient-to-br from-white to-teal-50 rounded-full flex items-center justify-center mx-auto mb-6 shadow-lg shadow-teal-100 group-hover:scale-110 transition-transform duration-500">
                                <Upload className="w-10 h-10 text-teal-400 group-hover:text-teal-500 transition-colors" />
                            </div>
                            <h3 className="text-xl font-bold text-slate-700">Drop your Report</h3>
                            <p className="text-slate-400 text-sm mt-2 mb-6">
                                Supports Text Files (.txt) or Images (.jpg, .png)
                            </p>
                            <div className="flex justify-center gap-3">
                                <div className="flex items-center gap-1.5 text-xs text-slate-400">
                                    <FileType className="w-4 h-4" />
                                    <span>.txt</span>
                                </div>
                                <div className="flex items-center gap-1.5 text-xs text-slate-400">
                                    <ImageIcon className="w-4 h-4" />
                                    <span>.jpg/.png</span>
                                </div>
                            </div>
                            <button className="mt-6 bg-slate-800 text-white px-8 py-3 rounded-xl hover:bg-slate-700 transition shadow-xl shadow-slate-800/20 font-bold text-sm transform active:scale-95">
                                Browse Files
                            </button>
                        </div>
                    )}
                </div>

                {/* Right: Analysis Output */}
                <div className="bg-white/80 backdrop-blur-sm rounded-[2rem] border border-white flex flex-col shadow-xl h-full relative overflow-hidden">
                    <div className="p-5 border-b border-gray-50 flex justify-between items-center bg-white/50">
                        <h3 className="font-bold text-slate-700 flex items-center gap-2">
                            <div className="w-8 h-8 rounded-lg bg-teal-100 flex items-center justify-center text-teal-600">
                                <Sparkles className="w-4 h-4" />
                            </div>
                            AI Insights
                        </h3>
                        <span className={`text-[10px] px-3 py-1.5 rounded-full font-bold uppercase tracking-wide ${statusConfig[status].bg} ${statusConfig[status].textColor}`}>
                            {statusConfig[status].text}
                        </span>
                    </div>

                    {analysisOutput ? (
                        <div
                            className="flex-1 overflow-y-auto p-6 markdown-body text-sm text-slate-700 leading-relaxed"
                            dangerouslySetInnerHTML={{ __html: marked(analysisOutput) }}
                        />
                    ) : (
                        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center opacity-50">
                            <FileText className="w-12 h-12 mb-4 text-slate-300" />
                            <p className="text-sm font-medium">Your summary will stream here</p>
                        </div>
                    )}

                    <div className="p-5 border-t border-gray-50 bg-gray-50/50">
                        <button className="w-full py-3 bg-gradient-to-r from-teal-600 to-teal-500 text-white rounded-xl text-sm font-bold hover:shadow-lg hover:shadow-teal-500/30 transition-all flex items-center justify-center gap-2 transform active:scale-95 group">
                            <Share2 className="w-4 h-4" />
                            Share with Doctor
                        </button>
                    </div>
                </div>
            </div>
        </section>
    );
}
// updated variable
// updated parser
// updated view
// updated util
// updated builder
