import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import Confetti from "react-confetti";
import scratchingSfx from "../Assets/sfx/scratching.mp3";
import clickSfx from "../Assets/sfx/click.mp3";
import handImg from "../Assets/Hand.webp";
import { primeSound, useSound } from "../hooks/useSound";
import { PromoStickyNote } from "./PromoStickyNote";
import { NOTE_OPTIONS } from "./noteOptions";

const MotionDiv = motion.div;
const MotionImg = motion.img;

export const Scene1 = ({
  onScratchComplete,
  onFirstInteraction,
  onNoteSelected,
  isLandscape,
}) => {
  const { play: playScratchingSfx, stop: stopScratchingSfx } = useSound(scratchingSfx, 0.4, {
    loop: true,
    restart: false,
  });
  const canvasRef = useRef(null);
  const isDrawing = useRef(false);
  const lastCoords = useRef(null);
  const lastCheckTime = useRef(0);
  const hasCompletedRef = useRef(false);
  const hasInteractedRef = useRef(false);
  const hasPickedRef = useRef(false);
  const clickAudioRef = useRef(null);
  const pickAnimationTimerRef = useRef(null);

  const [isDragging, setIsDragging] = useState(false);
  const [isCompleted, setIsCompleted] = useState(false);
  const [hasStartedScratching, setHasStartedScratching] = useState(false);
  const [selectedNote, setSelectedNote] = useState(null);
  const [pickedNoteId, setPickedNoteId] = useState(null);
  const [hasPicked, setHasPicked] = useState(false);

  useEffect(() => {
    primeSound(scratchingSfx, 0.4);
    primeSound(clickSfx, 0.45);
    clickAudioRef.current = new Audio(clickSfx);
    clickAudioRef.current.preload = "auto";
    clickAudioRef.current.setAttribute("playsinline", "");
    clickAudioRef.current.setAttribute("webkit-playsinline", "");
    clickAudioRef.current.volume = 1;
    clickAudioRef.current.load();

    return () => {
      stopScratchingSfx();
      if (pickAnimationTimerRef.current) {
        clearTimeout(pickAnimationTimerRef.current);
      }
      if (clickAudioRef.current) {
        clickAudioRef.current.pause();
        clickAudioRef.current = null;
      }
    };
  }, [stopScratchingSfx]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !selectedNote || !hasPicked) return;
    const ctx = canvas.getContext("2d");

    const img = new Image();
    img.src = selectedNote.coverSrc;
    img.onload = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      ctx.save();
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = "#8f8f8f";
      ctx.font = "700 116px Georgia, serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("l’ange", canvas.width / 2, canvas.height / 2);
      ctx.restore();
    };
  }, [selectedNote, hasPicked]);

  const handlePickNote = (note) => {
    if (hasPickedRef.current) return;
    hasPickedRef.current = true;

    onFirstInteraction?.();

    const clickAudio = clickAudioRef.current;
    if (clickAudio) {
      clickAudio.muted = false;
      clickAudio.volume = 1;
      clickAudio.currentTime = 0;
      clickAudio.play().catch(() => {
        const fallbackClickAudio = new Audio(clickSfx);
        fallbackClickAudio.volume = 1;
        fallbackClickAudio.setAttribute("playsinline", "");
        fallbackClickAudio.setAttribute("webkit-playsinline", "");
        fallbackClickAudio.play().catch(() => {});
      });
    }

    setSelectedNote(note);
    setPickedNoteId(note.id);
    onNoteSelected?.(note);

    pickAnimationTimerRef.current = setTimeout(() => {
      setHasPicked(true);
    }, 650);
  };

  const checkScratchPercentage = useCallback((ctx, w, h) => {
    if (hasCompletedRef.current) return;
    try {
      const imgData = ctx.getImageData(0, 0, w, h);
      const pixels = imgData.data;
      let transparentCount = 0;
      for (let i = 3; i < pixels.length; i += 4) {
        if (pixels[i] < 128) {
          transparentCount++;
        }
      }
      const totalPixels = pixels.length / 4;
      const percentage = (transparentCount / totalPixels) * 100;

      if (percentage >= 60) {
        hasCompletedRef.current = true;
        setIsCompleted(true);
        isDrawing.current = false;
        setIsDragging(false);
        lastCoords.current = null;
        stopScratchingSfx();
        // Clear canvas fully for a 100% clean reveal
        ctx.clearRect(0, 0, w, h);
        onScratchComplete?.();
      }
    } catch (e) {
      console.error("Error reading canvas data:", e);
    }
  }, [onScratchComplete, stopScratchingSfx]);

  const handlePointerDown = (e) => {
    if (hasCompletedRef.current) return;
    if (e.cancelable) {
      e.preventDefault();
    }
    if (!hasInteractedRef.current) {
      hasInteractedRef.current = true;
      onFirstInteraction?.();
    }
    isDrawing.current = true;
    setHasStartedScratching(true);

    playScratchingSfx();

    const canvas = canvasRef.current;
    if (canvas) {
      const rect = canvas.getBoundingClientRect();
      const scaleX = canvas.width / rect.width;
      const scaleY = canvas.height / rect.height;
      const x = (e.clientX - rect.left) * scaleX;
      const y = (e.clientY - rect.top) * scaleY;

      const ctx = canvas.getContext("2d");
      ctx.globalCompositeOperation = "destination-out";
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.lineWidth = 100;

      ctx.beginPath();
      ctx.arc(x, y, 50, 0, Math.PI * 2);
      ctx.fill();

      lastCoords.current = { x, y };
    }

    setIsDragging(true);
  };

  const handlePointerMove = (e) => {
    if (!isDrawing.current || hasCompletedRef.current) return;
    if (e.cancelable) {
      e.preventDefault();
    }

    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const x = (e.clientX - rect.left) * scaleX;
    const y = (e.clientY - rect.top) * scaleY;

    const ctx = canvas.getContext("2d");
    ctx.globalCompositeOperation = "destination-out";
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = 100;

    ctx.beginPath();
    if (lastCoords.current) {
      ctx.moveTo(lastCoords.current.x, lastCoords.current.y);
      ctx.lineTo(x, y);
      ctx.stroke();
    } else {
      ctx.arc(x, y, 50, 0, Math.PI * 2);
      ctx.fill();
    }

    lastCoords.current = { x, y };

    const now = Date.now();
    if (now - lastCheckTime.current > 120) {
      lastCheckTime.current = now;
      checkScratchPercentage(ctx, canvas.width, canvas.height);
    }
  };

  const handlePointerEnd = (e) => {
    if (!isDrawing.current) return;

    isDrawing.current = false;
    setIsDragging(false);
    lastCoords.current = null;

    stopScratchingSfx();

    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext("2d");
      checkScratchPercentage(ctx, canvas.width, canvas.height);
    }

    if (e?.currentTarget?.hasPointerCapture?.(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  return (
    <div className="relative flex w-full flex-col items-center select-none">
      {!hasPicked ? (
        <MotionDiv
          className={`${isLandscape ? "mt-0" : "mt-[-6%]"} relative flex w-full flex-col items-center`}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: "easeOut" }}
        >
          <p className="choose-copy">
            Choose one of the notes to reveal your{" "}
            <span>Back to School promo</span>
          </p>
          <div className="sticky-grid">
            {NOTE_OPTIONS.map((note, index) => {
              const isPicked = pickedNoteId === note.id;

              return (
                <motion.button
                  key={note.id}
                  type="button"
                  className={`sticky-choice ${note.className}`}
                  onPointerDown={() => handlePickNote(note)}
                  onClick={() => handlePickNote(note)}
                  onTouchStart={() => handlePickNote(note)}
                  whileTap={{ scale: 0.93 }}
                  initial={{ opacity: 0, scale: 0.7, x: 0, y: 28 }}
                  animate={
                    pickedNoteId
                      ? {
                          opacity: isPicked ? 1 : 0.24,
                          scale: isPicked ? 1.34 : 0.9,
                          x: 0,
                          y: isPicked ? -18 : 0,
                          zIndex: isPicked ? 20 : 1,
                        }
                      : { opacity: 1, scale: 1, x: 0, y: 0 }
                  }
                  transition={{
                    type: "spring",
                    stiffness: pickedNoteId ? 260 : 220,
                    damping: pickedNoteId ? 18 : 17,
                    delay: pickedNoteId ? 0 : 0.08 * index,
                  }}
                >
                  <img src={note.src} alt={`Choose ${note.id} sticky note`} />
                </motion.button>
              );
            })}
            {!pickedNoteId && (
              <MotionImg
                src={handImg}
                alt="Tap hint"
                className="tap-hand"
                animate={{
                  x: [0, 0, 190, 190, 0, 0, 188, 188, 0],
                  y: [0, 0, -4, -4, 178, 178, 178, 178, 0],
                  opacity: [0, 1, 1, 1, 1, 1, 1, 1, 0],
                  scale: [1, 0.86, 1, 0.86, 1, 0.86, 1, 0.86, 1],
                }}
                transition={{
                  duration: 8,
                  repeat: Infinity,
                  ease: "easeInOut",
                  times: [0, 0.1, 0.25, 0.35, 0.5, 0.6, 0.75, 0.85, 1],
                }}
              />
            )}
          </div>
        </MotionDiv>
      ) : (
        <MotionDiv
          className="scratch-stage"
          layout
          initial={{ opacity: 1, scale: 1.18, y: -18 }}
          animate={
            isCompleted
              ? {
                  scale: [1, 1.06, 1],
                  rotate: [0, -1.2, 1.2, 0],
                  filter: ["brightness(1)", "brightness(1.16)", "brightness(1)"],
                  opacity: 1,
                  y: 0,
                }
              : { opacity: 1, scale: 1, y: 0 }
          }
          transition={
            isCompleted
              ? { duration: 0.6, ease: "easeInOut" }
              : { type: "spring", stiffness: 180, damping: 20, mass: 0.85 }
          }
        >
          <div className="scratch-label">SCRATCH TO REVEAL</div>
          <PromoStickyNote note={selectedNote} className="scratch-promo-note" />
          <canvas
            ref={canvasRef}
            width={714}
            height={714}
            className={`scratch-canvas ${isCompleted ? "cursor-default" : isDragging ? "cursor-grabbing" : "cursor-grab"}`}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerEnd}
            onPointerCancel={handlePointerEnd}
            onPointerLeave={handlePointerEnd}
          />
          {isCompleted && (
            <>
              <Confetti
                width={420}
                height={460}
                recycle={false}
                numberOfPieces={130}
                gravity={0.22}
                colors={selectedNote.confetti}
                className="scene-confetti"
              />
              <div className="shine-effect" />
            </>
          )}
          {!hasStartedScratching && (
            <MotionImg
              src={handImg}
              alt="Scratch hint"
              className="scratch-hand"
              animate={{
                x: [-92, 82, -72, 86, -70, 80, -92],
                y: [-76, -42, 0, 42, 86, 126, -76],
                opacity: [0, 1, 1, 1, 1, 0.8, 0],
              }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
            />
          )}
        </MotionDiv>
      )}
    </div>
  );
};
