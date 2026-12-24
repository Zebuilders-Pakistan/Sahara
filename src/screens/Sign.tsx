import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  initHandLandmarker,
  detectHandLandmarks,
  drawLandmarksOnCanvas,
  disposeHandLandmarker,
} from "../sign/landmarks";

type CameraStatus = "loading" | "active" | "permission-denied" | "error";

interface SignProps {
  language?: "en" | "ur";
}

export const SignScreen: React.FC<SignProps> = ({ language = "en" }) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const lastTimestampRef = useRef<number>(-1);

  const [status, setStatus] = useState<CameraStatus>("loading");
  const [handsCount, setHandsCount] = useState<number>(0);
  const [isMirrored, setIsMirrored] = useState<boolean>(true);
  const [errorDetail, setErrorDetail] = useState<string>("");

  const isUrdu = language === "ur";

  const stopResources = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    disposeHandLandmarker();
  }, []);

  const startCameraAndTracking = useCallback(async () => {
    stopResources();
    setStatus("loading");
    setErrorDetail("");
    setHandsCount(0);

    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error(
          isUrdu
            ? "آپ کا براؤزر کیمرہ سپورٹ نہیں کرتا۔"
            : "Your browser does not support camera access."
        );
      }

      const [landmarker, stream] = await Promise.all([
        initHandLandmarker(),
        navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: "user",
            width: { ideal: 640 },
            height: { ideal: 480 },
          },
          audio: false,
        }),
      ]);

      streamRef.current = stream;

      const video = videoRef.current;
      if (!video) return;

      video.srcObject = stream;
      await video.play();
      setStatus("active");

      const loop = () => {
        const currentVideo = videoRef.current;
        const canvas = canvasRef.current;
        if (!currentVideo || !canvas) return;

        const ctx = canvas.getContext("2d");
        if (ctx && currentVideo.videoWidth > 0 && currentVideo.videoHeight > 0) {
          if (
            canvas.width !== currentVideo.videoWidth ||
            canvas.height !== currentVideo.videoHeight
          ) {
            canvas.width = currentVideo.videoWidth;
            canvas.height = currentVideo.videoHeight;
          }

          // MediaPipe requires strictly increasing timestamps
          const now = performance.now();
          const timestamp =
            now <= lastTimestampRef.current
              ? lastTimestampRef.current + 1
              : now;
          lastTimestampRef.current = timestamp;

          const landmarks = detectHandLandmarks(
            landmarker,
            currentVideo,
            timestamp
          );
          drawLandmarksOnCanvas(
            ctx,
            landmarks,
            canvas.width,
            canvas.height,
            isMirrored
          );
          setHandsCount(landmarks.length);
        }

        rafRef.current = requestAnimationFrame(loop);
      };

      rafRef.current = requestAnimationFrame(loop);
    } catch (err) {
      stopResources();
      const name = err instanceof Error ? err.name : "";
      if (name === "NotAllowedError" || name === "PermissionDeniedError") {
        setStatus("permission-denied");
        setErrorDetail(
          isUrdu
            ? "کیمرے کی اجازت مسترد کر دی گئی۔ براہ کرم براؤزر سیٹنگز سے کیمرہ آن کریں۔"
            : "Camera permission was denied. Please enable camera access in your browser settings."
        );
      } else {
        setStatus("error");
        setErrorDetail(
          isUrdu
            ? "کیمرہ یا ہینڈ ٹریکنگ شروع نہیں ہو سکی۔ دوبارہ کوشش کریں۔"
            : err instanceof Error
            ? err.message
            : "Could not start camera or hand tracking."
        );
      }
    }
  }, [isMirrored, isUrdu, stopResources]);

  useEffect(() => {
    startCameraAndTracking();
    return () => {
      stopResources();
    };
  }, [startCameraAndTracking, stopResources]);

  return (
    <main
      dir={isUrdu ? "rtl" : "ltr"}
      className="flex flex-col items-center gap-4 p-4 max-w-2xl mx-auto"
    >
      <header className="text-center space-y-1">
        <h1 className="text-2xl font-bold text-slate-900">
          {isUrdu ? "اشاروں کی زبان (PSL)" : "Sign Language Mode (PSL)"}
        </h1>
        <p className="text-sm text-slate-600">
          {isUrdu
            ? "آپ کی ویڈیو کبھی بھی آپ کے فون سے باہر نہیں جاتی۔ سب کچھ اسی ڈیوائس پر چلتا ہے۔"
            : "No video ever leaves your device. Hand tracking runs 100% locally."}
        </p>
      </header>

      {/* Camera Preview + Hand Landmarks Overlay */}
      <div className="relative w-full aspect-[4/3] bg-slate-950 rounded-2xl overflow-hidden shadow-lg">
        <video
          ref={videoRef}
          playsInline
          muted
          autoPlay
          className={`w-full h-full object-cover ${
            isMirrored ? "scale-x-[-1]" : ""
          }`}
        />
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="absolute inset-0 w-full h-full pointer-events-none"
        />

        {status === "loading" && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/70 text-white text-lg font-medium">
            {isUrdu
              ? "کیمرہ اور ہینڈ ٹریکنگ لوڈ ہو رہی ہے..."
              : "Loading camera & hand tracker..."}
          </div>
        )}
      </div>

      {/* Live Accessible Status Bar */}
      <div
        role="status"
        aria-live="polite"
        className="w-full p-3 rounded-xl bg-slate-100 text-center text-base font-medium text-slate-900"
      >
        {status === "permission-denied" || status === "error"
          ? errorDetail
          : status === "loading"
          ? isUrdu
            ? "تیار ہو رہا ہے..."
            : "Initializing..."
          : handsCount > 0
          ? isUrdu
            ? `${handsCount} ہاتھ شناخت ہو رہے ہیں`
            : `${handsCount} hand(s) detected`
          : isUrdu
          ? "اپنا ہاتھ کیمرے کے سامنے واضح رکھیں"
          : "Hold your hand clearly inside the camera frame"}
      </div>

      {/* Accessible Controls (≥48px touch targets) */}
      <div className="flex flex-wrap gap-3 w-full">
        <button
          type="button"
          onClick={() => setIsMirrored((prev) => !prev)}
          className="flex-1 min-h-[48px] px-4 rounded-xl border border-slate-300 bg-white text-slate-900 font-semibold"
        >
          {isMirrored
            ? isUrdu
              ? "مرر بند کریں"
              : "Mirror: ON"
            : isUrdu
            ? "مرر آن کریں"
            : "Mirror: OFF"}
        </button>

        <button
          type="button"
          onClick={startCameraAndTracking}
          className="flex-1 min-h-[48px] px-4 rounded-xl bg-emerald-700 text-white font-semibold"
        >
          {isUrdu ? "دوبارہ شروع کریں" : "Restart Camera"}
        </button>
      </div>
    </main>
  );
};

export default SignScreen;
export { SignScreen as Sign };
