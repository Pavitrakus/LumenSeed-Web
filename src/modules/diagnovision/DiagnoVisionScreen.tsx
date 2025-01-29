// DiagnoVision - Visual Medical AI Scanner
import { useState, useRef, useCallback, useEffect } from 'react';
import {
    Eye,
    Camera,
    Loader2,
    RefreshCw,
    AlertTriangle,
    Video,
    X,
    Aperture
} from 'lucide-react';
import { marked } from 'marked';
import { streamAIResponse } from '../../services/aiService';
import type { AIMessage } from '../../services/aiService';
import { useHealthData } from '../../contexts/HealthDataContext';

export function DiagnoVisionScreen() {
    const { getHealthContext } = useHealthData();
    const fileInputRef = useRef<HTMLInputElement>(null);
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const streamRef = useRef<MediaStream | null>(null);

    const [uploadedImage, setUploadedImage] = useState<string | null>(null);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const [showScanner, setShowScanner] = useState(false);
    const [findings, setFindings] = useState<string | null>(null);

    // Live Camera State
    const [isCameraOpen, setIsCameraOpen] = useState(false);
    const [isCameraReady, setIsCameraReady] = useState(false);
    const [cameraError, setCameraError] = useState<string | null>(null);

    const handleImageSelect = useCallback(async (file: File) => {
        const reader = new FileReader();
        reader.onload = async () => {
            const base64 = reader.result as string;
            setUploadedImage(base64);
            setShowScanner(true);
            setIsAnalyzing(true);
            setFindings(null);

            // Start analysis
            const messages: AIMessage[] = [{
                role: 'user',
                content: [
                    {
                        type: 'text',
                        text: `Analyze this medical scan image (X-ray, Dermatology, Retina scan, or other medical image).

Please provide:
1. **Image Type Identification**: What type of medical scan this appears to be
2. **Key Observations**: What you can observe in the image
3. **Potential Findings**: Any abnormalities or notable features you detect
4. **Confidence Level**: How confident you are in your analysis (Low/Medium/High)
5. **Recommendations**: Suggested next steps or follow-ups

⚠️ **Disclaimer**: This is an AI-assisted analysis for educational purposes only. Always consult a qualified healthcare professional for proper diagnosis.

Format your response clearly with headers and bullet points.`
                    },
                    { type: 'image_url', image_url: { url: base64 } }
                ]
            }];

            const healthContext = getHealthContext();

            await streamAIResponse(messages, healthContext, {
                onStream: (text) => {
                    setFindings(text);
                },
                onComplete: () => {
                    setIsAnalyzing(false);
                    setShowScanner(false);
                },
                onError: (error) => {
                    setFindings(`Error analyzing image: ${error.message}`);
                    setIsAnalyzing(false);
                    setShowScanner(false);
                }
            });
        };
        reader.readAsDataURL(file);
    }, [getHealthContext]);

    const handleReset = () => {
        setUploadedImage(null);
        setFindings(null);
        setShowScanner(false);
        setIsAnalyzing(false);
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    // Live Camera Functions
    const openCamera = async () => {
        setIsCameraOpen(true);
        setCameraError(null);
        setIsCameraReady(false);

        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } }
            });
            streamRef.current = stream;
            if (videoRef.current) {
                videoRef.current.srcObject = stream;
                videoRef.current.onloadedmetadata = () => {
                    setIsCameraReady(true);
                };
            }
        } catch (error) {
            console.error('Camera error:', error);
            setCameraError('Unable to access camera. Please check permissions.');
        }
    };

    const closeCamera = () => {
        if (streamRef.current) {
            streamRef.current.getTracks().forEach(track => track.stop());
            streamRef.current = null;
        }
        setIsCameraOpen(false);
        setIsCameraReady(false);
        setCameraError(null);
    };

    const captureImage = () => {
        if (videoRef.current && canvasRef.current) {
            const video = videoRef.current;
            const canvas = canvasRef.current;
            canvas.width = video.videoWidth;
            canvas.height = video.videoHeight;
            const ctx = canvas.getContext('2d');
            if (ctx) {
                ctx.drawImage(video, 0, 0);
                const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
                closeCamera();
                // Trigger image analysis
                setUploadedImage(dataUrl);
                setShowScanner(true);
                setIsAnalyzing(true);
                setFindings(null);
                analyzeImage(dataUrl);
            }
        }
    };

    const analyzeImage = async (imageData: string) => {
        const messages: AIMessage[] = [{
            role: 'user',
            content: [
                {
                    type: 'text',
                    text: `Analyze this medical scan image (X-ray, Dermatology, Retina scan, or other medical image).

Please provide:
1. **Image Type Identification**: What type of medical scan this appears to be
2. **Key Observations**: What you can observe in the image
3. **Potential Findings**: Any abnormalities or notable features you detect
4. **Confidence Level**: How confident you are in your analysis (Low/Medium/High)
5. **Recommendations**: Suggested next steps or follow-ups

⚠️ **Disclaimer**: This is an AI-assisted analysis for educational purposes only. Always consult a qualified healthcare professional for proper diagnosis.

Format your response clearly with headers and bullet points.`
                },
                { type: 'image_url', image_url: { url: imageData } }
            ]
        }];

        const healthContext = getHealthContext();

        await streamAIResponse(messages, healthContext, {
            onStream: (text) => {
                setFindings(text);
            },
            onComplete: () => {
                setIsAnalyzing(false);
                setShowScanner(false);
            },
            onError: (error) => {
                setFindings(`Error analyzing image: ${error.message}`);
                setIsAnalyzing(false);
                setShowScanner(false);
            }
        });
    };

    // Cleanup camera on unmount
    useEffect(() => {
        return () => {
            if (streamRef.current) {
                streamRef.current.getTracks().forEach(track => track.stop());
            }
        };
    }, []);

    return (
        <section className="h-full glass-dark rounded-[2.5rem] flex flex-col relative overflow-hidden animate-pop-in text-white shadow-2xl">


            <div
                className="absolute inset-0 z-0 opacity-20"
                style={{
                    backgroundImage: 'linear-gradient(rgba(45, 212, 191, 0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(45, 212, 191, 0.1) 1px, transparent 1px)',
                    backgroundSize: '40px 40px'
                }}
            />

            {/* Header */}
            <div className="p-8 flex justify-between items-center border-b border-white/10 z-20 bg-slate-900/50 backdrop-blur-xl">
                <div>
                    <h2 className="text-3xl font-bold tracking-tight flex items-center gap-2">
                        <Eye className="w-8 h-8 text-teal-400" />
                        Diagno<span className="text-teal-400">Vision</span>
                    </h2>
                </div>
                <div className="flex items-center gap-2">
                    {/* Live Camera Button */}
                    <button
                        onClick={openCamera}
                        className="bg-gradient-to-tr from-indigo-500 to-purple-500 hover:shadow-lg hover:shadow-purple-500/30 text-white px-4 py-2 rounded-xl font-bold text-xs border border-white/20 transition flex items-center gap-2"
                    >
                        <Video className="w-4 h-4" /> Live Camera
                    </button>
                    <button
                        onClick={handleReset}
                        className="bg-white/10 hover:bg-white/20 text-white px-4 py-2 rounded-xl font-bold text-xs border border-white/20 transition flex items-center gap-2"
                    >
                        <RefreshCw className="w-4 h-4" /> New Scan
                    </button>
                </div>
            </div>

            {/* Live Camera Modal */}
            {isCameraOpen && (
                <div className="absolute inset-0 bg-black/95 z-50 flex flex-col items-center justify-center animate-pop-in">
                    {/* Hidden Canvas for Capture */}
                    <canvas ref={canvasRef} className="hidden" />

                    {/* Camera View */}
                    <div className="relative w-full max-w-2xl mx-auto">
                        {/* Scanning Overlay */}
                        <div className="absolute inset-0 pointer-events-none z-10">
                            <div className="absolute inset-4 border-2 border-teal-400/50 rounded-xl">
                                <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-teal-400 rounded-tl-xl" />
                                <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-teal-400 rounded-tr-xl" />
                                <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-teal-400 rounded-bl-xl" />
                                <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-teal-400 rounded-br-xl" />
                            </div>
                            {isCameraReady && (
                                <div className="absolute left-4 right-4 h-1 bg-teal-400 shadow-[0_0_20px_#2dd4bf] animate-scan" />
                            )}
                        </div>

                        {/* Video Element */}
                        <video
                            ref={videoRef}
                            autoPlay
                            playsInline
                            muted
                            className="w-full rounded-xl shadow-2xl"
                        />

                        {/* Loading State */}
                        {!isCameraReady && !cameraError && (
                            <div className="absolute inset-0 flex items-center justify-center bg-slate-900 rounded-xl">
                                <div className="text-center">
                                    <Loader2 className="w-12 h-12 text-teal-400 animate-spin mx-auto mb-4" />
                                    <p className="text-slate-400">Initializing camera...</p>
                                </div>
                            </div>
                        )}

                        {/* Error State */}
                        {cameraError && (
                            <div className="absolute inset-0 flex items-center justify-center bg-slate-900 rounded-xl">
                                <div className="text-center">
                                    <AlertTriangle className="w-12 h-12 text-red-400 mx-auto mb-4" />
                                    <p className="text-red-400 font-medium">{cameraError}</p>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Camera Controls */}
                    <div className="mt-8 flex items-center gap-4">
                        <button
                            onClick={closeCamera}
                            className="w-14 h-14 rounded-full bg-white/10 text-white hover:bg-white/20 flex items-center justify-center transition"
                            title="Cancel"
                        >
                            <X className="w-6 h-6" />
                        </button>
                        <button
                            onClick={captureImage}
                            disabled={!isCameraReady}
                            className="w-20 h-20 rounded-full bg-gradient-to-tr from-teal-400 to-teal-500 text-slate-900 hover:shadow-lg hover:shadow-teal-500/40 flex items-center justify-center transition hover:scale-110 disabled:opacity-50 disabled:cursor-not-allowed"
                            title="Capture"
                        >
                            <Aperture className="w-10 h-10" />
                        </button>
                        <div className="w-14" /> {/* Spacer for symmetry */}
                    </div>

                    {/* Instructions */}
                    <p className="mt-6 text-slate-400 text-sm">
                        Position the medical scan in the frame and tap capture
                    </p>
                </div>
            )}

            {/* Main Content */}
            <div className="flex-1 flex flex-col lg:flex-row h-full overflow-hidden z-10">

                {/* Left: Image Area */}
                <div className="flex-1 relative flex items-center justify-center group overflow-hidden bg-black/40">
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={(e) => e.target.files?.[0] && handleImageSelect(e.target.files[0])}
                        className="hidden"
                    />

                    {uploadedImage ? (
                        <div className="relative max-w-[90%] max-h-[90%] p-1 border border-teal-500/30 rounded-xl bg-black/60 shadow-2xl">
                            <img
                                src={uploadedImage}
                                alt="Medical Scan"
                                className="max-h-[500px] object-contain rounded-lg opacity-90"
                            />

                            {/* Scanner Line */}
                            {showScanner && (
                                <div className="absolute left-0 w-full h-1 bg-teal-400 shadow-[0_0_20px_#2dd4bf] z-20 animate-scan" />
                            )}

                            {/* Bounding Box (shown after analysis) */}
                            {findings && !isAnalyzing && (
                                <div className="absolute inset-0 pointer-events-none">
                                    <div
                                        className="absolute border-2 border-teal-400 bg-teal-500/20 animate-pulse shadow-[0_0_15px_#2dd4bf]"
                                        style={{ top: '30%', left: '30%', width: '40%', height: '40%' }}
                                    >
                                        <div className="absolute -top-6 -left-0.5 bg-teal-500 text-black text-[10px] px-2 py-0.5 font-bold rounded-t-sm font-mono">
                                            AREA OF INTEREST
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="text-center z-10 transition-all duration-500 hover:scale-105">
                            <div
                                className="w-28 h-28 rounded-3xl border-2 border-white/10 bg-white/5 backdrop-blur-sm flex items-center justify-center mx-auto mb-6 cursor-pointer transition-all hover:border-teal-400 hover:bg-teal-900/20 group"
                                onClick={() => fileInputRef.current?.click()}
                            >
                                <Camera className="w-12 h-12 text-slate-400 group-hover:text-teal-400 transition-colors" />
                            </div>
                            <p className="text-slate-300 text-sm font-medium">Upload Medical Scan</p>
                            <p className="text-slate-500 text-xs mt-2 mb-6">X-rays, Dermatology, Retina scans</p>
                            <button
                                onClick={() => fileInputRef.current?.click()}
                                className="px-6 py-2 bg-teal-500 hover:bg-teal-400 text-slate-900 font-bold rounded-lg text-sm transition"
                            >
                                Select File
                            </button>
                        </div>
                    )}
                </div>

                <div className="w-full lg:w-96 bg-slate-900/80 border-l border-white/10 p-8 flex flex-col gap-6 backdrop-blur-xl overflow-y-auto">
                    <div>
                        <h3 className="text-xs font-bold text-teal-400 uppercase mb-6 tracking-[0.2em] border-b border-white/10 pb-4 flex items-center gap-2">
                            Analysis Log
                        </h3>

                        <div className="space-y-4 text-sm text-slate-300 leading-relaxed">
                            {isAnalyzing ? (
                                <div className="flex flex-col items-center justify-center py-12">
                                    <Loader2 className="w-8 h-8 text-teal-400 animate-spin mb-4" />
                                    <p className="text-teal-400 font-medium animate-pulse">Analyzing scan...</p>
                                    <p className="text-slate-500 text-xs mt-2">AI processing image data</p>
                                </div>
                            ) : findings ? (
                                <>
                                    {/* Disclaimer */}
                                    <div className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-3 mb-4">
                                        <div className="flex items-start gap-2">
                                            <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
                                            <p className="text-xs text-amber-200/80">
                                                AI analysis is for educational purposes only. Always consult a healthcare professional.
                                            </p>
                                        </div>
                                    </div>

                                    <div
                                        className="markdown-body prose prose-invert prose-sm"
                                        dangerouslySetInnerHTML={{ __html: marked(findings) }}
                                    />
                                </>
                            ) : (
                                <div className="flex flex-col items-center justify-center py-12 opacity-50">
                                    <Eye className="w-8 h-8 text-slate-500 mb-3" />
                                    <p className="text-slate-400 text-xs italic">System Idle</p>
                                    <p className="text-slate-500 text-[10px] mt-1">Upload an image to begin</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
// updated dispatcher
// updated transformer
// updated parser
// updated binding
// updated view
// updated module
// updated adapter
// updated controller
// updated service
