// Pick the implementation for the current platform.
// WEB NOW. For the Capacitor app, import ./native/* here instead (one place to change).
import { webCamera } from "./camera.web";
import { webAlarm } from "./alarm.web";
import { webFiles } from "./files.web";
import { webListen } from "./listen.web";
import { webPhotos } from "./photos.web";
import { webSpeech } from "./speech.web";
import { webStorage } from "./storage.web";

export const speech = webSpeech;
export const alarm = webAlarm;
export const listen = webListen;
export const camera = webCamera;
export const photos = webPhotos;
export const storage = webStorage;
export const files = webFiles;
export type * from "./types";
