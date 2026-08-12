import { useCallback, useRef, useEffect } from "react";

const audioCache = new Map();

const getAudio = (url, volume) => {
  if (!audioCache.has(url)) {
    const audio = new Audio(url);
    audio.preload = "auto";
    audio.setAttribute("playsinline", "");
    audio.setAttribute("webkit-playsinline", "");
    audioCache.set(url, audio);
    audio.load();
  }

  const audio = audioCache.get(url);
  audio.volume = volume;
  return audio;
};

export const unlockSound = (url, volume = 0.5) => {
  const audio = getAudio(url, volume);
  const originalVolume = audio.volume;

  audio.muted = true;
  audio.volume = 0;
  audio.currentTime = 0;

  const playPromise = audio.play();

  // Pause synchronously, right after play() — do not await the promise.
  // Awaiting it leaves a window where the priming play is briefly audible
  // (observed on iOS: all primed sounds playing for a moment on tap).
  audio.pause();
  audio.currentTime = 0;
  audio.muted = false;
  audio.volume = originalVolume;

  if (playPromise) {
    playPromise.catch(() => {});
  }
};

export const primeSound = (url, volume = 0.5) => {
  const audio = getAudio(url, volume);
  audio.muted = false;
  audio.pause();
  audio.currentTime = 0;
  audio.load();
};

export const useSound = (url, volume = 0.5, options = {}) => {
  const audioRef = useRef(null);
  const { loop = false, restart = true } = options;

  useEffect(() => {
    audioRef.current = getAudio(url, volume);
    audioRef.current.loop = loop;
  }, [url, volume, loop]);

  const play = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.muted = false;
      audioRef.current.loop = loop;

      if (restart) {
        audioRef.current.currentTime = 0;
      }

      return audioRef.current.play().catch(() => {});
    }

    return Promise.resolve();
  }, [loop, restart]);

  const stop = useCallback(() => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
  }, []);

  return { play, stop };
};
