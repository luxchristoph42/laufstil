import { Landmark, calculateAngle, calculateHorizontalDistance } from "./mathUtils";

export interface GaitFeedback {
  status: "good" | "warning" | "analyzing";
  primaryTip: string;
  secondaryTip: string;
  metrics: {
    maxKneeLiftAngle: number; // Kleinerer Winkel = höheres Knie
    strideRatio: number;      // Schrittweite relativ zur Körperhöhe
    torsoLean: number;        // Vorlage des Oberkörpers in Grad
  };
}

// MediaPipe Pose Landmark Indizes
const POSE = {
  LEFT_SHOULDER: 11,
  RIGHT_SHOULDER: 12,
  LEFT_HIP: 23,
  RIGHT_HIP: 24,
  LEFT_KNEE: 25,
  RIGHT_KNEE: 26,
  LEFT_ANKLE: 27,
  RIGHT_ANKLE: 28,
};

export class GaitAnalyzer {
  private kneeAngleHistory: number[] = [];
  private strideRatioHistory: number[] = [];
  private torsoLeanHistory: number[] = [];
  private readonly windowSize = 45; // ca. 1.5 Sekunden bei 30 FPS

  public analyze(landmarks: Landmark[]): GaitFeedback {
    // Prüfen, ob die dem Kamera-Objektiv zugewandte Seite gut sichtbar ist
    const isLeftVisible = (landmarks[POSE.LEFT_HIP].visibility ?? 0) > (landmarks[POSE.RIGHT_HIP].visibility ?? 0);

    const shoulder = isLeftVisible ? landmarks[POSE.LEFT_SHOULDER] : landmarks[POSE.RIGHT_SHOULDER];
    const hip = isLeftVisible ? landmarks[POSE.LEFT_HIP] : landmarks[POSE.RIGHT_HIP];
    const knee = isLeftVisible ? landmarks[POSE.LEFT_KNEE] : landmarks[POSE.RIGHT_KNEE];
    const ankleLeft = landmarks[POSE.LEFT_ANKLE];
    const ankleRight = landmarks[POSE.RIGHT_ANKLE];

    // 1. Kniehub (Hüftbeugung: Schulter -> Hüfte -> Knie)
    // Je kleiner der Winkel, desto höher wird das Knie gezogen
    const hipFlexionAngle = calculateAngle(shoulder, hip, knee);
    this.pushHistory(this.kneeAngleHistory, hipFlexionAngle);

    // 2. Schrittlänge (Horizontaler Abstand der Knöchel normalisiert auf die Rumpflänge)
    const torsoLength = Math.hypot(shoulder.x - hip.x, shoulder.y - hip.y) || 0.2;
    const ankleSpread = calculateHorizontalDistance(ankleLeft, ankleRight);
    const strideRatio = Number((ankleSpread / torsoLength).toFixed(2));
    this.pushHistory(this.strideRatioHistory, strideRatio);

    // 3. Oberkörperneigung (Abweichung von der Vertikalen)
    const torsoAngle = Math.abs(Math.atan2(shoulder.x - hip.x, hip.y - shoulder.y) * (180 / Math.PI));
    this.pushHistory(this.torsoLeanHistory, Math.round(torsoAngle));

    if (this.kneeAngleHistory.length < 20) {
      return {
        status: "analyzing",
        primaryTip: "Kalibriere Laufzyklus...",
        secondaryTip: "Laufe gleichmäßig im Seitenprofil zur Kamera.",
        metrics: { maxKneeLiftAngle: 0, strideRatio: 0, torsoLean: 0 },
      };
    }

    // Spitzenwerte aus dem aktuellen Zyklus ermitteln
    const minHipAngle = Math.min(...this.kneeAngleHistory); // Kleinster Winkel = höchstes Knie
    const maxStrideRatio = Math.max(...this.strideRatioHistory);
    const avgTorsoLean = Math.round(
      this.torsoLeanHistory.reduce((a, b) => a + b, 0) / this.torsoLeanHistory.length
    );

    // Coaching-Regeln auswerten
    let primaryTip = "Starker Laufstil! Rhythmus halten.";
    let secondaryTip = "Kniehub und Schrittlänge sind im optimalen Bereich.";
    let status: "good" | "warning" = "good";

    if (minHipAngle > 118) {
      status = "warning";
      primaryTip = "Knie höher ziehen!";
      secondaryTip = "Aktiverer Kniehub bringt mehr Abdruck und Dynamik.";
    } else if (maxStrideRatio < 1.15) {
      status = "warning";
      primaryTip = "Schritte etwas verlängern!";
      secondaryTip = "Drücke dich kräftiger vom hinteren Fuß ab.";
    } else if (avgTorsoLean > 18) {
      status = "warning";
      primaryTip = "Oberkörper aufrichten!";
      secondaryTip = "Blick nach vorne richten, nicht nach unten schauen.";
    } else if (avgTorsoLean < 3) {
      status = "warning";
      primaryTip = "Leicht aus den Fußgelenken nach vorne lehnen.";
      secondaryTip = "Vermeide ein Zurücklehnen auf dem Laufband.";
    }

    return {
      status,
      primaryTip,
      secondaryTip,
      metrics: {
        maxKneeLiftAngle: minHipAngle,
        strideRatio: maxStrideRatio,
        torsoLean: avgTorsoLean,
      },
    };
  }

  private pushHistory(arr: number[], val: number) {
    arr.push(val);
    if (arr.length > this.windowSize) {
      arr.shift();
    }
  }
}
