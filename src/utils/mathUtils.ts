export interface Landmark {
  x: number;
  y: number;
  z: number;
  visibility?: number;
}

/**
 * Berechnet den Winkel (in Grad) zwischen drei Landmarks (A - B - C), wobei B der Scheitelpunkt ist.
 */
export function calculateAngle(a: Landmark, b: Landmark, c: Landmark): number {
  const radians =
    Math.atan2(c.y - b.y, c.x - b.x) - Math.atan2(a.y - b.y, a.x - b.x);
  let angle = Math.abs((radians * 180.0) / Math.PI);

  if (angle > 180.0) {
    angle = 360.0 - angle;
  }
  return Math.round(angle);
}

/**
 * Berechnet die normalisierte horizontale Distanz zwischen zwei Punkten.
 */
export function calculateHorizontalDistance(a: Landmark, b: Landmark): number {
  return Math.abs(a.x - b.x);
}
