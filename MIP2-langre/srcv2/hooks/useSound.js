import { useLayoutEffect, useRef } from "react";

const registeredAudios = [];
let unlockListenerAdded = false;

function unlockAudio(audio) {
  const wasMuted = audio.muted;
  const previousVolume = audio.volume;

  audio.muted = true;
  audio.volume = 0;

  const playPromise = audio.play();
  audio.pause();

  audio.muted = wasMuted;
  audio.volume = previousVolume;

  if (playPromise && typeof playPromise.catch === "function") {
    playPromise.catch(() => {});
  }
}

function handleFirstPointerDown() {
  registeredAudios.forEach(unlockAudio);
  window.removeEventListener("pointerdown", handleFirstPointerDown);
}

function ensureUnlockListener() {
  if (unlockListenerAdded) return;
  unlockListenerAdded = true;
  window.addEventListener("pointerdown", handleFirstPointerDown);
}

export default function useSound(src) {
  const audioRef = useRef(null);

  useLayoutEffect(() => {
    if (!audioRef.current) {
      audioRef.current = new Audio(src);
      registeredAudios.push(audioRef.current);
    }
    ensureUnlockListener();
  }, [src]);

  return audioRef;
}
