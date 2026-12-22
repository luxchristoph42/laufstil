"use client";

import React, { useEffect, useRef, useState } from "react";
import { PoseLandmarker, FilesetResolver, DrawingUtils } from "@mediapipe/tasks-vision";
import { GaitAnalyzer, GaitFeedback } from "@/utils/gaitAnalyzer";
import { RefreshCw, CameraOff } from "lucide-react";

interface Props {
  onFeedbackUpdate: (feedback: GaitFeedback) => void;
  facingMode: "user" | "environment";
}

export default function CameraAnalyzer({ onFeedbackUpdate, facingMode }: Props) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let poseLandmarker: PoseLandmarker | null = null;
    let animationFrameId: number;
    let stream: MediaStream | null = null;
    const analyzer = new GaitAnalyzer();
    let lastVideoTime = -1;

    async function setupMediaPipeAndCamera() {
      try {
        setIsLoading(true);
        setError(null);

        // 1. MediaPipe Vision Task initialisieren
        const vision = await FilesetResolver.forVisionTasks(
          "https://jsdelivr.net"
        );

        poseLandmarker = await PoseLandmarker.createFromOptions(vision, {
          baseOptions: {
            modelAssetPath:
              "https://googleapis.com",
            delegate: "GPU", // Nutzt die Smartphone-GPU für flüssige FPS
          },
          runningMode: "VIDEO",
          numPoses: 1,
        });

        // 2. Kamera-Stream anfordern (funktioniert auf Vercel automatisch über HTTPS)
        stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: facingMode,
            width: { ideal: 1280 },
            height: { ideal: 720 },
          },
          audio: false,
        });

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.onloadedmetadata = () => {
            videoRef.current?.play();
            setIsLoading(false);
            renderLoop();
          };
        }
      } catch (err: any) {
        console.error(err);
        setError(
          "Kamerazugriff verweigert oder nicht verfügbar. Bitte erlaube den Zugriff in den Chrome-Einstellungen."
        );
        setIsLoading(false);
      }
    }

    function renderLoop() {
      const video = videoRef.current;
      const canvas = canvasRef.current;

      if (video && canvas && poseLandmarker && video.readyState >= 2) {
        if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;
        }

        const ctx = canvas.getContext("2d");
        if (ctx && video.currentTime !== lastVideoTime) {
          lastVideoTime = video.currentTime;
          const startTimeMs = performance.now();
          const results = poseLandmarker.detectForVideo(video, startTimeMs);

          ctx.clearRect(0, 0, canvas.width, canvas.height);

          if (results.landmarks && results.landmarks.length > 0) {
            const landmarks = results.landmarks[0];
            const drawingUtils = new DrawingUtils(ctx);

            // Skelett-Linien zeichnen
            drawingUtils.drawConnectors(landmarks, PoseLandmarker.POSE_CONNECTIONS, {
              color: "#10b981", // Emerald-500
              lineWidth: 4,
            });

            // Gelenkpunkte zeichnen
            drawingUtils.drawLandmarks(landmarks, {
              color: "#ffffff",
              fillColor: "#06b6d4", // Cyan-500
              lineWidth: 2,
              radius: 5,
            });

            // Laufstil analysieren & an UI senden
            const feedback = analyzer.analyze(landmarks);
            onFeedbackUpdate(feedback);
          }
        }
      }
      animationFrameId = requestAnimationFrame(renderLoop);
    }

    setupMediaPipeAndCamera();

    return () => {
      cancelAnimationFrame(animationFrameId);
      if (stream) {
        stream.getTracks().forEach((track) => track.stop());
      }
      if (poseLandmarker) {
        poseLandmarker.close();
      }
    };
  }, [facingMode, onFeedbackUpdate]);

  return (
    <div className="relative w-full h-full bg-zinc-950 overflow-hidden flex items-center justify-center">
      {isLoading && (
        <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-zinc-950/90 text-white gap-3">
          <RefreshCw className="w-8 h-8 animate-spin text-emerald-400" />
          <p className="text-sm font-medium text-zinc-300">Lade Google Pose AI & Kamera...</p>
        </div>
      )}

      {error && (
        <div className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-zinc-950 p-6 text-center gap-4">
          <CameraOff className="w-12 h-12 text-rose-500" />
          <p className="text-white font-semibold">{error}</p>
        </div>
      )}

      {/* Video & Canvas Overlay */}
      <video
        ref={videoRef}
        playsInline
        muted
        className={`w-full h-full object-cover ${facingMode === "user" ? "scale-x-[-1]" : ""}`}
      />
      <canvas
        ref={canvasRef}
        className={`absolute inset-0 w-full h-full object-cover pointer-events-none ${
          facingMode === "user" ? "scale-x-[-1]" : ""
        }`}
      />
    </div>
  );
}
