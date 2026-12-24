import {
  FilesetResolver,
  HandLandmarker,
  type NormalizedLandmark,
} from "@mediapipe/tasks-vision";

let landmarkerInstance: HandLandmarker | null = null;
let initPromise: Promise<HandLandmarker> | null = null;

// MediaPipe 21-point hand skeleton connections
export const HAND_CONNECTIONS: ReadonlyArray<readonly [number, number]> = [
  [0, 1], [1, 2], [2, 3], [3, 4],         // Thumb
  [0, 5], [5, 6], [6, 7], [7, 8],         // Index
  [5, 9], [9, 10], [10, 11], [11, 12],    // Middle
  [9, 13], [13, 14], [14, 15], [15, 16],  // Ring
  [13, 17], [17, 18], [18, 19], [19, 20], // Pinky
  [0, 17],                                // Palm base
];

/**
 * Initialize MediaPipe HandLandmarker locally in the browser.
 * - Uses GPU delegate first, automatically falls back to CPU for low-end devices.
 * - Singleton + initPromise prevents double-loading in React StrictMode.
 * - Privacy: 100% on-device; no video frame ever leaves the device.
 */
export async function initHandLandmarker(): Promise<HandLandmarker> {
  if (landmarkerInstance) return landmarkerInstance;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    const vision = await FilesetResolver.forVisionTasks(
      "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm"
    );

    const commonOptions = {
      runningMode: "VIDEO" as const,
      numHands: 2,
      minHandDetectionConfidence: 0.5,
      minHandPresenceConfidence: 0.5,
      minTrackingConfidence: 0.5,
    };

    try {
      landmarkerInstance = await HandLandmarker.createFromOptions(vision, {
        ...commonOptions,
        baseOptions: {
          modelAssetPath:
            "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task",
          delegate: "GPU",
        },
      });
    } catch {
      // Fallback to CPU for older/low-end Android GPUs or WebGL-disabled browsers
      landmarkerInstance = await HandLandmarker.createFromOptions(vision, {
        ...commonOptions,
        baseOptions: {
          modelAssetPath:
            "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task",
          delegate: "CPU",
        },
      });
    }

    return landmarkerInstance;
  })();

  try {
    return await initPromise;
  } catch (err) {
    initPromise = null;
    throw err;
  }
}

/**
 * Detect hand landmarks from a single video frame.
 */
export function detectHandLandmarks(
  landmarker: HandLandmarker,
  video: HTMLVideoElement,
  timestampMs: number
): NormalizedLandmark[][] {
  if (video.readyState < 2 || video.videoWidth === 0 || video.videoHeight === 0) {
    return [];
  }
  const result = landmarker.detectForVideo(video, timestampMs);
  return result.landmarks ?? [];
}

/**
 * Draw detected hand landmarks and skeleton lines over the camera preview canvas.
 * Supports mirrored front cameras via `mirror: true`.
 */
export function drawLandmarksOnCanvas(
  ctx: CanvasRenderingContext2D,
  landmarksList: NormalizedLandmark[][],
  width: number,
  height: number,
  mirror = false
): void {
  ctx.clearRect(0, 0, width, height);

  if (landmarksList.length === 0) return;

  const toX = (x: number) => (mirror ? (1 - x) * width : x * width);
  const toY = (y: number) => y * height;

  for (const landmarks of landmarksList) {
    // Draw skeleton connections
    ctx.strokeStyle = "#10B981"; // High-contrast emerald
    ctx.lineWidth = Math.max(2, Math.round(width / 220));
    ctx.lineCap = "round";

    for (const [startIdx, endIdx] of HAND_CONNECTIONS) {
      const start = landmarks[startIdx];
      const end = landmarks[endIdx];
      if (!start || !end) continue;

      ctx.beginPath();
      ctx.moveTo(toX(start.x), toY(start.y));
      ctx.lineTo(toX(end.x), toY(end.y));
      ctx.stroke();
    }

    // Draw joint landmarks
    const dotRadius = Math.max(3, Math.round(width / 130));
    ctx.fillStyle = "#FFFFFF";
    ctx.strokeStyle = "#065F46";
    ctx.lineWidth = 2;

    for (const point of landmarks) {
      ctx.beginPath();
      ctx.arc(toX(point.x), toY(point.y), dotRadius, 0, 2 * Math.PI);
      ctx.fill();
      ctx.stroke();
    }
  }
}

/**
 * Wrist-relative normalization for a single hand (21 * 3 = 63 features).
 * Ready for Issue #17 classifier input.
 */
export function normalizeHandLandmarks(
  landmarks: NormalizedLandmark[]
): number[] {
  const wrist = landmarks[0];
  if (!wrist) return new Array(63).fill(0);

  const features: number[] = [];
  for (const lm of landmarks) {
    features.push(lm.x - wrist.x, lm.y - wrist.y, lm.z - wrist.z);
  }
  return features;
}

/**
 * Cleanly release WebGL/WASM resources when leaving Sign screen.
 */
export function disposeHandLandmarker(): void {
  if (landmarkerInstance) {
    landmarkerInstance.close();
    landmarkerInstance = null;
  }
  initPromise = null;
}