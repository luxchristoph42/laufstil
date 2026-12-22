"use client";

import React, { useState, useEffect, useCallback } from "react";
import CameraAnalyzer from "@/components/CameraAnalyzer";
import FeedbackHUD from "@/components/FeedbackHUD";
import { GaitFeedback } from "@/utils/gaitAnalyzer";
import { SwitchCamera, Play, Square, Sparkles } from "lucide-react";

const INITIAL_FEEDBACK: GaitFeedback = {
  status: "analyzing",
  primaryTip: "Bereit für den Lauf",
  secondaryTip: "Stelle das Handy seitlich zum Laufband auf.",
  metrics: { maxKneeLiftAngle: 0, strideRatio: 0, torsoLean: 0 },
};

export default function HomePage() {
  const [isActive, setIsActive] = useState(false);
  const [facingMode, setFacingMode] = useState<"user" | "environment">("environment");
  const [feedback, setFeedback] = useState<GaitFeedback>(INITIAL_FEEDBACK);

  // Verhindert, dass das Google Phone Display während des Laufs ausgeht
  useEffect(() => {
    let wakeLock: any = null;
    async function requestWakeLock() {
      if (isActive && "wakeLock" in navigator) {
        try {
          wakeLock = await (navigator as any).wakeLock.request("screen");
        } catch (err) {
          console.warn("WakeLock nicht verfügbar:", err);
        }
      }
    }
    requestWakeLock();
    return () => {
      if (wakeLock) wakeLock.release();
    };
  }, [isActive]);

  const handleFeedbackUpdate = useCallback((newFeedback: GaitFeedback) => {
    setFeedback(newFeedback);
  }, []);

  const toggleCamera = () => {
    setFacingMode((prev) => (prev === "environment" ? "user" : "environment"));
  };

  return (
    <main className="relative w-screen h-[100dvh] bg-zinc-950 text-white overflow-hidden flex flex-col justify-between">
      {/* Top Bar */}
      <header className="relative z-20 flex items-center justify-between px-4 py-3 bg-gradient-to-b from-black/80 to-transparent">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-emerald-400" />
          </div>
          <div>
            <h1 className="font-bold text-base leading-none tracking-tight">StrideAI</h1>
            <span className="text-[11px] text-emerald-400 font-medium">MediaPipe Gait Coach</span>
          </div>
        </div>

        {isActive && (
          <button
            onClick={toggleCamera}
            className="flex items-center gap-1.5 px-3 py-2 rounded-full bg-zinc-900/80 border border-white/15 backdrop-blur-md text-xs font-medium active:scale-95 transition"
          >
            <SwitchCamera className="w-4 h-4 text-cyan-400" />
            <span>{facingMode === "environment" ? "Rückkamera" : "Frontkamera"}</span>
          </button>
        )}
      </header>

      {/* Kamera Viewport */}
      <div className="absolute inset-0 z-10">
        {isActive ? (
          <CameraAnalyzer onFeedbackUpdate={handleFeedbackUpdate} facingMode={facingMode} />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center px-6 text-center bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-zinc-900 via-zinc-950 to-black">
            <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center mb-5">
              <Sparkles className="w-8 h-8 text-emerald-400" />
            </div>
            <h2 className="text-2xl font-bold mb-2">Laufband KI-Analyse</h2>
            <p className="text-zinc-400 text-sm max-w-xs mb-8 leading-relaxed">
              Positioniere dein Smartphone seitlich zum Laufband, sodass dein ganzer Körper sichtbar ist.
            </p>
            <button
              onClick={() => setIsActive(true)}
              className="flex items-center gap-2 px-7 py-4 rounded-full bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold text-base shadow-lg shadow-emerald-500/25 active:scale-95 transition"
            >
              <Play className="w-5 h-5 fill-current" />
              <span>Kamera & Analyse starten</span>
            </button>
          </div>
        )}
      </div>

      {/* Bottom HUD & Controls */}
      {isActive && (
        <footer className="relative z-20 p-4 pb-6 bg-gradient-to-t from-black/90 via-black/50 to-transparent flex flex-col gap-3">
          <FeedbackHUD feedback={feedback} />

          <button
            onClick={() => {
              setIsActive(false);
              setFeedback(INITIAL_FEEDBACK);
            }}
            className="w-full py-3 rounded-xl bg-rose-500/20 border border-rose-500/40 text-rose-300 font-semibold text-sm flex items-center justify-center gap-2 backdrop-blur-md active:scale-98 transition"
          >
            <Square className="w-4 h-4 fill-current" />
            <span>Session beenden</span>
          </button>
        </footer>
      )}
    </main>
  );
}
