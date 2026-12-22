"use client";

import React from "react";
import { GaitFeedback } from "@/utils/gaitAnalyzer";
import { Activity, CheckCircle2, AlertTriangle, ArrowUpRight, MoveHorizontal, UserCheck } from "lucide-react";

interface Props {
  feedback: GaitFeedback;
}

export default function FeedbackHUD({ feedback }: Props) {
  const isGood = feedback.status === "good";
  const isAnalyzing = feedback.status === "analyzing";

  return (
    <div className="w-full flex flex-col gap-3 pointer-events-none">
      {/* Haupt-Coaching-Banner */}
      <div
        className={`backdrop-blur-xl border rounded-2xl p-4 shadow-2xl transition-all duration-300 ${
          isAnalyzing
            ? "bg-zinc-900/80 border-zinc-700/60"
            : isGood
            ? "bg-emerald-950/80 border-emerald-500/50"
            : "bg-amber-950/85 border-amber-500/60"
        }`}
      >
        <div className="flex items-start gap-3">
          <div className="mt-0.5">
            {isAnalyzing ? (
              <Activity className="w-7 h-7 text-cyan-400 animate-pulse" />
            ) : isGood ? (
              <CheckCircle2 className="w-7 h-7 text-emerald-400" />
            ) : (
              <AlertTriangle className="w-7 h-7 text-amber-400" />
            )}
          </div>
          <div>
            <h2 className="text-xl md:text-2xl font-bold tracking-tight text-white">
              {feedback.primaryTip}
            </h2>
            <p className="text-sm text-zinc-300 mt-0.5">{feedback.secondaryTip}</p>
          </div>
        </div>
      </div>

      {/* Live-Metriken Grid */}
      <div className="grid grid-cols-3 gap-2">
        <div className="backdrop-blur-md bg-zinc-900/75 border border-white/10 rounded-xl p-3">
          <div className="flex items-center gap-1.5 text-zinc-400 text-xs mb-1">
            <ArrowUpRight className="w-3.5 h-3.5 text-cyan-400" />
            <span>Kniehub</span>
          </div>
          <div className="text-lg font-bold text-white">
            {feedback.metrics.maxKneeLiftAngle > 0 ? `${180 - feedback.metrics.maxKneeLiftAngle}°` : "--"}
          </div>
        </div>

        <div className="backdrop-blur-md bg-zinc-900/75 border border-white/10 rounded-xl p-3">
          <div className="flex items-center gap-1.5 text-zinc-400 text-xs mb-1">
            <MoveHorizontal className="w-3.5 h-3.5 text-emerald-400" />
            <span>Schritt-Ratio</span>
          </div>
          <div className="text-lg font-bold text-white">
            {feedback.metrics.strideRatio > 0 ? `${feedback.metrics.strideRatio}x` : "--"}
          </div>
        </div>

        <div className="backdrop-blur-md bg-zinc-900/75 border border-white/10 rounded-xl p-3">
          <div className="flex items-center gap-1.5 text-zinc-400 text-xs mb-1">
            <UserCheck className="w-3.5 h-3.5 text-purple-400" />
            <span>Vorlage</span>
          </div>
          <div className="text-lg font-bold text-white">
            {feedback.metrics.torsoLean > 0 ? `${feedback.metrics.torsoLean}°` : "--"}
          </div>
        </div>
      </div>
    </div>
  );
}
