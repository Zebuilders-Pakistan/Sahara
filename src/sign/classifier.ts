import type { NormalizedLandmark } from "@mediapipe/tasks-vision";
import { normalizeHandLandmarks } from "./landmarks";

export interface SignPrediction {
  id: string;
  en: string;
  ur: string;
  confidence: number;
}

export interface StarterSignLabel {
  id: string;
  en: string;
  ur: string;
}

export const STARTER_SIGN_LABELS: readonly StarterSignLabel[] = [
  { id: "salam", en: "Assalam-o-Alaikum", ur: "السلام علیکم" },
  { id: "water", en: "I need water", ur: "مجھے پانی چاہیے" },
  { id: "food", en: "I want food", ur: "مجھے کھانا چاہیے" },
  { id: "help", en: "Please help me", ur: "براہِ کرم میری مدد کریں" },
  { id: "thanks", en: "Thank you", ur: "شکریہ" },
  { id: "yes", en: "Yes", ur: "ہاں" },
  { id: "no", en: "No", ur: "نہیں" },
  { id: "pain", en: "I am in pain", ur: "مجھے درد ہو رہا ہے" },
];

const DEFAULT_CONFIDENCE_THRESHOLD = 0.72;
const SMOOTHING_WINDOW = 6;

export class PredictionSmoother {
  private buffer: string[] = [];
  private readonly windowSize: number;

  constructor(windowSize = SMOOTHING_WINDOW) {
    this.windowSize = windowSize;
  }

  push(prediction: SignPrediction | null): SignPrediction | null {
    this.buffer.push(prediction ? prediction.id : "");
    if (this.buffer.length > this.windowSize) {
      this.buffer.shift();
    }
    if (!prediction || this.buffer.length < Math.ceil(this.windowSize / 2)) {
      return null;
    }

    const counts = new Map<string, number>();
    for (const id of this.buffer) {
      if (!id) continue;
      counts.set(id, (counts.get(id) ?? 0) + 1);
    }

    const currentCount = counts.get(prediction.id) ?? 0;
    return currentCount >= Math.ceil(this.windowSize / 2) ? prediction : null;
  }

  reset(): void {
    this.buffer = [];
  }
}

export class PSLClassifier {
  private readonly threshold: number;
  private readonly smoother = new PredictionSmoother();
  private modelReady = false;

  constructor(threshold = DEFAULT_CONFIDENCE_THRESHOLD) {
    this.threshold = threshold;
  }

  async loadModel(_modelUrl?: string): Promise<boolean> {
    this.modelReady = false;
    return this.modelReady;
  }

  isModelLoaded(): boolean {
    return this.modelReady;
  }

  classify(landmarksList: NormalizedLandmark[][]): SignPrediction | null {
    const primaryHand = landmarksList[0];
    if (!primaryHand || primaryHand.length < 21) {
      return this.smoother.push(null);
    }

    const _features = normalizeHandLandmarks(primaryHand);
    if (!this.modelReady || _features.length !== 63) {
      return this.smoother.push(null);
    }

    const rawPrediction = null as SignPrediction | null;
    if (!rawPrediction || rawPrediction.confidence < this.threshold) {
      return this.smoother.push(null);
    }

    return this.smoother.push(rawPrediction);
   
  }

  reset(): void {
    this.smoother.reset();
  }
}