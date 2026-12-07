import { useEffect, useRef, useState } from "react";
import { camera } from "@/adapters";
import { useT } from "@/i18n";

// OWNER: @bilalsadozai-eng (sign recognition / ML). Camera preview works. To build:
//  1. MediaPipe hand landmarks in the browser (src/sign/landmarks.ts)
//  2. small classifier on landmarks (TensorFlow.js), start with 10-20 PSL signs
//  3. show word + confidence -> Confirm -> speak with speakText(). Never upload video.
//  4. data collection tool + model card in /ml (consent + diverse signers)
export function Sign() {
  const t = useT();
  const video = useRef<HTMLVideoElement>(null);
  const stream = useRef<MediaStream | null>(null);
  const [on, setOn] = useState(false);
  const [error, setError] = useState("");

  const stop = () => {
    if (stream.current) camera.close(stream.current);
    stream.current = null;
    setOn(false);
  };
  useEffect(() => stop, []);

  const start = async () => {
    if (!camera.isSupported()) return setError(t("cameraUnsupported"));
    try {
      stream.current = await camera.open();
      if (video.current) video.current.srcObject = stream.current;
      setOn(true);
      setError("");
    } catch {
      setError(t("cameraUnsupported"));
    }
  };

  return (
    <div className="mx-auto max-w-xl py-4">
      <h1 className="text-3xl font-bold">{t("sign")}</h1>
      <p className="mt-2 rounded-xl bg-c-core p-3 text-base">{t("signNote")}</p>
      <video ref={video} autoPlay playsInline muted className="mt-4 aspect-4/3 w-full rounded-2xl bg-ink/10 object-cover" />
      {error && <p className="mt-2 font-bold text-coral">{error}</p>}
      <button type="button" onClick={on ? stop : start} className="mt-4 w-full rounded-2xl bg-teal px-6 py-4 text-xl font-bold text-white">
        {on ? t("closeCamera") : t("openCamera")}
      </button>
    </div>
  );
}
