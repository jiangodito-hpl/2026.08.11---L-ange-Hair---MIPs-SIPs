import { useCallback, useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import logo from "./Assets/LOGO.png";
import ctaBtn from "./Assets/CTA.webp";
import sorbetProduct from "./Assets/P3 1.png";
import dryerProduct from "./Assets/image 5.png";
import sprayProduct from "./Assets/P2 2.png";
import correctSfx from "./Assets/sfx/Correct 2.mp3";
import popPrizeSfx from "./Assets/sfx/Pop Prize 3.mp3";
import clickSfx from "./Assets/sfx/click.mp3";
import EndScene from "./components/EndScene";
import { Scene1 } from "./components/Scene1";
import { NOTE_OPTIONS } from "./components/noteOptions";
import { openClickThrough } from "./utils/mraid";
import useScaleUI from "./hooks/useScaleUI";
import { unlockSound, useSound } from "./hooks/useSound";

const MotionDiv = motion.div;
const MotionButton = motion.button;

function App() {
  const baseW = 420;
  const baseH = 820;

  const { appRef, wrapperRef } = useScaleUI(baseW, baseH);
  const [showEndScene, setShowEndScene] = useState(false);
  const [selectedNote, setSelectedNote] = useState(NOTE_OPTIONS[0]);
  const [hasPickedNote, setHasPickedNote] = useState(false);
  const [hasRevealedPromo, setHasRevealedPromo] = useState(false);
  const hasCompletedRef = useRef(false);
  const hasPlayedCorrectSfxRef = useRef(false);
  const endSceneTimerRef = useRef(null);
  const { play: playCorrectSfx } = useSound(correctSfx, 0.3);

  useEffect(() => {
    return () => {
      if (endSceneTimerRef.current) {
        clearTimeout(endSceneTimerRef.current);
      }
    };
  }, []);

  // correctSfx and popPrizeSfx both have their real, audible .play() fired
  // later from non-gesture call stacks (scratch-complete can resolve inside
  // a pointermove handler; the end-scene prize sound fires from a setTimeout).
  // Unlock both here, in the pointerdown handler, so iOS treats them as
  // already-interacted-with by the time those later calls happen.
  const handleFirstInteraction = useCallback(() => {
    unlockSound(correctSfx, 0.3);
    unlockSound(popPrizeSfx, 0.3);
    unlockSound(clickSfx, 1);
  }, []);

  const handleScratchComplete = useCallback(() => {
    if (hasCompletedRef.current) return;
    hasCompletedRef.current = true;
    setHasRevealedPromo(true);

    if (!hasPlayedCorrectSfxRef.current) {
      hasPlayedCorrectSfxRef.current = true;
      playCorrectSfx();
    }

    if (endSceneTimerRef.current) {
      clearTimeout(endSceneTimerRef.current);
    }

    endSceneTimerRef.current = setTimeout(() => {
      setShowEndScene(true);
      endSceneTimerRef.current = null;
    }, 3000); // 2 seconds delay
  }, [playCorrectSfx]);

  const handleNoteSelected = useCallback((note) => {
    setSelectedNote(note);
    setHasPickedNote(true);
  }, []);

  const handleClickAction = () => openClickThrough();
  const headerCopy = hasRevealedPromo
    ? "CONGRATULATIONS!"
    : hasPickedNote
      ? "Scratch the note to reveal your discount"
      : "Choose one of the notes to reveal your discount";
  const appStateClass = [
    hasPickedNote ? "app-picked" : "",
    hasRevealedPromo ? "app-revealed" : "",
  ].filter(Boolean).join(" ");

  return (
    <>
      {showEndScene && <EndScene selectedNote={selectedNote} />}
      <div
        ref={wrapperRef}
        className={`app-wrapper ${showEndScene ? "hidden" : ""}`}
      >
        <div
          ref={appRef}
          className={`app flex relative ${appStateClass}`}
          style={{
            width: 420,
            height: 820,
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          <div className="product-layer" aria-hidden="true">
            <img
              src={sorbetProduct}
              alt=""
              className="product product-sorbet"
            />
            <img
              src={sprayProduct}
              alt=""
              className="product product-spray"
            />
            <img
              src={dryerProduct}
              alt=""
              className="product product-dryer"
            />
          </div>

          <div className="relative z-10 w-full flex flex-col items-center">
            <div className="hero-header flex w-full flex-col items-center">
              <MotionDiv
                className="flex w-full justify-center"
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, ease: "easeOut" }}
              >
                <img
                  src={logo}
                  alt="Logo"
                  className="main-logo object-contain mx-auto"
                />
              </MotionDiv>

              <MotionDiv
                key={headerCopy}
                className={`header-copy ${hasRevealedPromo ? "header-copy-strong" : ""}`}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.55, delay: 0.15, ease: "easeOut" }}
              >
                {headerCopy}
              </MotionDiv>
            </div>

            {/* Scratch gameplay container */}
            <div className="w-full flex justify-center">
              <Scene1
                onScratchComplete={handleScratchComplete}
                onFirstInteraction={handleFirstInteraction}
                onNoteSelected={handleNoteSelected}
                isLandscape={false}
              />
            </div>
          </div>

          {/* CTA Button for Portrait (Absolute positioned at the bottom) */}
          <div className="absolute bottom-[5.5%] left-0 right-0 z-20 flex justify-center">
            <MotionButton
              type="button"
              className="w-[68%] cursor-pointer"
              animate={{ scale: [1, 1.05, 1] }}
              transition={{
                duration: 1.5,
                repeat: Infinity,
                ease: "easeInOut",
              }}
              onClick={handleClickAction}
            >
              <img src={ctaBtn} alt="Download Now" className="w-full mx-auto" />
            </MotionButton>
          </div>
        </div>
      </div>
    </>
  );
}

export default App;
