"use client";

import React, { useState, useRef, useCallback, useEffect } from "react";
import { X, Camera, RotateCcw, Check, AlertTriangle, VideoOff } from "lucide-react";

interface Props {
  open: boolean;
  onClose: () => void;
  onCapture: (dataUrl: string, mimeType: string) => void;
  documentTypeLabel?: string;
}

export function CameraCaptureModal({ open, onClose, onCapture, documentTypeLabel }: Props) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [captured, setCaptured] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [facingMode, setFacingMode] = useState<"environment" | "user">("environment");

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
  }, []);

  const startCamera = useCallback(async (mode: "environment" | "user") => {
    try {
      setError(null);
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: mode, width: { ideal: 1280 }, height: { ideal: 720 } },
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setCameraActive(true);
    } catch {
      setError("Camera access denied or unavailable. Please allow camera permission and try again.");
      setCameraActive(false);
    }
  }, []);

  useEffect(() => {
    if (open) {
      startCamera(facingMode);
    } else {
      stopCamera();
      setCaptured(null);
      setError(null);
    }
    return () => stopCamera();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const captureSnapshot = () => {
    if (!videoRef.current || !canvasRef.current) return;
    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.drawImage(video, 0, 0);
    const dataUrl = canvas.toDataURL("image/jpeg", 0.92);
    setCaptured(dataUrl);
    stopCamera();
  };

  const retake = () => {
    setCaptured(null);
    startCamera(facingMode);
  };

  const handleConfirm = () => {
    if (captured) {
      onCapture(captured, "image/jpeg");
      onClose();
    }
  };

  const flipCamera = () => {
    const newMode = facingMode === "environment" ? "user" : "environment";
    setFacingMode(newMode);
    if (cameraActive) startCamera(newMode);
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="w-full max-w-lg bg-[#0a0f1a] rounded-2xl shadow-2xl border border-slate-700 overflow-hidden">
        {/* Header */}
        <div className="p-4 flex items-center justify-between border-b border-slate-700">
          <div className="flex items-center gap-2">
            <Camera className="w-5 h-5 text-sky-400" />
            <div>
              <h2 className="font-bold text-sm text-white">Camera Capture</h2>
              {documentTypeLabel && <p className="text-xs text-slate-400">{documentTypeLabel}</p>}
            </div>
          </div>
          <button onClick={onClose} className="p-2 hover:bg-slate-700 rounded-lg transition-colors text-slate-300">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Camera / Preview */}
        <div className="relative bg-black">
          {!captured ? (
            <>
              <video ref={videoRef} autoPlay playsInline muted className="w-full aspect-video object-cover" />
              {/* Overlay guide frame */}
              {cameraActive && (
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="border-2 border-white/50 rounded-lg w-[80%] h-[70%]" style={{ boxShadow: "0 0 0 9999px rgba(0,0,0,0.3)" }} />
                </div>
              )}
              {!cameraActive && !error && (
                <div className="aspect-video flex items-center justify-center">
                  <div className="flex flex-col items-center gap-3 text-slate-400">
                    <VideoOff className="w-10 h-10" />
                    <p className="text-sm">Starting camera...</p>
                  </div>
                </div>
              )}
            </>
          ) : (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={captured} alt="Captured document" className="w-full aspect-video object-cover" />
          )}
        </div>

        {/* Hidden canvas for capture */}
        <canvas ref={canvasRef} className="hidden" />

        {/* Error */}
        {error && (
          <div className="p-3 bg-rose-950/50 border-t border-rose-800 flex items-center gap-2 text-rose-300 text-xs">
            <AlertTriangle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {/* Controls */}
        <div className="p-4 border-t border-slate-700">
          {!captured ? (
            <div className="flex items-center justify-between">
              <button onClick={flipCamera} className="p-3 rounded-full bg-slate-700 hover:bg-slate-600 text-slate-200 transition-colors" title="Flip camera">
                <RotateCcw className="w-5 h-5" />
              </button>
              <button onClick={captureSnapshot} disabled={!cameraActive}
                className="w-16 h-16 rounded-full bg-white hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed border-4 border-slate-600 transition-all shadow-lg flex items-center justify-center">
                <div className="w-12 h-12 rounded-full bg-white border-2 border-slate-300" />
              </button>
              <div className="w-11" /> {/* Spacer */}
            </div>
          ) : (
            <div className="flex gap-3">
              <button onClick={retake} className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl border border-slate-600 text-slate-200 hover:bg-slate-700 text-sm font-medium transition-colors">
                <RotateCcw className="w-4 h-4" />
                Retake
              </button>
              <button onClick={handleConfirm} className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-sm font-bold transition-colors">
                <Check className="w-4 h-4" />
                Use This Photo
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
