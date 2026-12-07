import type { CameraAdapter } from "./types";

export const webCamera: CameraAdapter = {
  isSupported: () => !!navigator.mediaDevices?.getUserMedia,
  open: () =>
    navigator.mediaDevices.getUserMedia({
      video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } },
      audio: false,
    }),
  close: (stream) => stream.getTracks().forEach((t) => t.stop()),
};
